import test from "node:test";
import assert from "node:assert/strict";
import { understand, detectLanguage, createContext, isTypo } from "../assets/engine.js";
import { ANSWERS, FORMS, LANGS, UI, respond, placeAnswer, ageAnswer, followerAnswer, checkResult, briefResult, planResult } from "../assets/answers.js";
import { REGIONS, LINKS, UNLISTED } from "../assets/knowledge.js";

const CASES = {
  en: [
    ["hi", "greeting"], ["hey there", "greeting"], ["thanks bro", "thanks"], ["hi, is it free to join?", "cost"],
    ["How do I contact you?", "contact"], ["contact us", "contact"], ["what's your phone number", "contact"], ["can I talk to someone", "contact"],
    ["is this for real estate?", "unknown"], ["what is the weather in Dubai", "unknown"], ["write me a poem", "unknown"], ["asdfgh qwerty", "unknown"], ["do you sell camels wholesale", "unknown"],
    ["who is in charge?", "leader"], ["who owns this agency", "leader"], ["are you Boss Naveed?", "identity"], ["are you a bot", "identity"],
    ["is this a scam", "trust"], ["is it legit?", "trust"],
    ["how do I join", "join"], ["I want to aply", "join"], ["what are the requirements", "requirements"], ["what are the requirments?", "requirements"],
    ["Do I need to pay anything?", "cost"], ["what do you take from my gifts", "commission"], ["will you steal my account", "trust"], ["how long until money arrives", "payout"],
    ["my daughter is 16, can she join", "age"], ["can my 15 year old son join", "age"], ["tiktok closed my ad account what happens to my money", "adfrozen"], ["i sell shoes online, can you help", "brand"],
    ["how are you different from other agencies", "compare"], ["do I have to stream every day", "schedule"], ["are you open on sunday", "support"], ["what is a tiktok live agency", "overview"], ["is it halal", "unknown"],
    ["when is the next tournament", "events"], ["how do live battles work", "events"], ["how do I withdraw diamonds", "earnings"], ["give me live ideas", "plan"], ["how do gifts work", "earnings"],
    ["do you have an office in dubai", "contact"], ["how much to run ads in germany", "marketing"], ["can i speak to naveed", "contact"], ["what if tiktok bans me", "safety"], ["can i get out of the agreement", "leaving"], ["pls send link", "join"], ["how many followers do I need", "requirements"],
    ["am I eligible?", "check"], ["can I use two accounts", "accounts"], ["I'm already signed with another agency", "signed"],
    ["how much commission do you take?", "commission"], ["what is your comission", "commission"], ["when do I get paid", "payout"],
    ["can I quit anytime", "leaving"], ["how long is the contract", "leaving"], ["what happens to my account if I leave", "leaving"],
    ["how much can I earn", "earnings"], ["why should I join instead of going solo", "compare"], ["do you offer coaching", "coaching"], ["how can I grow and get more viewers", "coaching"],
    ["my account got banned", "safety"], ["what are your working hours", "support"], ["how fast do you reply on whatsapp", "support"],
    ["I need an ad account", "adaccount"], ["is there a spend limit", "adaccount"], ["can I top up with Wise", "adpay"], ["my ad account was suspended", "adfrozen"], ["can I get a refund", "adfrozen"],
    ["can you build me a website", "marketing"], ["do you handle shipping and storage", "fulfillment"], ["I want to buy followers", "growth"], ["any jobs available?", "careers"], ["show me reviews", "stories"],
    ["I run a clothing brand", "brand"], ["I'm a creator", "creator"], ["what do you do?", "overview"], ["which countries do you cover", "regions"],
    ["I am in Dubai, how do I apply?", "place"], ["Germany", "place"], ["and in germny?", "place"], ["I live in the US", "place"], ["I'm from Pakistan, can I join?", "place"],
    ["I'm 17", "age"], ["I am 25 years old", "age"], ["I have 5k followers", "followercount"], ["i have 12,500 followers is that ok", "followercount"],
  ],
  ur: [
    ["salam", "greeting"], ["kaise ho", "greeting"], ["shukriya", "thanks"], ["join kaise karun", "join"], ["main join karna chahta hun", "join"],
    ["kya ye free hai", "cost"], ["kya join karna muft hai", "cost"], ["fees kitni hai", "cost"], ["commission kitna hai", "commission"], ["agency kitna leti hai", "commission"],
    ["paise kab milenge", "payout"], ["kamai kitni hogi", "earnings"], ["main kitna kama sakta hun", "earnings"], ["sharait kya hain", "requirements"], ["kitne followers chahiye", "requirements"],
    ["kya main agency chor sakta hun", "leaving"], ["kya ye asli hai ya fraud", "trust"], ["malik kaun hai", "leader"], ["agency kya karti hai", "overview"], ["aap kaun hain", "identity"],
    ["rabta kaise karun", "contact"], ["aap ka daftar kahan hai", "contact"], ["mujhe ad account chahiye", "adaccount"], ["ad account ki payment kaise karun", "adpay"], ["paise wapas milenge", "adfrozen"],
    ["join karne ka kya faida hai", "compare"], ["LIVE grow kaise karun", "coaching"], ["mera account ban ho gaya", "safety"], ["main Karachi se hun", "place"], ["main Dubai mein hun", "place"],
    ["meri umar 17 hai", "age"], ["mere 5000 followers hain", "followercount"], ["naukri mil sakti hai", "careers"], ["followers khareedne hain", "growth"], ["mera brand hai", "brand"], ["aaj mausam kaisa hai", "unknown"],
    ["mujhe paise kaise milenge", "payout"], ["tournament kab hai", "events"], ["ads account band ho gaya paise ka kya hoga", "adfrozen"], ["kya mujhe roz live aana parega", "schedule"], ["gifts ka kitna percent agency leti hai", "commission"],
  ],
  ar: [
    ["مرحبا", "greeting"], ["السلام عليكم", "greeting"], ["شكرا لك", "thanks"], ["كيف أنضم؟", "join"], ["أريد التقديم", "join"],
    ["هل الانضمام مجاني؟", "cost"], ["ما هي الشروط؟", "requirements"], ["كم متابع أحتاج؟", "requirements"], ["كم العمولة؟", "commission"], ["كم نسبة الوكالة", "commission"],
    ["متى أستلم الأرباح؟", "payout"], ["كم أربح من البث", "earnings"], ["هل يمكنني المغادرة؟", "leaving"], ["هل الوكالة موثوقة؟", "trust"], ["هل هذا نصب", "trust"],
    ["من المالك؟", "leader"], ["من يدير الوكالة؟", "leader"], ["ما هي خدماتكم؟", "overview"], ["هل أنت روبوت؟", "identity"], ["كيف أتواصل معكم؟", "contact"], ["ما هو رقم الهاتف", "contact"],
    ["أحتاج حساب إعلاني", "adaccount"], ["كيف يتم شحن الحساب", "adpay"], ["هل يمكن استرداد المال", "adfrozen"], ["ما الفوائد", "compare"], ["هل يوجد تدريب", "coaching"],
    ["تم حظر حسابي", "safety"], ["أنا في دبي", "place"], ["أنا من السعودية كيف أنضم", "place"], ["ألمانيا", "place"], ["عمري ١٧", "age"], ["لدي 5000 متابع", "followercount"],
    ["هل توجد وظائف", "careers"], ["أريد شراء متابعين", "growth"], ["لدي علامة تجارية", "brand"], ["أحتاج تخزين", "fulfillment"],
    ["كم تأخذون من الهدايا", "commission"], ["هل توجد بطولات", "events"], ["ماذا يحدث لأموالي إذا أغلق الحساب", "adfrozen"], ["أين يقع مكتبكم", "contact"], ["أنا مبتدئ هل أستطيع الانضمام", "requirements"], ["هل تدفعون راتب شهري", "earnings"], ["ما حالة الطقس اليوم", "unknown"], ["ما هي الدول المتاحة", "regions"],
  ],
};

