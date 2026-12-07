(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // localStorage can throw in private mode or when storage is blocked.
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
  };

  // ---------------------------------------------------------------- words

  const ELF_LINES = [
    "I hacked your iPad while you were asleep. Mwahaha! 😈",
    "Don't tell Santa, but I ate all the chocolate coins.",
    "This iPad now belongs to the elves. Mostly. A bit.",
    "Poke me again. I dare you. 👉",
    "I've hidden one of your socks. You'll never find it.",
    "Beep boop. I am a very serious hacker elf.",
    "My name is Twinkletoes McMischief and I approve this message.",
    "Psst… the Uninstall button is VERY fast. Good luck. 😏",
    "I'm not naughty, I'm 'creatively nice'.",
    "Fun fact: elves can't do fractions. That's why I deleted them.",
    "Reindeer hate Wi-Fi. Too many bars.",
    "Give me a biscuit and I MIGHT behave. Might.",
    "Hehehe. Tee hee. Mwahaha. Sorry, giggling is my hobby.",
    "I've set bedtime to 25 o'clock. You're welcome.",
    "Santa thinks I'm polishing sleighs right now. 🤫",
    "I put tinsel in the Wi-Fi. Now it's extra sparkly.",
  ];

  const POKE_LINES = [
    "Oi! That tickles! 😆",
    "Hey! I'm hacking here!",
    "Stop it! Hehehe!",
    "Boop detected. Boop returned. 👉",
    "That's my nose!",
    "Ten out of ten for poking skills!",
    "You poked an elf. That's going on the list. 📋",
  ];

  const DODGE_LINES = [
    "Too slow! 🏃", "Nope!", "Can't catch me!", "Wheee! 🎢",
    "Missed me!", "Over here! 👋", "Elves are very speedy!",
  ];

  const TERMINAL_LINES = [
    "Replacing wallpaper with tinsel… done",
    "Teaching the iPad to sing Jingle Bells… 63%",
    "Hiding all the green crayons… done",
    "Counting mince pies in the kitchen… ERROR: too many",
    "Upgrading reindeer to turbo mode… done",
    "Sending snowballs to port 1225… ok",
    "Checking the list. Checking it twice… done",
    "Turning homework into paper aeroplanes… done",
    "Installing extra giggles… 100%",
    "Downloading more snow… ❄️❄️❄️",
    "Unlocking the biscuit tin… 12% (it's well protected)",
    "Bribing the Wi-Fi with candy canes… accepted",
    "Swapping every vowel for a sprout… cancelled (too smelly)",
    "Elf firewall: ON. Elf brain: OFF.",
    "Polishing Rudolph's nose… shiny",
    "Teaching the snowman to dance… wobbly",
    "Wrapping the internet in paper… ran out of tape",
  ];

  const SCAN_STEPS = [
    "Checking behaviour in 2026…",
    "Counting sprouts hidden under plates…",
    "Measuring giggle levels…",
    "Inspecting bedroom tidiness… oh dear",
    "Asking the cat for a statement…",
    "Reading Santa's notes… (he writes really small)",
    "Calculating cheekiness…",
    "Asking the reindeer… they said 'moo'?",
  ];

  const OFFENCES = [
    "Laughed during a very serious moment",
    "Said \"I'm not tired\" while yawning",
    "Hid peas inside a napkin",
    "Danced when nobody was watching (we saw)",
    "Pretended to be asleep on Christmas Eve",
    "Took the biggest slice of cake",
    "Named a snowman Gary without asking him",
    "Sang the wrong words to Jingle Bells",
    "Was far too awesome on a Tuesday",
    "Hugged the teddy more than the elf",
    "Used the word 'bum' at dinner",
    "Made a fort out of ALL the cushions",
  ];

  const PUNISHMENTS = [
    "Must give the elf 3 biscuits.",
    "Must do a silly dance for 10 seconds.",
    "Must tell a grown-up a really bad joke.",
    "Must say \"Merry Christmas\" in a robot voice.",
    "No punishment. Santa says you're brilliant.",
    "Must give someone a big hug. Right now.",
  ];

  const HIDDEN_THINGS = [
    "the TV remote", "one left sock", "the last chocolate in the advent calendar",
    "all the spoons", "Rudolph's spare nose", "your favourite pen", "the sticky tape",
  ];

  const THREATS = [
    "rename all your teddies to Kevin",
    "replace every song with Jingle Bells (kazoo version)",
    "make all the clocks say 25 o'clock",
    "tickle you at breakfast",
    "turn all the snow pink",
    "make the iPad say 'pardon?' after everything",
  ];

  const DAILY_PRANKS = [
    { effect: "pink-snow", name: "Pink Snow Day ❄️💗", desc: "I've dyed all the snow pink. Strawberry flavour. Don't eat it." },
    { effect: "upside-down", name: "Topsy-Turvy Title 🙃", desc: "I flipped the app's name upside down. Tilt your head to read it." },
    { effect: "wobbly", name: "Jelly Apps 🍮", desc: "I swapped the app tiles for jelly. They won't stop wobbling." },
    { effect: "tilted", name: "Wonky Screen 📐", desc: "I nudged the whole screen a tiny bit. Is it straight? Are YOU straight?" },
    { effect: "comic", name: "Elf Handwriting Day ✍️", desc: "I changed the writing into my own handwriting. Very fancy." },
    { effect: "shy", name: "Shy Icons 🙈", desc: "The app icons are shy today. They keep ducking down to hide." },
    { effect: "mirror", name: "Mirror Mode 🪞", desc: "I put the app names in a mirror. sdrawkcab gnihtyreve!" },
    { effect: "big-snow", name: "Blizzard Mode 🌨️", desc: "I ordered EXTRA snow. Big flakes. Bring a scarf." },
  ];

  const PRANK_IDEAS = [
    "Stick googly eyes on things in the fridge. 👀",
    "Tie a ribbon round the TV remote and leave a note: 'Property of the Elf'.",
    "Wrap one small chocolate in ten layers of paper and give it to a grown-up.",
    "Speak only in Christmas song lyrics for five whole minutes.",
    "Make paper snowflakes and stick them all over someone's bedroom door.",
    "Rearrange the fridge magnets to spell ELF WAS HERE.",
    "Draw a smiley face on a banana and leave it in the fruit bowl.",
    "Hum Jingle Bells every time someone says 'the'.",
    "Line up all the teddies on the sofa like an audience waiting for a show.",
    "Put a bow on the toaster and tell everyone it's a present.",
    "Hide the TV remote inside a wrapped present with a clue on the tag.",
    "Make a trail of paper footprints from the window to the Christmas tree.",
    "Fill a grown-up's slipper with scrunched-up wrapping paper.",
    "Build a tiny snowman out of marshmallows on someone's plate.",
    "Write a biscuit ransom note from the elf and leave it by the kettle.",
    "Turn all the family photos upside down (gently!).",
    "Swap the places of two pictures on the wall. See how long it takes anyone to notice.",
    "Put a Santa hat on the houseplant.",
    "Answer every question today with 'Ho ho ho'.",
    "Leave a tiny elf-sized note somewhere silly: 'I was here. — The Elf'.",
  ];

  const BOOT_LINES = [
    { text: "NORTH POLE HACKER TERMINAL v12.25", cls: "gold" },
    { text: "" },
    { text: "> Connecting to iPad.............. CONNECTED" },
    { text: "> Sneaking past bedtime........... OK" },
    { text: "> Inspecting bedroom.............. TIDY-ISH 🧐" },
    { text: "> Searching for biscuits.......... 0 FOUND (rude)" },
    { text: "> Checking performing arts........ ⭐⭐⭐⭐⭐ BRAVO!" },
    { text: "> Hiding one sock................. DONE" },
    { text: "" },
    { text: "⚠ WARNING: THIS iPAD HAS BEEN HACKED BY AN ELF ⚠", cls: "warn" },
    { text: "" },
    { text: "> Installing Naughty Elf OS....... DONE" },
    { text: "Mwahaha! Hello, human. Let's have some fun. 🎄", cls: "gold" },
    { text: "P.S. Well done in performing arts! The elves gave you a standing ovation. 🎭👏", cls: "gold" },
    { text: "P.P.S. Keep that bedroom tidy. I'm watching… 👀", cls: "gold" },
  ];

  // ---------------------------------------------------------------- sound

  const sound = (() => {
    let ctx = null;
    let muted = store.get("elf-muted") === "1";

    function unlock() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
    }

    function tone({ freq = 440, to = freq, type = "sine", start = 0, dur = 0.2, vol = 0.18 }) {
      if (!ctx || muted) return;
      const t = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    const effects = {
      beep: () => tone({ freq: 880, type: "square", dur: 0.05, vol: 0.05 }),
      boing: () => tone({ freq: 140, to: 620, type: "triangle", dur: 0.35, vol: 0.25 }),
      giggle: () => [0, 0.09, 0.18, 0.27, 0.36].forEach((s, i) =>
        tone({ freq: 900 + i * 90, to: 1300 + i * 60, type: "sine", start: s, dur: 0.08, vol: 0.12 })),
      jingle: () => [[659, 0], [659, 0.18], [659, 0.36], [659, 0.6], [659, 0.78], [659, 0.96], [659, 1.2], [784, 1.38], [523, 1.56], [587, 1.74], [659, 1.92]]
        .forEach(([f, s]) => tone({ freq: f, type: "triangle", start: s, dur: 0.16, vol: 0.15 })),
      raspberry: () => {
        for (let i = 0; i < 8; i++) tone({ freq: 90 + (i % 2) * 25, type: "sawtooth", start: i * 0.05, dur: 0.06, vol: 0.12 });
      },
      sadTrombone: () => [[392, 0], [370, 0.35], [349, 0.7], [330, 1.05]]
        .forEach(([f, s], i) => tone({ freq: f, to: i === 3 ? 290 : f, type: "sawtooth", start: s, dur: i === 3 ? 0.8 : 0.3, vol: 0.1 })),
      tada: () => [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]]
        .forEach(([f, s]) => tone({ freq: f, type: "triangle", start: s, dur: 0.35, vol: 0.15 })),
      slide: () => tone({ freq: 1200, to: 200, type: "sine", dur: 0.4, vol: 0.18 }),
      chomp: () => [0, 0.15, 0.3].forEach((s) => tone({ freq: 220, to: 90, type: "square", start: s, dur: 0.1, vol: 0.1 })),
      error: () => [0, 0.2].forEach((s) => tone({ freq: 200, type: "square", start: s, dur: 0.15, vol: 0.1 })),
    };

    return {
      unlock,
      play(name) { if (effects[name]) effects[name](); },
      random() { this.play(pick(["boing", "giggle", "raspberry", "slide", "chomp"])); },
      get muted() { return muted; },
      toggle() {
        muted = !muted;
        store.set("elf-muted", muted ? "1" : "0");
        return muted;
      },
    };
  })();

  // ---------------------------------------------------------------- state

  const state = {
    calm: store.get("elf-calm") === "1",
    openPanel: null,
    panelCleanup: null,
    snowBig: false,
  };

  // ---------------------------------------------------------------- snow

  const snow = (() => {
    const canvas = $("#snow");
    const ctx = canvas.getContext("2d");
    let flakes = [];
    let colour = "#ffffff";

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reducedMotion ? 0 : Math.min(160, Math.round((innerWidth * innerHeight) / 9000));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }

    function makeFlake(anywhere) {
      const size = state.snowBig ? rand(3, 7) : rand(1, 3);
      return {
        x: Math.random() * innerWidth,
        y: anywhere ? Math.random() * innerHeight : -10,
        r: size,
        speed: 0.4 + Math.random() * (state.snowBig ? 1.6 : 1),
        drift: Math.random() * Math.PI * 2,
      };
    }

    function frame() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = colour;
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speed;
        f.drift += 0.01;
        f.x += Math.sin(f.drift) * 0.4;
        if (f.y > innerHeight + 10) flakes[i] = makeFlake(false);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    return {
      start() {
        resize();
        addEventListener("resize", resize);
        requestAnimationFrame(frame);
      },
      refresh() {
        colour = getComputedStyle(document.body).getPropertyValue("--snow-colour").trim() || "#ffffff";
        resize();
      },
    };
  })();

  // ---------------------------------------------------------------- elf

  const bubble = $("#bubble");
  const elfBtn = $("#elf");

  function say(text) {
    bubble.textContent = text;
  }

  function giggle() {
    elfBtn.classList.remove("giggle");
    void elfBtn.offsetWidth;
    elfBtn.classList.add("giggle");
  }

  elfBtn.addEventListener("click", () => {
    if (state.calm) {
      say("Zzzz… 😴 (the elf is fast asleep)");
      return;
    }
    say(pick(POKE_LINES));
    giggle();
    sound.random();
  });

  // ---------------------------------------------------------------- terminal

  const term = $("#term");
  const termLines = [];

  function termPush(text) {
    termLines.push(text);
    while (termLines.length > 6) termLines.shift();
    term.textContent = termLines.join("\n");
  }

  async function typeLine(text) {
    termLines.push("");
    for (let i = 1; i <= text.length; i++) {
      termLines[termLines.length - 1] = "> " + text.slice(0, i);
      while (termLines.length > 6) termLines.shift();
      term.textContent = termLines.join("\n") + "█";
      await wait(reducedMotion ? 0 : 22);
    }
    term.textContent = termLines.join("\n");
  }

  async function terminalLoop() {
    for (;;) {
      if (state.calm) {
        await wait(4000);
        continue;
      }
      await typeLine(pick(TERMINAL_LINES));
      await wait(rand(1800, 3200));
    }
  }

  // ---------------------------------------------------------------- idle mischief

  async function idleLoop() {
    for (;;) {
      await wait(rand(16000, 30000));
      if (state.calm || state.openPanel || document.hidden) continue;
      say(pick(ELF_LINES));
      giggle();
      sound.random();
    }
  }

  // ---------------------------------------------------------------- clock & countdown

  function daysToChristmas(now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let xmas = new Date(now.getFullYear(), 11, 25);
    if (today > xmas) xmas = new Date(now.getFullYear() + 1, 11, 25);
    return Math.round((xmas - today) / 86400000);
  }

  function christmasText() {
    const days = daysToChristmas();
    if (days === 0) return "IT'S CHRISTMAS DAY! 🎄🎁";
    if (days === 1) return "1 sleep until Christmas!";
    return `${days} sleeps until Christmas`;
  }

  function tickClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    $("#clock").textContent = `${hh}:${mm} North Pole Time`;
    $("#countdown").textContent = christmasText();
  }

  // ---------------------------------------------------------------- daily prank

  function todayIndex(length) {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return day % length;
  }

  function todaysPrank() {
    return DAILY_PRANKS[todayIndex(DAILY_PRANKS.length)];
  }

  function applyDailyPrank() {
    DAILY_PRANKS.forEach((p) => document.body.classList.remove(`prank-${p.effect}`));
    const prank = todaysPrank();
    state.snowBig = !state.calm && prank.effect === "big-snow";
    if (!state.calm) document.body.classList.add(`prank-${prank.effect}`);
    snow.refresh();
  }

  function fillPrankPanel() {
    const prank = todaysPrank();
    const date = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    $("#prank-date").textContent = date;
    $("#prank-name").textContent = prank.name;
    $("#prank-desc").textContent = state.calm
      ? `${prank.desc} (Santa switched it off for now.)`
      : prank.desc;
    $("#prank-idea").textContent = PRANK_IDEAS[todayIndex(PRANK_IDEAS.length)];
    $("#prank-xmas").textContent = `🎄 ${christmasText()}. A new prank arrives every day.`;
  }

  // ---------------------------------------------------------------- panels

  const scrim = $("#scrim");

  function openPanel(name) {
    closePanel();
    const panel = $(`#panel-${name}`);
    if (!panel) return;
    state.openPanel = panel;
    scrim.hidden = false;
    panel.hidden = false;
    $("#runaway").hidden = true;
    const setup = PANEL_SETUP[name];
    state.panelCleanup = setup ? setup(panel) : null;
    panel.querySelector(".close").focus({ preventScroll: true });
  }

  function closePanel() {
    if (!state.openPanel) return;
    if (state.panelCleanup) state.panelCleanup();
    state.panelCleanup = null;
    state.openPanel.hidden = true;
    state.openPanel = null;
    scrim.hidden = true;
    showRunaway();
  }

  scrim.addEventListener("click", closePanel);
  $$(".panel .close").forEach((btn) => btn.addEventListener("click", closePanel));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });
  $$("[data-open]").forEach((tile) => tile.addEventListener("click", () => {
    sound.play("beep");
    openPanel(tile.dataset.open);
  }));

  // A cancel token lets a running animation stop when its panel closes.
  function makeRun() {
    const run = { cancelled: false };
    return [run, () => { run.cancelled = true; }];
  }

  async function playSteps(run, steps, bar, log, onStep) {
    for (const [percent, message, delay = 900] of steps) {
      if (run.cancelled) return false;
      bar.style.width = `${percent}%`;
      if (message) log.textContent += (log.textContent ? "\n" : "") + "> " + message;
      log.scrollTop = log.scrollHeight;
      if (onStep) onStep(percent, message);
      sound.play("beep");
      await wait(reducedMotion ? 150 : delay);
    }
    return !run.cancelled;
  }

  // ---------------------------------------------------------------- scanner

  function setupScanner() {
    const [run, cancel] = makeRun();
    const form = $("#scan-form");
    const input = $("#scan-name");
    const bar = $("#scan-bar");
    const log = $("#scan-log");
    const result = $("#scan-result");
    let busy = false;

    bar.style.width = "0%";
    log.textContent = "";
    result.textContent = "";

    async function scan(e) {
      e.preventDefault();
      if (busy) return;
      busy = true;
      input.blur();
      const name = input.value.trim() || "You";
      bar.style.width = "0%";
      log.textContent = "";
      result.textContent = "";

      const checks = [...SCAN_STEPS].sort(() => Math.random() - 0.5).slice(0, 5);
      const steps = checks.map((msg, i) => [Math.round(((i + 1) / checks.length) * 100), msg, 750]);
      const finished = await playSteps(run, steps, bar, log);
      busy = false;
      if (!finished) return;

      const score = rand(0, 100);
      const verdict =
        score <= 20 ? "SUPER NICE ✨ (suspiciously nice)" :
        score <= 45 ? "NICE-ISH (with sprinkles)" :
        score <= 70 ? "CHEEKY PENGUIN 🐧" :
        score <= 90 ? "NAUGHTY… BUT FUNNY 😜" :
        "MAXIMUM MISCHIEF 🔥 (elf-level naughty)";
      const offences = [...OFFENCES].sort(() => Math.random() - 0.5).slice(0, 3);

      const box = document.createElement("div");
      box.className = "verdict";
      const title = document.createElement("strong");
      title.textContent = `${name}: ${verdict}`;
      const num = document.createElement("span");
      num.className = "big-num";
      num.textContent = `${score}% naughty`;
      const list = document.createElement("ul");
      offences.forEach((o) => {
        const li = document.createElement("li");
        li.textContent = o;
        list.appendChild(li);
      });
      const punish = document.createElement("p");
      punish.textContent = `Punishment: ${pick(PUNISHMENTS)}`;
      const gifts = document.createElement("p");
      gifts.textContent = "Present status: STILL GETTING PRESENTS ✅";
      box.append(num, title, list, punish, gifts);
      result.appendChild(box);
      sound.play(score > 70 ? "raspberry" : "tada");
      say(score > 70 ? `Ooh, ${name} is a proper rascal! 😈` : `${name} is nice?! Boring! Hehe. 😇`);
    }

    form.addEventListener("submit", scan);
    return () => {
      cancel();
      form.removeEventListener("submit", scan);
    };
  }

  // ---------------------------------------------------------------- biscuit ransom

  function setupRansom() {
    const thing = pick(HIDDEN_THINGS);
    const threat = pick(THREATS);
    let biscuits = rand(3, 5);
    let seconds = 60;
    const text = $("#ransom-text");
    const timer = $("#ransom-timer");
    const reply = $("#ransom-reply");

    function writeNote() {
      text.textContent = `Dear human. I have hidden ${thing}. Leave ${biscuits} biscuits by the tree or I will ${threat}. Yours naughtily, The Elf 🧝`;
    }
    writeNote();
    timer.textContent = String(seconds);
    reply.textContent = "";

    const interval = setInterval(() => {
      seconds -= 1;
      if (seconds <= 0) {
        seconds = 60;
        reply.textContent = "⏰ Time's up! …but the elf fell asleep. The timer started again.";
        sound.play("slide");
      }
      timer.textContent = String(seconds);
    }, 1000);

    function pay(e) {
      const biscuit = e.currentTarget.dataset.biscuit;
      if (biscuit === "carrot") {
        reply.textContent = "A CARROT?! That's reindeer food! 🥕 Rudolph says thank you though. 🦌";
        sound.play("raspberry");
        return;
      }
      reply.textContent = `Mmm, ${biscuit}! Ransom accepted. 😋 ${thing[0].toUpperCase()}${thing.slice(1)} is… in the freezer. Probably. 🥶`;
      say("Nom nom nom. You may live. For now. 🍪");
      sound.play("chomp");
    }

    function negotiate() {
      biscuits += rand(1, 4);
      writeNote();
      reply.textContent = `Negotiation failed. The elf now wants ${biscuits} biscuits. Elves are terrible at maths. 🤷`;
      sound.play("boing");
    }

    const payButtons = $$("[data-biscuit]");
    payButtons.forEach((b) => b.addEventListener("click", pay));
    $("#negotiate").addEventListener("click", negotiate);

    return () => {
      clearInterval(interval);
      payButtons.forEach((b) => b.removeEventListener("click", pay));
      $("#negotiate").removeEventListener("click", negotiate);
    };
  }

  // ---------------------------------------------------------------- homework installer

  const HOMEWORK_STEPS = [
    [5, "Connecting to the Homework Cloud ☁️"],
    [16, "Downloading Maths_Fractions_SUPER_HARD.pdf"],
    [29, "Downloading Spelling_List_9000_Words.docx"],
    [44, "Downloading Times_Tables_Up_To_1000.zip"],
    [58, "Installing Extra_Reading_(the_whole_dictionary)"],
    [72, "Setting every due date to YESTERDAY"],
    [86, "Writing 'show your working' on every page"],
    [99, "Almost done…", 1400],
    [99, "Still 99%…", 1400],
    [99, "Still 99%… the elf is chewing the cable", 1600],
    [64, "Hmm. Going backwards."],
    [31, "Definitely going backwards."],
    [0, "ERROR: the elf used ALL the homework as wrapping paper 🎁", 600],
  ];

  function setupHomework() {
    let [run, cancel] = makeRun();
    const bar = $("#hw-bar");
    const percent = $("#hw-percent");
    const file = $("#hw-file");
    const log = $("#hw-log");
    const start = $("#hw-start");
    const cancelBtn = $("#hw-cancel");
    const cancelWords = ["Cancel", "Are you sure?", "Really really?", "Pinky promise?"];
    let cancelClicks = 0;

    function reset() {
      bar.style.width = "0%";
      percent.textContent = "0%";
      file.textContent = "";
      log.textContent = "";
      start.disabled = false;
      start.textContent = "Start install";
      cancelBtn.disabled = true;
      cancelBtn.textContent = cancelWords[0];
      cancelClicks = 0;
    }
    reset();

    async function begin() {
      [run, cancel] = makeRun();
      reset();
      start.disabled = true;
      cancelBtn.disabled = false;
      say("Installing LOADS of homework. You're welcome! 📚😈");
      const done = await playSteps(run, HOMEWORK_STEPS, bar, log, (p, msg) => {
        percent.textContent = `${p}%`;
        file.textContent = msg;
      });
      cancelBtn.disabled = true;
      if (!done) return;
      log.textContent += "\n\n0 worksheets installed. Oh no. Anyway… 🎉";
      log.scrollTop = log.scrollHeight;
      start.disabled = false;
      start.textContent = "Try again";
      sound.play("sadTrombone");
      say("Oops, I wrapped all the homework. Silly me. 🎁");
    }

    function onCancel() {
      cancelClicks += 1;
      if (cancelClicks < cancelWords.length) {
        cancelBtn.textContent = cancelWords[cancelClicks];
        sound.play("boing");
        return;
      }
      cancel();
      log.textContent += "\n> Install cancelled. The elf is sulking. 😤";
      log.scrollTop = log.scrollHeight;
      cancelBtn.disabled = true;
      start.disabled = false;
      start.textContent = "Start again";
      sound.play("slide");
    }

    start.addEventListener("click", begin);
    cancelBtn.addEventListener("click", onCancel);
    return () => {
      cancel();
      start.removeEventListener("click", begin);
      cancelBtn.removeEventListener("click", onCancel);
    };
  }

  // ---------------------------------------------------------------- santa override

  const SANTA_CODE = "1225";

  function setupSanta() {
    const display = $("#code-display");
    const reply = $("#santa-reply");
    let code = "";
    let wrongTries = 0;
    let closeTimer = null;

    function show() {
      display.textContent = (code + "____").slice(0, 4).split("").join(" ");
    }
    show();
    reply.textContent = state.calm ? "The elf is already asleep. 😴" : "";

    function press(e) {
      const key = e.currentTarget.dataset.key;
      display.classList.remove("wrong");
      if (key === "clear") {
        code = code.slice(0, -1);
      } else if (key === "enter") {
        check();
        return;
      } else if (code.length < 4) {
        code += key;
      }
      sound.play("beep");
      show();
    }

    function check() {
      if (code === SANTA_CODE) {
        reply.textContent = "✅ SANTA OVERRIDE ACCEPTED. The elf has been sent to bed. 🎅";
        sound.play("jingle");
        setCalm(true);
        closeTimer = setTimeout(closePanel, 1600);
        return;
      }
      wrongTries += 1;
      code = "";
      show();
      void display.offsetWidth;
      display.classList.add("wrong");
      sound.play("error");
      const hint = wrongTries >= 2 ? " Hint: what's the date on Christmas Day? Month first, then the day. 🎄" : "";
      reply.textContent = `❌ Wrong code! The elf is laughing at you. Hehehe.${hint}`;
    }

    const keys = $$(".keypad button");
    keys.forEach((k) => k.addEventListener("click", press));
    return () => {
      clearTimeout(closeTimer);
      keys.forEach((k) => k.removeEventListener("click", press));
    };
  }

  // ---------------------------------------------------------------- uninstall

  const UNINSTALL_STEPS = [
    [8, "Looking for the elf…"],
    [22, "Elf found behind the sofa"],
    [35, "Elf ran into the kitchen"],
    [51, "Elf is eating a biscuit. Waiting politely…", 1300],
    [70, "Removing elf hat…"],
    [84, "Elf put the hat back on"],
    [97, "Removing elf…", 1300],
    [97, "ERROR 1225: elf is too cute to delete 🥺"],
  ];

  function setupUninstall() {
    const [run, cancel] = makeRun();
    const bar = $("#un-bar");
    const log = $("#un-log");
    const done = $("#un-done");
    bar.style.width = "0%";
    log.textContent = "";
    done.hidden = true;
    playSteps(run, UNINSTALL_STEPS, bar, log).then((finished) => {
      if (!finished) return;
      done.hidden = false;
      sound.play("sadTrombone");
    });
    return cancel;
  }

  // ---------------------------------------------------------------- floating elf

  // The elf floats over other apps as a picture-in-picture video. The 30 and 60 minute
  // videos end on the elf holding a "that's an hour" sign, so the nudge needs no timers
  // (iPadOS pauses the page's JavaScript once it's in the background).
  const floatVideo = $("#float-video");
  const floatGo = $("#float-go");
  const floatStatus = $("#float-status");
  let floatChoice = "elf-buddy";

  function isFloating() {
    return document.pictureInPictureElement === floatVideo ||
      floatVideo.webkitPresentationMode === "picture-in-picture";
  }

  function canFloat() {
    if (document.pictureInPictureEnabled && !floatVideo.disablePictureInPicture) return true;
    return typeof floatVideo.webkitSupportsPresentationMode === "function" &&
      floatVideo.webkitSupportsPresentationMode("picture-in-picture");
  }

  function startFloating() {
    if (floatVideo.requestPictureInPicture && document.pictureInPictureEnabled) {
      return floatVideo.requestPictureInPicture();
    }
    floatVideo.webkitSetPresentationMode("picture-in-picture");
    return Promise.resolve();
  }

  function stopFloating() {
    if (document.pictureInPictureElement === floatVideo) return document.exitPictureInPicture();
    floatVideo.webkitSetPresentationMode("inline");
    return Promise.resolve();
  }

  function showFloatState() {
    const playing = !floatVideo.paused && !floatVideo.ended;
    $$(".float-choice").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.dataset.elfVideo === floatChoice));
      c.disabled = isFloating();
    });
    floatGo.disabled = false;
    if (isFloating()) {
      floatGo.textContent = "🏠 Bring the elf back";
    } else if (playing && canFloat()) {
      floatGo.textContent = "🫧 Make the elf float!";
    } else {
      floatGo.textContent = "▶️ Wake up the elf";
    }
  }

  function loadChoice() {
    const src = `pip/${floatChoice}.mp4`;
    if (!floatVideo.src.endsWith(src)) {
      floatVideo.src = src;
      floatVideo.loop = floatChoice === "elf-buddy";
    }
  }

  function wakeElf() {
    loadChoice();
    floatStatus.textContent = "Waking up the elf…";
    return floatVideo.play().catch(() => {
      floatStatus.textContent = "The elf couldn't wake up. The floating elf needs Wi-Fi. 📶";
    });
  }

  floatGo.addEventListener("click", () => {
    if (isFloating()) {
      stopFloating().catch(() => {});
      return;
    }
    if (floatVideo.paused || floatVideo.ended) {
      wakeElf();
      return;
    }
    if (!canFloat()) {
      floatVideo.controls = true;
      floatStatus.textContent = "This iPad won't let the elf float from here. Try opening Naughty Elf OS in Safari instead.";
      return;
    }
    startFloating().catch(() => {
      floatVideo.controls = true;
      floatStatus.textContent = "The elf got stuck. Try the picture-in-picture button on the video instead.";
    });
  });

  $$(".float-choice").forEach((choice) => choice.addEventListener("click", () => {
    floatChoice = choice.dataset.elfVideo;
    const wasPlaying = !floatVideo.paused;
    loadChoice();
    if (wasPlaying) wakeElf();
    sound.play("beep");
    showFloatState();
  }));

  floatVideo.addEventListener("playing", () => {
    floatStatus.textContent = canFloat()
      ? "The elf is awake! Tap \"Make the elf float\" to let it out."
      : "The elf is awake!";
    showFloatState();
  });
  floatVideo.addEventListener("pause", showFloatState);
  floatVideo.addEventListener("error", () => {
    floatStatus.textContent = "The floating elf needs Wi-Fi. 📶";
    showFloatState();
  });

  // Safari fires both the standard and the webkit event, so only react to real changes.
  let wasFloating = false;
  function onFloatChange() {
    if (isFloating() === wasFloating) return;
    wasFloating = isFloating();
    if (wasFloating) {
      floatStatus.textContent = "The elf is floating! Swipe up to go home and open another app. 🫧";
      say("Wheee! I'm free! 🫧");
      sound.play("giggle");
    } else {
      floatStatus.textContent = "The elf is back in the app.";
      floatVideo.pause();
    }
    showFloatState();
  }
  floatVideo.addEventListener("enterpictureinpicture", onFloatChange);
  floatVideo.addEventListener("leavepictureinpicture", onFloatChange);
  floatVideo.addEventListener("webkitpresentationmodechanged", onFloatChange);

  function setupFloat() {
    if (!floatStatus.textContent) {
      floatStatus.textContent = "Pick how long the elf stays, then wake it up.";
    }
    showFloatState();
    return () => {
      if (!isFloating()) floatVideo.pause();
    };
  }

  // ---------------------------------------------------------------- help

  function setupHelp() {
    const btn = $("#calm-now");
    btn.textContent = state.calm ? "🧝 Let the elf back in" : "😴 Send the elf to bed";
    function onClick() {
      setCalm(!state.calm);
      closePanel();
    }
    btn.addEventListener("click", onClick);
    return () => btn.removeEventListener("click", onClick);
  }

  const PANEL_SETUP = {
    scanner: setupScanner,
    ransom: setupRansom,
    prank: () => { fillPrankPanel(); return null; },
    homework: setupHomework,
    santa: setupSanta,
    float: setupFloat,
    uninstall: setupUninstall,
    help: setupHelp,
  };

  // ---------------------------------------------------------------- runaway uninstall button

  const runaway = $("#runaway");
  const MAX_DODGES = 7;
  let dodges = 0;
  let swallowClick = false;

  function showRunaway() {
    runaway.hidden = state.calm || $("#desk").hidden || Boolean(state.openPanel);
  }

  function resetRunaway() {
    dodges = 0;
    runaway.classList.remove("moved", "tired");
    runaway.style.left = "";
    runaway.style.top = "";
    runaway.textContent = "🗑️ Uninstall Elf";
  }

  function dodge() {
    dodges += 1;
    const rect = runaway.getBoundingClientRect();
    const margin = 16;
    const top = 90;
    const x = rand(margin, Math.max(margin, innerWidth - rect.width - margin));
    const y = rand(top, Math.max(top, innerHeight - rect.height - margin - 20));
    runaway.classList.add("moved");
    runaway.style.left = `${x}px`;
    runaway.style.top = `${y}px`;
    sound.play(pick(["boing", "slide", "giggle"]));
    if (dodges >= MAX_DODGES) {
      runaway.classList.add("tired");
      runaway.textContent = "😴 Uninstall Elf (I'm tired)";
      say("Phew… OK, OK, I'm too tired to run. Go on then. 😮‍💨");
    } else {
      say(pick(DODGE_LINES));
    }
  }

  runaway.addEventListener("pointerdown", (e) => {
    swallowClick = false;
    if (dodges >= MAX_DODGES) return;
    e.preventDefault();
    swallowClick = true;
    dodge();
  });
  runaway.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && dodges < MAX_DODGES) dodge();
  });
  runaway.addEventListener("click", () => {
    if (swallowClick) {
      swallowClick = false;
      return;
    }
    if (dodges < MAX_DODGES) {
      dodge();
      return;
    }
    resetRunaway();
    openPanel("uninstall");
  });

  // ---------------------------------------------------------------- calm mode & mute

  function setCalm(on) {
    state.calm = on;
    store.set("elf-calm", on ? "1" : "0");
    document.body.classList.toggle("calm", on);
    $("#calm-banner").hidden = !on;
    applyDailyPrank();
    resetRunaway();
    showRunaway();
    if (on) {
      termPush("> SANTA OVERRIDE: elf mode switched off. zzz…");
      say("Zzzz… 😴 (the elf is fast asleep)");
    } else {
      termPush("> Elf mode: ON. Uh oh.");
      say("I'M BAAAACK! Did you miss me? 😈");
      giggle();
      sound.play("giggle");
    }
  }

  $("#wake-elf").addEventListener("click", () => setCalm(false));

  const muteBtn = $("#mute-btn");
  function showMute() {
    muteBtn.textContent = sound.muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", String(sound.muted));
    muteBtn.setAttribute("aria-label", sound.muted ? "Turn sounds on" : "Mute sounds");
  }
  muteBtn.addEventListener("click", () => {
    const muted = sound.toggle();
    showMute();
    if (!muted) sound.play("beep");
    toast(muted ? "Sounds off 🔇" : "Sounds on 🔊");
  });
  $("#help-btn").addEventListener("click", () => openPanel("help"));

  let toastTimer = null;
  function toast(text) {
    const el = $("#toast");
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 1800);
  }

  // iOS only lets audio start after the first touch.
  document.addEventListener("pointerdown", () => sound.unlock(), { passive: true });

  // ---------------------------------------------------------------- boot

  async function boot() {
    const out = $("#boot-text");
    const go = $("#boot-go");
    let skip = false;
    const skipper = () => { skip = true; };
    $("#boot").addEventListener("pointerdown", skipper);

    for (const line of BOOT_LINES) {
      const span = document.createElement("span");
      if (line.cls) span.className = line.cls;
      out.appendChild(span);
      span.classList.add("cursor");
      // Array.from keeps emoji whole while typing.
      const chars = Array.from(line.text);
      for (let i = 1; i <= chars.length; i++) {
        span.textContent = chars.slice(0, i).join("");
        if (!skip && !reducedMotion) {
          if (i % 3 === 0) sound.play("beep");
          await wait(24);
        }
      }
      span.textContent = line.text;
      span.classList.remove("cursor");
      out.appendChild(document.createTextNode("\n"));
      if (!skip && !reducedMotion) await wait(260);
    }
    $("#boot").removeEventListener("pointerdown", skipper);
    go.hidden = false;
    go.focus({ preventScroll: true });
    await new Promise((resolve) => go.addEventListener("click", resolve, { once: true }));
    sound.unlock();
    $("#boot").hidden = true;
    enterDesk();
    sound.play("jingle");
  }

  function enterDesk() {
    $("#desk").hidden = false;
    showRunaway();
    say(state.calm ? "Zzzz… 😴 (the elf is fast asleep)" : pick(ELF_LINES.slice(0, 3)));
    terminalLoop();
    idleLoop();
  }

  // ---------------------------------------------------------------- start

  document.body.classList.toggle("calm", state.calm);
  $("#calm-banner").hidden = !state.calm;
  showMute();
  tickClock();
  setInterval(tickClock, 15000);
  snow.start();
  applyDailyPrank();

  if (state.calm) {
    $("#boot").hidden = true;
    enterDesk();
  } else {
    boot();
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    // When an update takes over, reload once so the new version appears straight away.
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded || isFloating()) return;
      reloaded = true;
      location.reload();
    });
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
