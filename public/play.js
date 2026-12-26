/* What visitors can do on this page.
   1. Snow and rain   2. The chart       3. Your studies, your turn
   4. Lines that draw themselves         5. The books
   Without this file the website still works: it only stands still. */

const find = (what, where = document) => where.querySelector(what);
const all = (what, where = document) => [...where.querySelectorAll(what)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The texts in the language of the page: see languages.js */
const say = window.say ?? ((text) => text);

const MONTHS = say("January February March April May June July August "
  + "September October November December").split(" ");

/* The numbers of the table, and one true sentence for each month */
const RAIN = [76.9, 91.0, 114.2, 154.2, 88.1, 18.6,
  11.4, 31.1, 69.6, 105.7, 112.7, 77.4];
const ANSWERS = [
  "January brings half the rain of April.",
  "From January to April, every month is wetter than the last.",
  "March, April and May bring more than a third of the year's rain.",
  "In Kigali, April alone brings more rain than June, July, August and September together.",
  "After May, the rain almost stops: from 88 millimetres to 19 in June.",
  "June and July together bring 30 millimetres. April brings five times as much.",
  "July is the driest month. April brings more than 13 times as much rain.",
  "In August the rain comes back: almost three times as much as in July.",
  "September brings more rain than June, July and August together.",
  "October and November bring more than a fifth of the year's rain.",
  "November is the third wettest month, just behind March.",
  "December and January bring the same rain: 77 millimetres each.",
];


/* 1. SNOW AND RAIN. They take turns. In the empty white, the mouse is an
      umbrella. You can change these four: */

const SKY = "season";  /* "season", "both", "snow", "rain" or "nothing" */
const TURN = 30;       /* after how many seconds do they change? */
const SPEED = 1;       /* 0.5 is half as fast, 2 is twice as fast */
const AMOUNT = 1;      /* 0.5 is half as much, 2 is twice as much */

/* "season": snow and rain from 18 December to 6 January, then only rain */
const date = (new Date().getMonth() + 1) * 100 + new Date().getDate();
const TURNS = SKY === "both" || (SKY === "season" && (date >= 1218 || date <= 106));

/* The rain follows the year as you scroll: January at the top. */
const weather = { month: 0, chosen: null, on: !calm && SKY !== "nothing",
  snowUntil: 0, start: 0 };

/* Is it snowing now, or raining? */
const snowing = () => SKY === "snow" || performance.now() < weather.snowUntil
  || (TURNS && (performance.now() - weather.start) / 1000 % (2 * TURN) < TURN);

{
  const canvas = document.createElement("canvas");
  canvas.className = "sky";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const pen = canvas.getContext("2d");
  const drops = [];
  const splashes = [];
  const resting = [];
  const mouse = { x: -999, y: -999, open: 0, dry: false };
  let width, height, sharp, edge, boxes = [], last = 0, storm = 1.6;

  const sharpness = () => Math.min(devicePixelRatio || 1, 2);
  const size = () => {
    sharp = sharpness();
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    edge = parseFloat(getComputedStyle(find(".menu")).paddingLeft);
  };

  /* Where can a drop land? */
  const look = () => {
    boxes = all(".papers, .button, .portrait, .bars, .example table, .pile li")
      .map((box) => box.getBoundingClientRect())
      .filter((box) => box.width && box.bottom > 0 && box.top < height);
    const way = scrollY / Math.max(1, document.body.scrollHeight - height);
    weather.month = Math.min(11, Math.floor(way * 12));
  };

  const drop = (anywhere) => ({
    x: Math.random() * (width + 80),
    y: anywhere ? Math.random() * height : -30 - Math.random() * height * 0.4,
    near: Math.random(), /* 0 is far away, 1 is close */
    turn: Math.random() * 6,
    snow: snowing(),
  });

  const paint = (now) => {
    const time = Math.min(0.05, (now - last) / 1000);
    last = now;
    const bell = now < weather.snowUntil; /* the Christmas bell brings more snow */
    const season = snowing();
    const month = weather.chosen ?? weather.month;
    storm = Math.max(1, storm - time * 0.18);
    const much = season ? (bell ? 230 : 110) : RAIN[month] * 1.7;
    const wanted = !weather.on && !(bell && SKY === "nothing") ? 0 : Math.round(
      much * AMOUNT * storm * (width * height) / 1000000);

    const empty = !drops.length;
    while (drops.length < wanted) drops.push(drop(empty));
    /* Somebody stopped it: clear the sky within a second */
    if (!wanted) drops.length = Math.floor(drops.length * 0.93);

    /* A clean sheet for every picture. The browser may forget the scale of the
       drawing, for example after a pause, so we say it again each time. */
    if (width !== innerWidth || height !== innerHeight || sharp !== sharpness()) size();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.lineCap = "round";

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      const snow = d.snow;
      const speed = SPEED * (snow ? 40 + d.near * 50 : 110 + d.near * 140);
      const before = d.y;
      d.y += speed * time;
      d.x += snow ? Math.sin(now / 900 + d.turn) * 0.5 : -speed * time * 0.1;

      /* The umbrella */
      if (mouse.open > 0.05) {
        const across = d.x - mouse.x;
        const reach = 74 * mouse.open;
        if (Math.abs(across) < reach && d.y > mouse.y - 92 && before < mouse.y + 60) {
          d.x = mouse.x + Math.sign(across || 1) * (reach + Math.random() * 8);
          if (!snow) splash(d.x, mouse.y - 40, 1);
        }
      }

      /* A box: the near drops land on it */
      let landed = d.y > height + 30;
      if (d.near > 0.35) {
        for (const box of boxes) {
          if (before <= box.top && d.y >= box.top && d.x > box.left && d.x < box.right) {
            if (snow) rest(d, box.top, now); else splash(d.x, box.top, 2);
            landed = true;
          }
        }
      }
      if (landed) {
        if (drops.length > wanted) drops.splice(i, 1);
        else drops[i] = drop(false);
        continue;
      }

      /* Strong at the edges, very light behind the text */
      const outside = Math.min(1, Math.max(0,
        (Math.max(edge - d.x, d.x - (width - edge)) + 30) / 90));
      const clear = edge > 70 ? 0.1 + outside * 0.36 : 0.13;
      pen.strokeStyle = `rgba(0, 51, 153, ${clear * (0.45 + d.near * 0.75)})`;
      pen.lineWidth = 0.7 + d.near * 1.1;
      pen.beginPath();
      if (snow) {
        flake(d.x, d.y, 2.5 + d.near * 4.5, d.turn + now / 4000);
      } else {
        const long = 9 + d.near * 20;
        pen.moveTo(d.x + long * 0.1, d.y - long);
        pen.lineTo(d.x, d.y);
      }
      pen.stroke();
    }

    /* The flakes that landed: they stay four seconds and melt */
    for (let i = resting.length - 1; i >= 0; i--) {
      const r = resting[i];
      r.age += time / 4;
      if (r.age > 1) { resting.splice(i, 1); continue; }
      pen.strokeStyle = `rgba(0, 51, 153, ${0.5 * Math.min(1, 2 - 2 * r.age)})`;
      pen.lineWidth = 1.3;
      pen.beginPath();
      flake(r.x, r.y - scrollY, r.arm, r.turn);
      pen.stroke();
    }

    /* The splashes */
    pen.lineWidth = 1.4;
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.age += time * 3.2;
      if (s.age > 1) { splashes.splice(i, 1); continue; }
      pen.strokeStyle = `rgba(0, 51, 153, ${0.5 * (1 - s.age)})`;
      const x = s.x + s.side * s.age * 13;
      const y = s.y - Math.sin(s.age * Math.PI) * s.high;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + s.side * 1.5, y + 1.5);
      pen.stroke();
    }

    /* Draw the umbrella where the page is empty */
    mouse.open += ((mouse.dry && weather.on ? 1 : 0) - mouse.open) * Math.min(1, time * 9);
    if (mouse.open > 0.05) umbrella();
    requestAnimationFrame(paint);
  };

  function flake(x, y, arm, turn) {
    for (let k = 0; k < 3; k++) {
      const a = turn + k * Math.PI / 3;
      pen.moveTo(x - Math.cos(a) * arm, y - Math.sin(a) * arm);
      pen.lineTo(x + Math.cos(a) * arm, y + Math.sin(a) * arm);
    }
  }

  function rest(d, y, now) {
    if (resting.length > 120) return;
    const arm = 2.5 + d.near * 4.5;
    resting.push({ x: d.x, y: y + scrollY - arm * 0.6, arm, age: 0,
      turn: d.turn + now / 4000 });
  }

  function splash(x, y, many) {
    for (let k = 0; k < many && splashes.length < 160; k++) {
      splashes.push({ x, y, age: 0, high: 4 + Math.random() * 9,
        side: k % 2 ? 1 : -1 });
    }
  }

  function umbrella() {
    const wide = 66 * mouse.open;
    pen.save();
    pen.translate(mouse.x, mouse.y - 22);
    pen.globalAlpha = mouse.open;
    pen.strokeStyle = "#003399";
    pen.fillStyle = "#ffe14d";
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(-wide, 0);
    pen.bezierCurveTo(-wide * 0.86, -wide * 1.02, wide * 0.86, -wide * 1.02, wide, 0);
    for (let k = 1; k <= 4; k++) {
      pen.quadraticCurveTo(wide - (k - 0.5) * wide / 2, -11, wide - k * wide / 2, 0);
    }
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(0, -wide * 0.76); pen.lineTo(0, -wide * 0.88);
    pen.moveTo(0, -6); pen.lineTo(0, 44);
    pen.quadraticCurveTo(0, 54, -8, 53);
    pen.stroke();
    pen.restore();
  }

  size();
  look();
  addEventListener("resize", () => { size(); look(); });
  addEventListener("scroll", look, { passive: true });
  setInterval(look, 700);
  addEventListener("pointermove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    mouse.dry = event.pointerType === "mouse"
      && event.target.matches?.("html, body, main, section, footer, .lead, .turn, .with-photo, .halves, .shelf");
  });
  document.addEventListener("pointerleave", () => { mouse.dry = false; });
  if (!calm) requestAnimationFrame(paint);

  /* The small note at the edge, and the same note below the table */
  const note = find(".weather");
  const line = find(".sky-note");
  const SNOW = say("Snow in Kigali? Only on this page.");
  if (note && line && !calm && SKY !== "nothing") {
    note.hidden = line.hidden = false;
    if (SKY === "snow") find("span", line).textContent = SNOW;
    const label = find("span", note);
    let shown = "";
    setInterval(() => {
      const month = weather.chosen ?? weather.month;
      const text = snowing() ? SNOW
        : say("Kigali in MONTH: NUMBER mm of rain")
          .replace("MONTH", MONTHS[month]).replace("NUMBER", Math.round(RAIN[month]));
      if (text !== shown) { label.textContent = shown = text; name(); }
    }, 250);
  }
  const stops = all(".stop");
  function name() {
    const stop = snowing() ? "Stop the snow" : "Stop the rain";
    const again = SKY === "snow" || TURNS ? "Let it snow" : "Let it rain";
    stops.forEach((button) => {
      button.textContent = say(weather.on ? stop : again);
    });
  }
  name();
  stops.forEach((button) => {
    button.addEventListener("click", () => {
      weather.on = !weather.on;
      if (weather.on) weather.start = performance.now(); /* begin with snow */
      name();
    });
  });
}