for (const [lang, cases] of Object.entries(CASES)) {
  for (const [question, topic] of cases) {
    test(`${lang}: ${question}`, () => assert.equal(understand(question).topic, topic));
  }
  test(`${lang}: language detected in full questions`, () => {
    const wrong = cases.filter(([q]) => q.split(" ").length >= 3 && detectLanguage(q, "en") !== lang).map(([q]) => q);
    assert.deepEqual(wrong, []);
  });
}

function talk(...messages) {
  const ctx = createContext();
  let result;
  for (const m of messages) result = respond(understand(m, ctx), ctx);
  return { result, ctx };
}

test("payment question follows the conversation", () => {
  assert.equal(talk("I need an ad account", "how do I pay?").ctx.topic, "adpay");
  assert.equal(talk("I'm a creator", "how do I pay?").ctx.topic, "cost");
  assert.equal(talk("I have a brand", "how much does it cost?").ctx.topic, "adaccount");
});

test("country is remembered", () => {
  assert.equal(talk("I'm in Dubai, is it free?", "how do I join").result.answer.cta.href, REGIONS.find((r) => r.code === "MENA").url);
  assert.equal(talk("I'm in Dubai", "and in Germany?").result.answer.cta.href, LINKS.contact);
});

test("a country from a brand is a market, not an apply link", () => {
  assert.equal(talk("I have a brand", "Germany").ctx.topic, "adaccount");
  assert.equal(talk("I have a brand", "I am in Dubai, how do I join as a creator").ctx.topic, "place");
});

