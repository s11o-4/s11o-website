/* s11o.me — dice interactions
   Entrance modal: the 3D die rolls once quickly, lands on a number, sends the
   visitor to the matching section and the modal fades away.
   Section V: the die spins forever; clicking it makes it spin faster, stops it
   on a face and redirects to a random section of the page. */
(() => {
  "use strict";

  const dice = document.getElementById("dice3d");
  const modal = document.getElementById("diceModal");
  if (!dice || !modal) return;

  /* each die face points at one of the six sections:
       1 → hero/dice, 2 → about, 3 → cv, 4 → projects, 5 → roll the dice, 6 → contact */
  const SECTION_BY_FACE = {
    1: "dice",
    2: "about",
    3: "cv",
    4: "projects",
    5: "roll",
    6: "contact",
  };

  // rotations that show each face (same mapping as the roll-dice project)
  const FINAL_TRANSFORM = {
    1: "rotateX(0deg) rotateY(0deg)",
    2: "rotateX(-90deg) rotateY(0deg)",
    3: "rotateX(0deg) rotateY(90deg)",
    4: "rotateX(0deg) rotateY(-90deg)",
    5: "rotateX(90deg) rotateY(0deg)",
    6: "rotateX(180deg) rotateY(0deg)",
  };

  const REDUCED_MOTION = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const ROLL_MS = 1800; // entrance tumble duration (matches the rolling keyframes)
  const SETTLE_MS = 1050; // 1s transform transition + a beat
  const OUTRO_MS = 700; // modal fade before removal

  // face 1's final rotation is the die's resting pose, so the entrance
  // tumble would end without any visible settle — skip it
  let face = 1 + Math.floor(Math.random() * 6);
  if (face === 1) face = 2 + Math.floor(Math.random() * 5);
  let finished = false;

  function scrollToId(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({
        behavior: REDUCED_MOTION ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function redirect() {
    scrollToId(SECTION_BY_FACE[face]);
  }

  function settleDie() {
    dice.style.animation = "none";
    dice.style.transform = FINAL_TRANSFORM[face];
  }

  function finish() {
    if (finished) return;
    finished = true;
    redirect();
    modal.classList.add("done");
    window.setTimeout(() => modal.remove(), OUTRO_MS);
  }

  // clicking the backdrop or pressing Escape skips to the outro
  function skipToEnd() {
    if (finished) return;
    settleDie();
    window.setTimeout(finish, 550);
  }
  modal.addEventListener("click", skipToEnd);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") skipToEnd();
  });

  if (REDUCED_MOTION) {
    settleDie();
    window.setTimeout(finish, 650);
  } else {
    // let the modal fade in for a beat, then roll
    window.setTimeout(() => {
      dice.style.animation = `rolling ${ROLL_MS}ms`;
    }, 250);
    window.setTimeout(settleDie, 250 + ROLL_MS + 50);
    window.setTimeout(finish, 250 + ROLL_MS + 50 + SETTLE_MS);
  }

  /* ── roll-the-dice section: endless spin, click to take a chance ── */

  const sectionDice = document.getElementById("dice3dRoll");

  if (sectionDice) {
    let sectionLocked = false;

    function resumeSpin() {
      sectionLocked = false;
      if (!REDUCED_MOTION) {
        sectionDice.style.animation = "spin-die 4s linear infinite";
      }
    }

    // clicking makes the die spin faster, then it stops on a face and
    // sends the visitor to a random section (never its own, so the page
    // always visibly moves from the top to the bottom)
    function takeChance() {
      if (sectionLocked) return;
      sectionLocked = true;

      if (!REDUCED_MOTION) {
        sectionDice.style.animation = "spin-die 0.35s linear infinite";
      }

      window.setTimeout(
        () => {
          let rolledFace = 1 + Math.floor(Math.random() * 6);
          if (rolledFace === 5) rolledFace = 1 + Math.floor(Math.random() * 6);
          if (rolledFace === 5) rolledFace = 4;

          sectionDice.style.animation = "none";
          sectionDice.style.transform = FINAL_TRANSFORM[rolledFace];

          window.setTimeout(
            () => {
              scrollToId(SECTION_BY_FACE[rolledFace]);
              window.setTimeout(resumeSpin, 1100);
            },
            REDUCED_MOTION ? 0 : 1050,
          );
        },
        REDUCED_MOTION ? 0 : 900,
      );
    }

    sectionDice.addEventListener("click", takeChance);
  }

  /* ── email, decoded at runtime to dodge plain-text scrapers ── */

  const EMAIL_USER = [114, 98, 110, 115, 105, 108, 111]; // rbnsilo
  const EMAIL_HOST = [103, 109, 97, 105, 108, 46, 99, 111, 109]; // gmail.com
  const EMAIL =
    EMAIL_USER.map((c) => String.fromCharCode(c)).join("") +
    "@" +
    EMAIL_HOST.map((c) => String.fromCharCode(c)).join("");

  document.querySelectorAll("[data-email]").forEach((el) => {
    el.setAttribute("href", `mailto:${EMAIL}`);
    if (el.hasAttribute("data-email-text")) el.textContent = EMAIL;
  });

  /* ── haunted facts: one random fact appears at a time ───── */

  const factList = document.getElementById("aboutFacts");
  if (factList) {
    const facts = [...factList.querySelectorAll("li")];
    if (facts.length) {
      let factIndex = Math.floor(Math.random() * facts.length);
      facts[factIndex].classList.add("active");

      function hauntNextFact() {
        facts[factIndex].classList.remove("active");
        let next;
        do {
          next = Math.floor(Math.random() * facts.length);
        } while (next === factIndex && facts.length > 1);
        factIndex = next;
        facts[factIndex].classList.add("active");
        window.setTimeout(hauntNextFact, 2400 + Math.random() * 2600);
      }

      window.setTimeout(hauntNextFact, 2400 + Math.random() * 2600);
    }
  }

  const heroWord = document.getElementById("heroWord");
  if (heroWord) {
    const HERO_WORDS = [
      "s11o.me",
      "A haunted die rolls to welcome you",
      "Give me money",
      "just scroll, that's all you know and have to do.",
      "Ta-chán",
      "Black and Blue",
      "Life?",
      "Memento Mori",
      "Conversion, software version 7.0",
      "What am I saying?!?!",
      "Computers!",
      "This site is bleeding",
      "Why you keep reading this?",
      "You've still got hell",
      "Dichotomic",
      "You are lost",
      "When We All Fall Asleep, Where Do We Go?",
    ];
    const heroTitle = heroWord.closest(".hero-title");
    const hero = heroWord.closest(".hero");
    let heroIndex = 0;
    let swapping = false;

    const heroDelay = (ms) =>
      new Promise((resolve) => window.setTimeout(resolve, ms));

    /* each swap is a little horror movie:
       the title slowly starts bleeding, everything shuts down into
       darkness, and the next phrase rises from the black */
    async function hauntNextWord() {
      if (swapping) return;
      swapping = true;

      let next;
      do {
        next = Math.floor(Math.random() * HERO_WORDS.length);
      } while (next === heroIndex && HERO_WORDS.length > 1);
      heroIndex = next;
      const word = HERO_WORDS[heroIndex];

      // 1. slow bleed: the word drowns in red while blood drips pour down
      hero.classList.add("hero-bleed");
      await heroDelay(2100);

      // 2. shutdown: the hero goes completely dark
      hero.classList.add("hero-dark");
      await heroDelay(560);

      // 3. swap the word in the dark
      heroTitle.classList.remove("hero-title--sm", "hero-title--md");
      if (word.length > 14) heroTitle.classList.add("hero-title--sm");
      else if (word.length > 9) heroTitle.classList.add("hero-title--md");
      heroWord.classList.remove("hero-word-swap");
      heroWord.textContent = word;
      hero.classList.remove("hero-bleed");
      await heroDelay(380);

      // 4. restart: the dark lifts and the new phrase glitches in
      hero.classList.remove("hero-dark");
      void heroWord.offsetWidth; // restart the glitch animation
      heroWord.classList.add("hero-word-swap");

      swapping = false;
      window.setTimeout(hauntNextWord, 3400 + Math.random() * 2800);
    }

    if (!REDUCED_MOTION) {
      window.setTimeout(hauntNextWord, 3000 + Math.random() * 2200);
    }
  }

  /* ── cursor cat: a pixel ghost-cat that trails the visitor ─ */

  const cat = document.getElementById("cursorCat");
  if (cat && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const CAT_W = 56; // keep in sync with .cursor-cat
    const CAT_H = 42;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let catX = targetX;
    let catY = targetY;
    let lastX = targetX;
    let catVisible = false;

    window.addEventListener(
      "mousemove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;

        if (!catVisible) {
          catVisible = true;
          cat.classList.add("is-active");
        }

        // the cat turns to face whichever way it is going
        if (event.clientX < lastX) cat.classList.add("cat-flip");
        else if (event.clientX > lastX) cat.classList.remove("cat-flip");
        lastX = event.clientX;
      },
      { passive: true },
    );

    function catFollow() {
      catX += (targetX - catX) * 0.14;
      catY += (targetY - catY) * 0.14;
      cat.style.transform = `translate3d(${catX - CAT_W / 2}px, ${catY - CAT_H / 2}px, 0)`;
      requestAnimationFrame(catFollow);
    }
    requestAnimationFrame(catFollow);
  }

  /* ── background eyes: ghost eyes that haunt the void ──────── */

  const eyesLayer = document.getElementById("eyesLayer");
  if (eyesLayer) {
    const AREA = window.innerWidth * window.innerHeight;
    const EYE_COUNT = REDUCED_MOTION
      ? Math.min(3, Math.max(2, Math.floor(AREA / 220000)))
      : Math.min(9, Math.max(4, Math.floor(AREA / 150000)));
    const eyeSvg = `
      <svg viewBox="0 0 20 12" aria-hidden="true">
        <path d="M1.5 6 Q10 -3.5 18.5 6 Q10 15.5 1.5 6 Z" fill="#0c0205" stroke="rgba(251,12,44,.6)" stroke-width="1"/>
        <g class="eye-iris">
          <circle cx="10" cy="6" r="2.9" fill="#fb0c2c"/>
          <circle cx="10" cy="6" r="1.4" fill="#050102"/>
        </g>
      </svg>`;
    const eyes = [];
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // banishes an eye instantly, whatever the cause (hover, click, or death)
    function banish(sprite) {
      if (!sprite || sprite.dead) return;
      sprite.dead = true;
      window.clearTimeout(sprite.blinkTimer);
      window.clearTimeout(sprite.killTimer);
      sprite.el.remove();
      const idx = sprite.list.indexOf(sprite);
      if (idx !== -1) sprite.list.splice(idx, 1);
    }

    // the page content floats above the eyes layer, so real pointer events
    // never reach the sprites — hit-test them manually instead
    function spriteAtPoint(x, y) {
      for (const sprite of eyes) {
        const rect = sprite.el.getBoundingClientRect();
        if (
          x >= rect.left &&
          x <= rect.right &&
          y >= rect.top &&
          y <= rect.bottom
        ) {
          return sprite;
        }
      }
      return null;
    }

    // keep each eye fully on screen (with a small margin) so it never
    // gets sliced by the viewport edges
    function positionSprite(el, size, heightRatio) {
      const marginW = ((size + 8) / window.innerWidth) * 100;
      const marginH = ((size * heightRatio + 8) / window.innerHeight) * 100;
      el.style.left = `${marginW + Math.random() * Math.max(0, 100 - 2 * marginW)}%`;
      el.style.top = `${marginH + Math.random() * Math.max(0, 100 - 2 * marginH)}%`;
    }

    function scheduleBlink(eye) {
      if (REDUCED_MOTION) return;
      eye.blinkTimer = window.setTimeout(
        () => {
          eye.el.classList.add("blink");
          window.setTimeout(() => eye.el.classList.remove("blink"), 220);
          scheduleBlink(eye);
        },
        1800 + Math.random() * 3200,
      );
    }

    // every eye eventually fades forever… and another one opens
    function scheduleDeath(sprite) {
      if (REDUCED_MOTION) return;
      sprite.killTimer = window.setTimeout(
        () => {
          if (sprite.dead) return;
          sprite.dead = true;
          window.clearTimeout(sprite.blinkTimer);
          sprite.el.classList.remove("in");
          window.setTimeout(() => {
            sprite.el.remove();
            const idx = sprite.list.indexOf(sprite);
            if (idx !== -1) sprite.list.splice(idx, 1);
          }, 900);
        },
        6000 + Math.random() * 7000,
      );
    }

    function spawnEye() {
      const el = document.createElement("div");
      el.className = "bg-eye";
      el.innerHTML = eyeSvg;
      const size = 40 + Math.random() * 40;
      el.style.setProperty("--eye-size", `${size.toFixed(1)}px`);
      positionSprite(el, size, 0.6);
      el.style.setProperty(
        "--eye-opacity",
        (0.35 + Math.random() * 0.4).toFixed(2),
      );
      eyesLayer.appendChild(el);

      const eye = {
        el,
        size,
        list: eyes,
        blinkTimer: 0,
        killTimer: 0,
        dead: false,
      };
      eyes.push(eye);

      // fade the eye into existence
      requestAnimationFrame(() =>
        requestAnimationFrame(() => el.classList.add("in")),
      );

      // direct listeners as a safety net; the pointer tracking below is what
      // actually catches the visitor's hover/clicks
      el.addEventListener("mouseenter", () => banish(eye));
      el.addEventListener("click", () => banish(eye));

      scheduleBlink(eye);
      scheduleDeath(eye);
      return eye;
    }

    // keep the void populated: eyes wink in and out forever
    if (!REDUCED_MOTION) {
      (function populate() {
        if (eyes.length < EYE_COUNT) spawnEye();
        window.setTimeout(populate, 500 + Math.random() * 1100);
      })();
    } else {
      for (let i = 0; i < EYE_COUNT; i += 1) spawnEye();
    }

    // any eye the cursor passes over (or the visitor taps) vanishes instantly
    window.addEventListener(
      "mousemove",
      (event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        banish(spriteAtPoint(pointer.x, pointer.y));
      },
      { passive: true },
    );
    document.addEventListener(
      "click",
      (event) => {
        banish(spriteAtPoint(event.clientX, event.clientY));
      },
      true,
    );

    // the pupils follow the visitor
    if (
      !REDUCED_MOTION &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      (function trackEyes() {
        for (const eye of eyes) {
          const rect = eye.el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = pointer.x - cx;
          const dy = pointer.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const max = eye.size * 0.032;
          const pull = Math.min(dist / 240, 1);
          const iris = eye.el.querySelector(".eye-iris");
          iris.setAttribute(
            "transform",
            `translate(${((dx / dist) * max * pull).toFixed(2)} ${((dy / dist) * max * pull).toFixed(2)})`,
          );
        }
        requestAnimationFrame(trackEyes);
      })();
    }
  }

  /* ── projects: the haunted card that flips on its own ──────── */

  const magicCard = document.getElementById("magicCard");
  if (magicCard) {
    const PROJECTS = [
      {
        index: "I.",
        img: "/static/img/project-1.svg",
        alt: "Pixel castle icon",
        title: "Personal Portfolio",
        desc: "Go & TypeScript — high-performance personal site combining my capabilities with backend and frontend engineering.",
        link: "https://www.s11o.me/",
        linkText: "www.s11o.me",
        stack: ["Go", "Javascript", "HTML/CSS"],
      },
      {
        index: "II.",
        img: "/static/img/project-2.svg",
        alt: "hamster photo",
        title: "Facial Expression Detection",
        desc: "TypeScript — real-time computer vision experiment processing video streams, handling tensor calculations, and classifying facial expressions locally in the browser.",
        link: null,
        linkText: "",
        stack: ["TypeScript", "Node.js", "face-api.js"],
      },
      {
        index: "III.",
        img: "/static/img/project-2.svg",
        alt: "Layer 7 Load Balancer architecture and telemetry dashboard",
        title: "Layer 7 Reverse Proxy & Load Balancer",
        desc: "Go & TypeScript — concurrent TCP/HTTP reverse proxy featuring round-robin load balancing, active health checks, and a real-time WebSocket telemetry dashboard.",
        link: null,
        linkText: "",
        stack: ["Go", "TypeScript", "TCP", "WebSockets"],
      },
      {
        index: "IV.",
        img: "/static/img/project-4.svg",
        alt: "title photo",
        title: "Amplifiers Website",
        desc: "Landing page and showcase platform built to present custom electric guitar amplification hardware with responsive design.",
        link: "https://amplifiers.s11o.me/",
        linkText: "https://amplifiers.s11o.me/",
        stack: ["Javascript", "Bootstrap", "HTML/CSS"],
      },
      {
        index: "V.",
        img: "/static/img/project-4.svg",
        alt: "Photo of FanFighters website",
        title: "FanFighters Website",
        desc: "Professional client commission of a responsive landing page highlighting an academic student group's community and activities.",
        link: "https://fanfighters.s11o.me/",
        linkText: "https://fanfighters.s11o.me/",
        stack: ["Javascript", "HTML/CSS", "Tailwindcss"],
      },
    ];

    const FLIP_MS = 540; // keep in sync with the .magic-card 0.5s transition
    const BACK_MS = 2200; // how long the eye stares before the card flips
    const FRONT_MS = 3200; // how long a project stays face up
    const FLIP_LOCK_MS = 550; // ignore clicks mid-flip

    const indexEl = document.getElementById("projectIndex");
    const thumbEl = document.getElementById("projectThumb");
    const titleEl = document.getElementById("projectTitle");
    const descEl = document.getElementById("projectDesc");
    const linkEl = document.getElementById("projectLink");
    const stackEl = document.getElementById("projectStack");
    const hintEl = document.getElementById("projectHint");
    const eyeEl = document.getElementById("magicEye");

    let projectIdx = 0;
    let isFront = false;
    let flipLocked = false;
    let flipTimer = 0;
    let swapTimer = 0;

    function renderProject() {
      const project = PROJECTS[projectIdx];
      indexEl.textContent = project.index;
      thumbEl.src = project.img;
      thumbEl.alt = project.alt;
      titleEl.textContent = project.title;
      descEl.textContent = project.desc;
      stackEl.replaceChildren(
        ...(project.stack ?? []).map((tag) => {
          const li = document.createElement("li");
          li.textContent = tag;
          return li;
        }),
      );
      if (project.link) {
        linkEl.href = project.link;
        linkEl.textContent = project.linkText;
        linkEl.style.display = "";
      } else {
        linkEl.removeAttribute("href");
        linkEl.textContent = "";
        linkEl.style.display = "none";
      }
    }

    function setFace(front) {
      isFront = front;
      magicCard.classList.toggle("is-front", front);
      magicCard.setAttribute(
        "aria-label",
        front
          ? `${PROJECTS[projectIdx].title} — press Enter or click to flip the card back`
          : "Haunted card back — press Enter or click to flip the card",
      );
    }

    // the card decides its own rhythm: back… flip… front… flip… back…
    function clearFlipTimers() {
      window.clearTimeout(flipTimer);
      window.clearTimeout(swapTimer);
    }

    function flipToFront() {
      clearFlipTimers();
      setFace(true);
      flipTimer = window.setTimeout(flipToBack, FRONT_MS);
    }

    function flipToBack() {
      clearFlipTimers();
      setFace(false);
      // the front is only swapped once it is fully hidden, so the content
      // never changes in the middle of (or before) the flip
      swapTimer = window.setTimeout(() => {
        projectIdx = (projectIdx + 1) % PROJECTS.length;
        renderProject();
      }, FLIP_MS + 40);
      flipTimer = window.setTimeout(flipToFront, BACK_MS);
    }

    // the first click hurts the watching eye: it flashes, then dies black
    let eyeHurt = false;
    const EYE_HURT_MS = 700;

    function hurtEye() {
      if (!eyeEl || eyeHurt) return;
      eyeHurt = true;
      eyeEl.classList.add("is-hurt");
      window.setTimeout(
        () => {
          eyeEl.classList.add("is-dead");
        },
        REDUCED_MOTION ? 0 : EYE_HURT_MS,
      );
    }

    // clicking (or pressing Enter/Space) forces the card to flip right now
    function flipNow() {
      if (flipLocked) return;
      flipLocked = true;
      window.setTimeout(() => {
        flipLocked = false;
      }, FLIP_LOCK_MS);

      if (isFront) flipToBack();
      else flipToFront();
    }

    // the click that kills the eye gets one slow, cinematic flip so the
    // visitor can watch the eye die before the card turns away; every
    // later flip goes back to its normal speed
    const SLOW_FLIP_MS = 1000;
    let slowFlipTimer = 0;

    function activateCard() {
      const killingClick = !eyeHurt && !isFront && !REDUCED_MOTION;
      if (!killingClick) {
        flipNow();
        return;
      }
      hurtEye();
      window.setTimeout(() => {
        window.clearTimeout(slowFlipTimer);
        magicCard.style.transitionDuration = `${SLOW_FLIP_MS}ms`;
        slowFlipTimer = window.setTimeout(() => {
          magicCard.style.transitionDuration = "";
        }, SLOW_FLIP_MS + 80);
        flipNow();
      }, 500);
    }

    magicCard.addEventListener("click", activateCard);
    magicCard.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateCard();
      }
    });

    // holographic sheen: follows the cursor whenever it roams the card
    const magicScene = magicCard.closest(".magic-scene");
    if (
      magicScene &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      magicScene.addEventListener(
        "mousemove",
        (event) => {
          const rect = magicCard.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          magicCard.classList.add("is-tracking");
          magicCard.style.setProperty("--holo-x", `${x.toFixed(2)}%`);
          magicCard.style.setProperty("--holo-y", `${y.toFixed(2)}%`);
        },
        { passive: true },
      );

      magicScene.addEventListener("mouseleave", () => {
        magicCard.classList.remove("is-tracking");
      });
    }

    renderProject();
    setFace(false);
    if (REDUCED_MOTION) {
      if (hintEl) hintEl.textContent = "click the card to flip it";
    } else {
      flipTimer = window.setTimeout(flipToFront, BACK_MS);
    }
  }

  /* ── reveal-on-scroll for sections ──────────────────────── */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll(".reveal")
    .forEach((el) => revealObserver.observe(el));

  // footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
