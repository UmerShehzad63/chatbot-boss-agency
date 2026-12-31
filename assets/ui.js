// The chat page: draws answers, runs the guided forms and drives the character.
import { understand, detectLanguage, createContext, findPlace } from "./engine.js";
import { ANSWERS, FORMS, UI, respond, placeAnswer, checkResult, briefResult, planResult } from "./answers.js";
import { COMPARISON, LINKS } from "./knowledge.js";

const $ = (id) => document.getElementById(id);
const embedded = new URLSearchParams(location.search).has("embed");
const endpoint = document.querySelector('meta[name="boss-ai-endpoint"]').content;

let lang = "en";
try { lang = UI[localStorage.getItem("boss-lang")] ? localStorage.getItem("boss-lang") : "en"; } catch { /* storage blocked */ }
let ctx = createContext();
let session = 0; // goes up on "new chat", so late replies are dropped
let form = null;
let avatar = null;

/* ---------- Building blocks. Text is always set as text, never as HTML. ---------- */

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
const link = (cls, href, text) => el("a", { class: cls, href, target: "_blank", rel: "noopener" }, text);
const direction = (l) => ({ lang: l === "ur" ? "ur-Latn" : l, dir: l === "ar" ? "rtl" : "ltr" });
// Emails, phone numbers and addresses read left to right, even in Arabic.
const value = (text) => el("dd", {}, /^[\x20-\x7e–]+$/.test(text) ? el("bdi", { dir: "ltr" }, text) : text);

function drawAnswer(answer, l) {
  const t = UI[l];
  const turn = el("article", { class: "turn", ...direction(l) }, el("p", { class: "lead" }, answer.lead[l]));

  if (answer.person) {
    turn.append(el("div", { class: "person" },
      el("img", { src: "assets/img/naveed.jpg", alt: answer.person.name, width: 84, height: 100 }),
      el("div", {}, el("strong", {}, answer.person.name), el("span", {}, answer.person.note[l]))));
  }
  if (answer.quote) turn.append(el("blockquote", { lang: "en", dir: "ltr" }, el("p", {}, `“${answer.quote.text}”`), el("cite", {}, answer.quote.by)));
  if (answer.rows) turn.append(el("dl", { class: "facts" }, ...answer.rows[l].map(([k, v]) => el("div", {}, el("dt", {}, k), value(v)))));
  if (answer.steps) turn.append(el("ol", { class: "steps" }, ...answer.steps[l].map((s) => el("li", {}, s))));
  if (answer.table) {
    const col = { en: 0, ur: 1, ar: 2 }[l];
    const mark = (ok) => el("td", { class: ok ? "yes" : "no" }, ok ? t.yes : t.no);
    turn.append(el("table", { class: "compare" },
      el("thead", {}, el("tr", {}, el("th", {}, el("span", { class: "sr" }, "Feature")), el("th", { scope: "col" }, t.withBoss), el("th", { scope: "col" }, t.solo))),
      el("tbody", {}, ...COMPARISON.map((row) => el("tr", {}, el("th", { scope: "row" }, row[col]), mark(true), mark(row[3]))))));
  }
  if (answer.note) turn.append(el("p", { class: "note" }, answer.note[l]));

  const actions = el("div", { class: "row" });
  if (answer.copy) {
    const button = el("button", { type: "button", class: "pick", onclick: async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(answer.copy[l]); } catch { ok = false; }
      button.textContent = ok ? t.copied : t.copyFail;
      setTimeout(() => (button.textContent = t.copy), 2500);
    } }, t.copy);
    actions.append(button);
  }
  if (answer.cta) {
    const { href, action, label } = answer.cta;
    actions.append(href ? link("main-button", href, label[l]) : el("button", { type: "button", class: "main-button", onclick: () => { say(label[l]); startForm(action, l); } }, label[l]));
  }
  if (actions.childNodes.length) turn.append(actions);

  if (answer.next?.length) {
    turn.append(el("div", { class: "row" }, ...answer.next.map((topic) =>
      el("button", { type: "button", class: "pick", onclick: () => { cancelForm(); say(ANSWERS[topic].q[l]); reply({ topic }, "", l); } }, ANSWERS[topic].q[l]))));
  }
  if (answer.source) turn.append(link("source", LINKS[answer.source], `${UI[l].source}: ${LINKS[answer.source].replace(/^https:\/\/|\/$/g, "")}`));
  return turn;
}