test("yes, more and no", () => {
  assert.equal(talk("I'm a creator", "yes").result.form, "check");
  assert.equal(talk("I'm a brand", "sure").result.form, "brief");
  assert.equal(talk("commission", "tell me more").ctx.topic, "payout");
  assert.equal(talk("commission", "no").ctx.topic, "no");
});

test("typos never turn one known word into another", () => {
  assert.ok(isTypo("contact", "contract"));
  assert.equal(understand("contact").topic, "contact");
  assert.equal(understand("contract").topic, "leaving");
});

test("every place name finds its own region", () => {
  for (const region of REGIONS) for (const name of Object.keys(region.places)) {
    assert.equal(understand(`I am in ${name}`).place?.region?.code, region.code, name);
  }
  for (const name of Object.keys(UNLISTED)) assert.equal(understand(`I am in ${name}`).place?.display, name);
  assert.equal(REGIONS.length, 26);
  assert.equal(REGIONS.filter((r) => r.url).length, 18);
});

function checkAnswer(name, a) {
  for (const lang of LANGS) {
    assert.ok(a.lead[lang], `${name} lead ${lang}`);
    if (a.note) assert.ok(a.note[lang], `${name} note ${lang}`);
    if (a.rows) assert.equal(a.rows[lang].length, a.rows.en.length, `${name} rows ${lang}`);
    if (a.steps) assert.equal(a.steps[lang].length, a.steps.en.length, `${name} steps ${lang}`);
    if (a.cta) assert.ok(a.cta.label[lang] && (a.cta.href || FORMS[a.cta.action]), `${name} button ${lang}`);
    for (const next of a.next || []) assert.ok(ANSWERS[next]?.q?.[lang], `${name} -> ${next} ${lang}`);
  }
  if (a.source) assert.ok(LINKS[a.source], `${name} source`);
  assert.ok((a.next || []).length <= 2, `${name} follow-ups`);
}

test("every answer is complete in all languages", () => {
  for (const [name, a] of Object.entries(ANSWERS)) checkAnswer(name, a);
  for (const age of [12, 17, 30]) checkAnswer("age", ageAnswer(age));
  for (const n of [500, 50000]) checkAnswer("followers", followerAnswer(n));
  for (const r of [REGIONS[0], REGIONS[18], null]) checkAnswer("place", placeAnswer({ display: "X", region: r }));
  checkAnswer("check", checkResult({ age: "18", followers: "high", signed: "no", place: { display: "X", region: REGIONS[0] } }));
  for (const step of FORMS.plan[0].options) for (const level of FORMS.plan[1].options) checkAnswer("plan", planResult({ kind: step.id, level: level.id }));
  checkAnswer("brief", briefResult({ service: "ad", market: "UK", budget: "m" }));
  for (const lang of LANGS) assert.deepEqual(Object.keys(UI[lang]).sort(), Object.keys(UI.en).sort());
});

test("creators come first", () => {
  assert.equal(talk("hi", "yes").result.form, "check");
  for (const name of ["greeting", "unknown", "overview", "no"]) assert.ok(!ANSWERS[name].next.includes("brand"), name);
});

test("under-age creators never get an apply link", () => {
  const uk = { display: "United Kingdom", region: REGIONS[1] };
  for (const age of ["0", "16"]) assert.equal(checkResult({ age, followers: "high", signed: "no", place: uk }).cta, undefined);
  assert.equal(checkResult({ age: "0", followers: "high", signed: "no", place: { display: "US", region: REGIONS[0] } }).cta, undefined);
});
