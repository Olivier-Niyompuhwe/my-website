/* CHRISTMAS: the tree, the balls, the bell and the song.
   It comes and goes by itself, every year: month, day. */

const FIRST_DAY = [12, 18]; /* 18 December, a week before Christmas */
const LAST_DAY = [1, 6];    /* 6 January */

const tell = window.say ?? ((text) => text); /* see languages.js */

const today = new Date();
const number = ([month, day]) => month * 100 + day;
const now = number([today.getMonth() + 1, today.getDate()]);

if (now >= number(FIRST_DAY) || now <= number(LAST_DAY)) {
  /* In December we wish a good next year, in January a good this year */
  const year = today.getFullYear() + (today.getMonth() > 5 ? 1 : 0);
  document.querySelectorAll(".christmas .year")
    .forEach((place) => { place.textContent = year; });

  const part = document.querySelector(".christmas");
  const tree = part.querySelector(".tree");
  const text = tree.querySelector("p");
  part.hidden = false;

  /* The star, drawn with the blue pen */
  tree.insertAdjacentHTML("afterbegin", `
    <svg class="star" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 5L62 36L95 39L69 60L78 93L50 74L22 92L31 60L5 38L38 36Z"
        fill="#f6bd16" stroke="#003399" stroke-width="3" stroke-linejoin="round"/>
      <path d="M51 8L64 35L93 40" fill="none" stroke="#003399"
        stroke-width="1.5" stroke-linecap="round"/>
    </svg>`);
  const right = document.createElement("i");
  right.className = "right";
  text.prepend(right);

  /* A ball after every sixth word */
  let count = 0;
  for (const node of [...text.childNodes]) {
    if (node.nodeType !== 3) continue;
    const pieces = document.createDocumentFragment();
    for (const bit of node.textContent.split(/(\s+)/)) {
      pieces.append(bit);
      if (bit.trim() && ++count % 6 === 0) {
        const ball = document.createElement("button");
        ball.type = "button";
        ball.className = "ball";
        ball.tabIndex = -1;
        ball.setAttribute("aria-hidden", "true");
        pieces.append(" ", ball);
      }
    }
    node.replaceWith(pieces);
  }
  const balls = [...text.querySelectorAll(".ball")];

  /* The tree grows until the whole text fits into it */
  const grow = () => {
    const end = document.createRange();
    end.selectNodeContents(text);
    end.setStart(text, text.childNodes.length - 1);
    for (let high = 26; high < 70; high += 0.5) {
      text.style.height = `${high}rem`;
      const box = text.getBoundingClientRect();
      const lines = [...end.getClientRects()].filter((line) => line.width);
      if (Math.max(...lines.map((line) => line.bottom)) - box.top < box.height * 0.905) break;
    }
  };
  document.fonts.ready.then(grow);
  addEventListener("resize", grow);

  /* Sounds: a few pure tones that fade away sound like metal */
  let studio;
  const tone = (pitch, when, long, loud, metal, out) => {
    studio ??= new AudioContext();
    studio.resume();
    const start = studio.currentTime + when;
    metal.forEach(([times, share]) => {
      const wave = studio.createOscillator();
      const volume = studio.createGain();
      wave.frequency.value = pitch * times;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(loud * share, start + 0.006);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + long / Math.sqrt(times));
      wave.connect(volume).connect(out ?? studio.destination);
      wave.start(start);
      wave.stop(start + long);
    });
  };
  const BELL = [[0.5, 0.5], [1, 1], [1.2, 0.6], [1.5, 0.4], [2, 0.7], [2.74, 0.35], [3.76, 0.2]];
  const CHIME = [[1, 1], [2.76, 0.35], [5.4, 0.12]];

  /* "Jingle Bells", J. L. Pierpont, 1857: note and length. Two rounds,
     then it stops by itself. */
  const NOTES = { C: 523.25, D: 587.33, E: 659.26, F: 698.46, G: 783.99 };
  const SONG = [
    "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4",                 /* round one */
    "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2",   /* stays open */
    "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4",                 /* round two */
    "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4",      /* comes home */
  ].join(" ").split(" ").map((n) => [NOTES[n[0]], Number(n.slice(1))]);

  /* The balls: every touch plays the next note */
  let next = 0;
  balls.forEach((ball) => ball.addEventListener("click", () => {
    tone(SONG[next % SONG.length][0], 0, 1.4, 0.16, CHIME);
    next++;
  }));

  /* The whole song: the balls light up one by one. A second click stops it. */
  const [ringButton, songButton] = part.querySelectorAll(".play button");
  let timers = [];
  let music = null;

  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    balls.forEach((ball) => ball.classList.remove("now"));
    music?.gain.setTargetAtTime(0, studio.currentTime, 0.06);
    music = null;
    songButton.textContent = tell("Play the song");
  };

  songButton.addEventListener("click", () => {
    if (music) { stop(); return; }
    studio ??= new AudioContext();
    music = studio.createGain();
    music.connect(studio.destination);
    songButton.textContent = tell("Stop the song");

    let beat = 0;
    SONG.forEach(([pitch, long], i) => {
      const when = beat * 0.29;
      const ball = balls[Math.floor(i / 2) % balls.length];
      tone(pitch, when + 0.05, 1.2, 0.16, CHIME, music);
      timers.push(setTimeout(() => ball.classList.add("now"), when * 1000),
        setTimeout(() => ball.classList.remove("now"), when * 1000 + 240));
      beat += long;
    });

    /* The end: a last chord, and all the lights together */
    const end = (beat - 2) * 0.29;
    [NOTES.C, NOTES.E, NOTES.G, NOTES.C * 2].forEach((pitch, i) =>
      tone(pitch, end + 0.05 + i * 0.07, 3, 0.11, CHIME, music));
    timers.push(setTimeout(() => balls.forEach((ball) => ball.classList.add("now")), end * 1000),
      setTimeout(stop, end * 1000 + 2800));
  });

  /* The bell */
  const bell = document.createElement("button");
  bell.type = "button";
  bell.className = "bell";
  bell.innerHTML = `
    <svg viewBox="0 0 120 186" aria-hidden="true">
      <g class="hang" stroke="#003399" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M60 -20C59 12 61 32 60 58"/>
        <g class="tongue"><path d="M60 110L60 158"/><circle cx="60" cy="163" r="9" fill="#f6bd16"/></g>
        <path fill="#f6bd16" d="M60 66C41 66 34 82 32 104C30 127 24 138 10 150C40 158 80 158 110 150C96 138 90 127 88 104C86 82 79 66 60 66Z"/>
        <path stroke="#ffffff" stroke-width="5" d="M45 84C41 95 40 108 39 119"/>
        <path stroke-width="2" d="M29 131C50 137 71 137 92 130"/>
        <path fill="#c8202f" d="M60 66C48 50 28 48 27 60C26 72 47 73 60 66C73 73 94 71 93 59C92 47 72 50 60 66Z"/>
        <path fill="#c8202f" d="M53 62C56 58 64 58 67 62C69 68 64 73 60 73C55 73 51 68 53 62Z"/>
      </g>
    </svg>${tell("ring me")}`;
  document.body.append(bell);

  const ring = () => {
    bell.classList.remove("rings");
    void bell.offsetWidth;
    bell.classList.add("rings");
    [0, 0.62, 1.24].forEach((when, i) => tone(622, when, 3.2, 0.2 / (i + 1), BELL));
    /* The rain becomes snow for half a minute */
    if (typeof weather === "object") weather.snowUntil = performance.now() + 30000;
  };
  ringButton.addEventListener("click", ring);
  bell.addEventListener("click", () => {
    ring();
    setTimeout(() => part.scrollIntoView({ behavior: "smooth", block: "center" }), 1100);
  });
}