function drawAI(text, l) {
  const turn = el("article", { class: "turn", ...direction(l) });
  const lines = text.replace(/\*\*|__|^#+\s*/gm, "").split(/\n+/).map((s) => s.trim()).filter(Boolean);
  let list = null;
  for (const line of lines) {
    const item = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (item) {
      if (!list) turn.append((list = el("ul", { class: "points" })));
      list.append(el("li", {}, item[1]));
    } else {
      list = null;
      turn.append(el("p", { class: "lead" }, line));
    }
  }
  turn.append(el("p", { class: "note" }, UI[l].ai), el("div", { class: "row" }, link("main-button", LINKS.contact, UI[l].form)));
  return turn;
}

/* ---------- Conversation ---------- */

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastSaid = null;

function follow() {
  // Keep the question in view with its answer below, instead of jumping past the start of a long answer.
  const box = $("scroll");
  const bottom = box.scrollHeight - box.clientHeight;
  const top = lastSaid ? lastSaid.offsetTop - box.offsetTop - 12 : bottom;
  box.scrollTo({ top: form ? bottom : Math.min(bottom, top), behavior: reduced ? "auto" : "smooth" });
}

function show(turn) {
  $("log").append(turn);
  const words = turn.querySelector(".lead, legend")?.textContent.length || 40;
  avatar?.setState("idle");
  avatar?.talk(Math.min(4, 0.8 + words / 26));
  follow();
}

function say(text) {
  document.body.classList.add("chatting");
  $("welcome").hidden = true;
  $("new-chat").hidden = false;
  lastSaid = el("p", { class: "said", dir: "auto" }, text);
  $("log").append(lastSaid);
  follow();
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function askAI(question, l) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ question, lang: l, role: ctx.role, place: ctx.place?.display, topic: ctx.topic }),
    });
    return res.ok ? (await res.json()).text || null : null;
  } catch {
    return null;
  }
}

async function reply(reading, question, l) {
  const mine = session;
  const previous = ctx.topic;
  const result = respond(reading, ctx);
  const dots = el("div", { class: "thinking" }, el("span", { class: "sr" }, UI[l].thinking), el("i"), el("i"), el("i"));
  $("log").append(dots);
  avatar?.setState("thinking");
  follow();

  let text = null;
  if (result.unknown) {
    ctx.topic = previous;
    [text] = await Promise.all([askAI(question, l), wait(400)]);
    if (mine === session) ctx.topic = "unknown";
  } else {
    await wait(420);
  }
  dots.remove();
  if (mine !== session) return;
  if (result.form) return startForm(result.form, l);
  show(text ? drawAI(text, l) : drawAnswer(result.answer, l));
}

function send(text) {
  const question = text.trim();
  if (!question) return;
  cancelForm();
  const l = detectLanguage(question, lang);
  say(question);
  reply(understand(question, ctx) || { topic: "unknown" }, question, l);
}

/* ---------- Guided forms ---------- */

function cancelForm() {
  form?.fieldset.closest(".turn").remove();
  form = null;
}

function startForm(name, l) {
  cancelForm();
  const turn = el("article", { class: "turn", ...direction(l) });
  form = { name, l, turn, steps: FORMS[name], data: {}, at: 0, fieldset: el("fieldset") };
  // No need to ask for a country the person already gave.
  if (ctx.place && name !== "find" && form.steps.some((s) => s.type === "place")) form.data.place = ctx.place;
  if (name === "find" && ctx.place) return finishForm({ place: ctx.place });
  askStep();
  show(turn);
  turn.querySelector("input")?.focus({ preventScroll: true });
}