/* 2. THE CHART. One click turns the table into bars. */

{
  const table = find(".example table");
  const answer = find(".answer");
  if (table && answer) {
    const most = Math.max(...RAIN);
    const bars = document.createElement("div");
    bars.className = "bars";
    bars.hidden = true;
    bars.innerHTML = RAIN.map((mm, i) => `
      <button type="button" style="--h: ${(mm / most).toFixed(3)}; --i: ${i}"
        aria-label="${MONTHS[i]}, ${Math.round(mm)} ${say("millimetres")}">
        <b>${Math.round(mm)}</b><i></i><span>${all("th", table)[i].textContent}</span>
      </button>`).join("");
    table.after(bars);

    const change = document.createElement("button");
    change.type = "button";
    change.className = "link";
    change.textContent = say("Turn the table into a chart");
    bars.after(change);

    const buttons = all("button", bars);
    const choose = (i, rain = true) => {
      buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      answer.textContent = say(ANSWERS[i]);
      weather.chosen = rain ? i : null;
    };
    buttons.forEach((button, i) => {
      button.addEventListener("click", () => choose(i));
      button.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") choose(i);
      });
    });
    bars.addEventListener("pointerleave", () => { weather.chosen = null; });

    change.addEventListener("click", () => {
      const chart = bars.hidden;
      /* The title of the table stays, the numbers go */
      table.classList.toggle("only-title", chart);
      bars.hidden = !chart;
      change.textContent = say(chart ? "Back to the table" : "Turn the table into a chart");
      choose(3, false);
    });
    addEventListener("scroll", () => { weather.chosen = null; }, { passive: true });
  }
}


