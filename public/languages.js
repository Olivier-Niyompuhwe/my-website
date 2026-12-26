/* THE LANGUAGES: EN | FR | DE at the top right.
   English is written in index.html. It always comes first.
   French and German have their own files in the folder languages. */

const LANGUAGES = { en: "English", fr: "Français", de: "Deutsch" };

{
  const root = document.documentElement;
  const inFrame = window.top !== window; /* a preview has no address of its own */

  /* Which language? It stands in the address: ?lang=fr */
  let code = new URLSearchParams(location.search).get("lang");
  try { if (inFrame) code ??= sessionStorage.getItem("language"); } catch { /* English */ }
  if (!Object.hasOwn(LANGUAGES, code ?? "")) code = "en";


  /* 1. THE TEXTS. Every file in languages calls translate() with its list:
        first the English text, then the other one. Without a translation,
        the English text simply stays. */

  let words = {};
  window.say = (text) => words[text] ?? text;

  const plain = (html) => html.replace(/<!--[^]*?-->/g, "")
    .replace(/<(\w+)\s[^>]*>/g, "<$1>").replace(/\s+/g, " ").trim();

  const change = (place) => {
    const text = words[plain(place.innerHTML)];
    if (text === undefined) { [...place.children].forEach(change); return; }
    const before = [...place.querySelectorAll("*")];
    place.innerHTML = text;
    /* Links and circles keep their address and their look */
    for (const child of place.querySelectorAll("*")) {
      const old = before.find((one) => one.tagName === child.tagName);
      if (!old) continue;
      before.splice(before.indexOf(old), 1);
      for (const { name, value } of old.attributes) child.setAttribute(name, value);
    }
    if (place.lang === code) place.lang = "en";
  };

  window.translate = (list) => {
    /* No line break before : ; ? ! % and inside 400 000 */
    for (const [text, other] of Object.entries(list)) {
      words[text] = other.replace(/ (?=[:;?!%])|(?<=\d) (?=\d{3}\b)/g, "\u00a0")
        .replace(/(?<=\p{L})'(?=\p{L}|<)/gu, "’");
    }
    change(document.body);
    document.title = say(document.title);
    for (const picture of document.images) picture.alt = say(picture.alt);
    root.classList.remove("wait");
  };

  if (code === "en") root.classList.remove("wait");
  else {
    root.lang = code;
    document.write(`<script src="languages/${code}.js"><\/script>`);
  }


  /* 2. EN | FR | DE. The pen circles the language of the page. */

  const menu = document.querySelector(".menu");
  if (menu) {
    const here = location.href.split(/[?#]/)[0];
    const box = document.createElement("div");
    box.className = "language";
    box.innerHTML = Object.entries(LANGUAGES).map(([c, name]) => `<a lang="${c}"
      href="${c === "en" ? here : `${here}?lang=${c}`}" title="${name}" aria-label="${name}"
      ${c === code ? 'aria-current="true"' : ""}>${c.toUpperCase()}</a>`).join("");
    menu.append(box);
    if (inFrame) box.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      event.preventDefault();
      try { sessionStorage.setItem("language", link.lang); } catch { return; }
      location.reload();
    });
  }
}
