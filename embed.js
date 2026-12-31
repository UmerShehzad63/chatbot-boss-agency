// BOSS AI site widget. Add before </body>:
// <script src="https://YOUR-ADDRESS/embed.js" defer></script>
(function () {
  if (window.bossAI) return;
  window.bossAI = true;
  var base = new URL(".", document.currentScript.src);
  var host = document.createElement("div");
  var root = host.attachShadow({ mode: "open" }); // keeps the site's styles and ours apart
  root.innerHTML =
    "<style>" +
    ":host{all:initial}" +
    "button{position:fixed;inset-block-end:24px;inset-inline-end:24px;z-index:2147483000;width:72px;height:72px;padding:0;border:2px solid #bff747;border-radius:50%;background:#171717;cursor:pointer;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.35)}" +
    "button img{width:100%;height:100%;object-fit:cover;display:block}" +
    "button:focus-visible{outline:3px solid #bff747;outline-offset:3px}" +
    "iframe{position:fixed;inset-block-end:24px;inset-inline-end:24px;z-index:2147483001;width:400px;height:min(660px,calc(100dvh - 48px));border:1px solid #2c2c2c;border-radius:20px;background:#0a0a0a;box-shadow:0 16px 48px rgba(0,0,0,.45);color-scheme:dark}" +
    "[hidden]{display:none!important}" +
    "@media(max-width:480px){iframe{inset:0;width:100%;height:100dvh;border:0;border-radius:0}}" +
    "</style>" +
    '<button type="button" aria-label="Chat with BOSS AI" aria-expanded="false"><img alt=""></button>';
  var button = root.querySelector("button");
  root.querySelector("img").src = new URL("assets/img/avatar.png", base).href;
  var frame;

  function toggle(open) {
    if (open && !frame) {
      frame = document.createElement("iframe");
      frame.title = "BOSS AI chat";
      frame.allow = "clipboard-write";
      frame.src = new URL("index.html?embed=1", base).href;
      root.appendChild(frame);
    }
    frame.hidden = !open;
    button.hidden = open;
    button.setAttribute("aria-expanded", String(open));
    (open ? frame : button).focus();
  }

  button.addEventListener("click", function () { toggle(true); });
  addEventListener("message", function (e) {
    if (frame && e.source === frame.contentWindow && e.data === "boss-ai:close") toggle(false);
  });
  document.body.appendChild(host);
})();