/* 3. YOUR STUDIES, AND YOUR TURN. Every study is one article with the class
      "paper" in index.html. Its dot appears by itself. */

const STAY = 14; /* seconds for each study. 0: only when somebody clicks */

{
  const left = find(".left");
  const tools = find(".try");
  const arrow = find(".arrow");

  /* Put the sentence and the source of each study in their places */
  const studies = all(".paper").map((paper, i) => {
    const says = find(".says", paper) ?? find(".sentences .says");
    const credit = find(".credit", paper) ?? find(".credits .credit");
    const parts = [paper, says, credit];
    all("mark", paper).forEach((mark, k) => mark.style.setProperty("--i", k));
    if (i) {
      find(".sentences").append(says);
      find(".credits").append(credit);
      parts.forEach((part) => part.classList.add("waiting"));
      paper.hidden = false;
    }
    return { paper, says, credit, parts, text: says.innerHTML,
      title: find("h2", paper).textContent, words: null };
  });

  const [other, turn, undo, send] = all("button, a", tools);
  const hint = find("p", tools);
  let now = 0, picked = [], yours = false, auto = STAY > 0 && !calm, seconds = 0;
  const study = () => studies[now];

  /* The dots */
  const button = (name, title, click) => {
    const it = document.createElement("button");
    it.type = "button";
    it.className = name;
    it.title = title;
    it.setAttribute("aria-label", title);
    it.addEventListener("click", click);
    return it;
  };
  const dots = document.createElement("div");
  dots.className = "dots";
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", say("My studies"));
  const each = studies.map(({ title }, i) =>
    button("dot", title, () => { setAuto(false); go(i); }));
  const hold = button("hold", "", () => setAuto(!auto));
  dots.append(...each);
  if (!calm && STAY > 0) dots.append(hold);

  function mark() {
    each.forEach((dot, i) => dot.setAttribute("aria-current", i === now));
  }
  function setAuto(on) {
    auto = on && STAY > 0;
    seconds = 0;
    hold.classList.toggle("off", !auto);
    hold.title = say(auto ? "Stop the change" : "Change by itself");
    hold.setAttribute("aria-label", hold.title);
  }
  mark();
  setAuto(auto);
  if (studies.length > 1) left.prepend(dots);

  /* The big sentence has four lines at most: a longer one gets smaller */
  const measure = () => {
    if (yours) return;
    studies.forEach((one) => {
      for (one.fit = 1; one.fit > 0.6; one.fit = Number((one.fit - 0.03).toFixed(2))) {
        one.says.style.setProperty("--fit", one.fit);
        const letters = parseFloat(getComputedStyle(one.says).fontSize);
        if (one.says.offsetHeight < letters * 4.9 && one.says.scrollWidth <= one.says.clientWidth) break;
      }
    });
  };
  document.fonts.ready.then(measure);
  addEventListener("resize", measure);

  /* The words of the sentence appear together with the circles */
  const speak = ({ paper, says, text }) => {
    says.innerHTML = text;
    if (calm) return;
    const circles = all("mark", paper)
      .flatMap((circle, k) => circle.textContent.trim().split(/\s+/).map(() => k));
    const walk = document.createTreeWalker(says, NodeFilter.SHOW_TEXT);
    const texts = [];
    let n = 0;
    while (walk.nextNode()) texts.push(walk.currentNode);
    for (const node of texts) {
      const pieces = document.createDocumentFragment();
      for (const bit of node.textContent.split(/(\s+)/)) {
        if (!bit.trim()) { pieces.append(bit); continue; }
        const word = document.createElement("i");
        word.className = "w";
        word.textContent = bit;
        word.style.setProperty("--i", circles[n] ?? circles.at(-1) ?? 0);
        n++;
        pieces.append(word);
      }
      node.replaceWith(pieces);
    }
    says.style.setProperty("--last", circles.at(-1) ?? 0);
    says.classList.add("new");
  };

  let leaving;
  function go(next) {
    end();
    seconds = 0;
    next = (next + studies.length) % studies.length;
    if (next === now) return;
    const old = study();
    now = next;
    mark();
    clearTimeout(leaving);
    studies.forEach((one) => {
      one.paper.classList.remove("leaving", "arriving");
      one.parts.forEach((part) => part.classList.toggle("waiting", one !== study()));
    });
    if (!calm) {
      old.paper.classList.remove("waiting");
      old.paper.classList.add("leaving");
      leaving = setTimeout(() => {
        old.paper.classList.remove("leaving");
        old.paper.classList.add("waiting");
      }, 340);
      study().paper.classList.add("arriving");
      arrow.classList.remove("again");
      void arrow.offsetWidth;
      arrow.classList.add("again");
    }
    speak(study());
  }

  /* By itself: only when nobody is reading, writing or looking elsewhere */
  setInterval(() => {
    const box = left.getBoundingClientRect();
    const busy = yours || document.hidden || box.bottom < 200 || box.top > innerHeight
      || find(".left:hover, .sentences:hover") || find(".left :focus-visible");
    if (auto && !busy && ++seconds >= STAY) go(now + 1);
  }, 1000);

  /* On a phone: push the paper to the side */
  let touch = null;
  left.addEventListener("touchstart", (event) => { touch = event.touches[0]; }, { passive: true });
  left.addEventListener("touchend", (event) => {
    const { clientX, clientY } = event.changedTouches[0];
    const across = clientX - touch.clientX;
    if (yours || Math.abs(across) < 60 || Math.abs(clientY - touch.clientY) > 50) return;
    setAuto(false);
    go(now + (across < 0 ? 1 : -1));
  }, { passive: true });

  other.addEventListener("click", () => { setAuto(false); go(now + 1); });


  /* YOUR TURN: every word becomes something you can click */
  const prepare = (one) => {
    if (one.words) return;
    one.words = [];
    for (const part of all(".columns p:not(.formula)", one.paper)) {
      const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walk.nextNode()) texts.push(walk.currentNode);
      for (const text of texts) {
        if (text.parentNode.matches("sub")) continue;
        const pieces = document.createDocumentFragment();
        for (const bit of text.textContent.split(/(\s+)/)) {
          if (!/[\p{L}\p{N}]/u.test(bit)) { pieces.append(bit); continue; }
          const word = document.createElement("span");
          word.className = "word";
          word.textContent = bit;
          one.words.push(word);
          pieces.append(word);
        }
        text.replaceWith(pieces);
      }
    }
    one.words.forEach((word) => word.addEventListener("click", () => {
      if (!yours) return;
      const place = picked.indexOf(word);
      if (place < 0) picked.push(word); else picked.splice(place, 1);
      show();
    }));
  };

  const clean = (word) => word.textContent.replace(/^\(/, "").replace(/[.,:;()]+$/, "");

  const show = () => {
    const { words, says } = study();
    words.forEach((word) => {
      const place = picked.indexOf(word);
      word.classList.toggle("on", place >= 0);
      if (place >= 0) word.style.setProperty("--ring", `url("images/ring${place % 3 + 1}.svg")`);
    });
    const text = picked.map(clean).join(" ");
    const full = text ? text[0].toUpperCase() + text.slice(1) + "." : "";
    says.textContent = full || say("Click the words that matter.");
    says.classList.toggle("empty", !full);
    /* A long sentence needs smaller letters */
    const fit = Math.min(1, Math.sqrt(56 / says.textContent.length));
    says.style.setProperty("--fit", Math.max(0.36, fit).toFixed(2));
    undo.hidden = send.hidden = !picked.length;
    hint.textContent = full || say("Click words in the text above. They become your sentence.");
    send.href = "mailto:oniyompuhwe@gmail.com?subject="
      + encodeURIComponent(say("My sentence from your website"))
      + "&body=" + encodeURIComponent(`${say("Dear Olivier,\n\nThis is the sentence I made:")} "${full}"\n\n`);
  };

  const begin = () => {
    yours = true;
    picked = [];
    prepare(study());
    study().paper.classList.add("playing", "yours");
    left.classList.add("busy");
    turn.textContent = say("Back to Olivier's sentence");
    other.hidden = true;
    hint.hidden = false;
    show();
  };

  function end() {
    if (!yours) return;
    yours = false;
    const { paper, says, words, text } = study();
    words.forEach((word) => word.classList.remove("on"));
    paper.classList.remove("playing", "yours");
    left.classList.remove("busy");
    says.innerHTML = text;
    says.classList.remove("empty", "new");
    says.style.setProperty("--fit", study().fit);
    undo.hidden = send.hidden = hint.hidden = true;
    turn.textContent = say("Your turn: circle your own words");
    other.hidden = false;
  }

  turn.addEventListener("click", () => { if (yours) end(); else begin(); });
  undo.addEventListener("click", () => { picked.pop(); show(); });
  tools.hidden = false;
}


/* 4. LINES THAT DRAW THEMSELVES when they come into view */

if (!calm && "IntersectionObserver" in window) {
  document.documentElement.classList.add("draws");
  const watch = new IntersectionObserver((seen) => {
    for (const one of seen) {
      if (!one.isIntersecting) continue;
      one.target.classList.add("seen");
      watch.unobserve(one.target);
    }
  }, { threshold: 0.35, rootMargin: "0px 0px -8% 0px" });
  all(".after, .offers u, .shelf, .example table").forEach((part) => watch.observe(part));
}


/* 5. THE BOOKS. A click shows the full entry in the list. */

{
  const list = find("#research details");
  const plain = (text) => text.replace(/\s+/g, " ").trim().toLowerCase();
  for (const book of all(".pile li")) {
    const title = plain(find("b", book).textContent);
    const entry = list && all(".list li", list).find((li) => plain(li.textContent).includes(title));
    if (!entry) continue;
    const open = () => {
      list.open = true;
      all(".found", list).forEach((li) => li.classList.remove("found"));
      entry.classList.add("found");
      entry.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    };
    book.tabIndex = 0;
    book.setAttribute("role", "button");
    book.addEventListener("click", open);
    book.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
    });
  }
}