function askStep() {
  const { l, steps, turn, data } = form;
  while (steps[form.at] && data[steps[form.at].id]) form.at++;
  const step = steps[form.at];
  if (!step) return finishForm(data);
  const t = UI[l];
  const fieldset = el("fieldset", { class: "question" }, el("legend", {}, step.q[l]));
  const stop = el("button", { type: "button", class: "quiet", onclick: () => { cancelForm(); show(el("article", { class: "turn", ...direction(l) }, el("p", { class: "lead" }, t.stopped))); } }, t.stop);

  if (step.options) {
    fieldset.append(el("div", { class: "row" }, ...step.options.map((o) =>
      el("button", { type: "button", class: "pick", onclick: () => answerStep(step, o.id, o.label[l]) }, o.label[l]))));
  } else {
    const error = el("p", { class: "note", role: "alert" });
    const input = el("input", { type: "text", maxlength: 80, autocomplete: "off", "aria-label": step.q[l], placeholder: t.countryHint });
    const submit = () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      const place = step.type === "place" && findPlace(text);
      if (step.type === "place" && !place) { error.textContent = t.countryMiss; return input.select(); }
      if (place) ctx.place = place;
      answerStep(step, place || text, place ? place.display : text);
    };
    input.addEventListener("input", () => (error.textContent = ""));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    fieldset.append(el("div", { class: "field" }, input, el("button", { type: "button", class: "pick", onclick: submit }, t.next)), error);
  }
  fieldset.append(stop);
  form.fieldset = fieldset;
  turn.append(fieldset);
}

function answerStep(step, id, label) {
  form.data[step.id] = id;
  form.fieldset.replaceWith(el("p", { class: "done" }, step.q[form.l] + " ", el("b", { dir: "auto" }, label)));
  askStep();
  if (!form) return;
  form.fieldset.querySelector("input, .pick").focus({ preventScroll: true });
  avatar?.talk(1);
  follow();
}

function finishForm(data) {
  const { name, l } = form;
  form = null;
  ctx.role = name === "brief" ? "brand" : "creator";
  ctx.topic = { brief: "adaccount", plan: "coaching" }[name] || "place";
  const answer = name === "find" ? placeAnswer(data.place) : name === "check" ? checkResult(data) : name === "plan" ? planResult(data) : briefResult(data);
  show(drawAnswer(answer, l));
}

/* ---------- Page ---------- */

function paint() {
  const t = UI[lang];
  Object.entries(direction(lang)).forEach(([k, v]) => document.documentElement.setAttribute(k, v));
  $("hello").textContent = t.hello;
  $("ask").textContent = t.ask;
  $("privacy").textContent = t.privacy;
  $("new-chat").textContent = t.newChat;
  $("widget-link").textContent = t.widget;
  $("input").placeholder = t.placeholder;
  $("input").setAttribute("aria-label", t.placeholder);
  $("send").setAttribute("aria-label", t.send);
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  const start = (label, run) => el("button", { type: "button", class: "pick", onclick: () => { say(label); run(); } }, label);
  const topic = (name) => start(ANSWERS[name].q[lang], () => reply({ topic: name }, "", lang));
  const brand = start(t.brand, () => reply({ topic: "brand" }, "", lang));
  brand.className = "quiet brand-link";
  $("starts").replaceChildren(topic("join"), topic("compare"), topic("earnings"), brand);
}

document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
  lang = button.dataset.lang;
  try { localStorage.setItem("boss-lang", lang); } catch { /* storage blocked */ }
  paint();
}));

$("composer").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("input").value;
  $("input").value = "";
  send(text);
});
$("input").addEventListener("input", () => avatar?.setState($("input").value ? "listening" : "idle"));
$("input").addEventListener("blur", () => avatar?.setState("idle"));

$("new-chat").addEventListener("click", () => {
  session++;
  form = null;
  lastSaid = null;
  ctx = createContext();
  $("log").replaceChildren();
  $("welcome").hidden = false;
  $("new-chat").hidden = true;
  document.body.classList.remove("chatting");
  avatar?.setState("idle");
  avatar?.greet();
  $("input").focus();
});

if (embedded) {
  document.body.classList.add("embed");
  const close = () => parent.postMessage("boss-ai:close", "*");
  $("close-widget").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

paint();
// The page ships with the input locked, so nothing typed early is lost.
$("input").disabled = $("send").disabled = false;

if (!embedded) {
  const fallback = () => $("stage").replaceChildren(el("img", { src: "assets/img/avatar.png", alt: "" }));
  import("./avatar.js")
    .then(({ createAvatar }) => { avatar = createAvatar($("avatar")); avatar ? avatar.greet() : fallback(); })
    .catch(fallback);
}
