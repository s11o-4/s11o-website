/* s11o.me — dice interactions
   Entrance modal: the 3D die rolls once quickly, lands on a number, sends the
   visitor to the matching section and the modal fades away.
   Section V: the die spins forever; clicking it makes it spin faster, stops it
   on a face and redirects to a random section of the page. */
(() => {
    'use strict';

    const dice = document.getElementById('dice3d');
    const modal = document.getElementById('diceModal');
    if (!dice || !modal) return;

    /* each die face points at one of the six sections:
       1 → hero/dice, 2 → about, 3 → cv, 4 → projects, 5 → roll the dice, 6 → contact */
    const SECTION_BY_FACE = {
        1: 'dice',
        2: 'about',
        3: 'cv',
        4: 'projects',
        5: 'roll',
        6: 'contact',
    };

    // rotations that show each face (same mapping as the roll-dice project)
    const FINAL_TRANSFORM = {
        1: 'rotateX(0deg) rotateY(0deg)',
        2: 'rotateX(-90deg) rotateY(0deg)',
        3: 'rotateX(0deg) rotateY(90deg)',
        4: 'rotateX(0deg) rotateY(-90deg)',
        5: 'rotateX(90deg) rotateY(0deg)',
        6: 'rotateX(180deg) rotateY(0deg)',
    };

    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ROLL_MS = 1800;    // entrance tumble duration (matches the rolling keyframes)
    const SETTLE_MS = 1050;  // 1s transform transition + a beat
    const OUTRO_MS = 700;    // modal fade before removal

    // face 1's final rotation is the die's resting pose, so the entrance
    // tumble would end without any visible settle — skip it
    let face = 1 + Math.floor(Math.random() * 6);
    if (face === 1) face = 2 + Math.floor(Math.random() * 5);
    let finished = false;

    function scrollToId(targetId) {
        const target = document.getElementById(targetId);
        if (target) {
            target.scrollIntoView({
                behavior: REDUCED_MOTION ? 'auto' : 'smooth',
                block: 'start',
            });
        }
    }

    function redirect() {
        scrollToId(SECTION_BY_FACE[face]);
    }

    function settleDie() {
        dice.style.animation = 'none';
        dice.style.transform = FINAL_TRANSFORM[face];
    }

    function finish() {
        if (finished) return;
        finished = true;
        redirect();
        modal.classList.add('done');
        window.setTimeout(() => modal.remove(), OUTRO_MS);
    }

    // clicking the backdrop or pressing Escape skips to the outro
    function skipToEnd() {
        if (finished) return;
        settleDie();
        window.setTimeout(finish, 550);
    }
    modal.addEventListener('click', skipToEnd);
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') skipToEnd();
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

    const sectionDice = document.getElementById('dice3dRoll');

    if (sectionDice) {
        let sectionLocked = false;

        function resumeSpin() {
            sectionLocked = false;
            if (!REDUCED_MOTION) {
                sectionDice.style.animation = 'spin-die 4s linear infinite';
            }
        }

        // clicking makes the die spin faster, then it stops on a face and
        // sends the visitor to a random section (never its own, so the page
        // always visibly moves from the top to the bottom)
        function takeChance() {
            if (sectionLocked) return;
            sectionLocked = true;

            if (!REDUCED_MOTION) {
                sectionDice.style.animation = 'spin-die 0.35s linear infinite';
            }

            window.setTimeout(() => {
                let rolledFace = 1 + Math.floor(Math.random() * 6);
                if (rolledFace === 5) rolledFace = 1 + Math.floor(Math.random() * 6);
                if (rolledFace === 5) rolledFace = 4;

                sectionDice.style.animation = 'none';
                sectionDice.style.transform = FINAL_TRANSFORM[rolledFace];

                window.setTimeout(() => {
                    scrollToId(SECTION_BY_FACE[rolledFace]);
                    window.setTimeout(resumeSpin, 1100);
                }, REDUCED_MOTION ? 0 : 1050);
            }, REDUCED_MOTION ? 0 : 900);
        }

        sectionDice.addEventListener('click', takeChance);
    }

    /* ── email, decoded at runtime to dodge plain-text scrapers ── */

    const EMAIL_USER = [114, 98, 110, 115, 105, 108, 111]; // rbnsilo
    const EMAIL_HOST = [103, 109, 97, 105, 108, 46, 99, 111, 109]; // gmail.com
    const EMAIL = EMAIL_USER.map((c) => String.fromCharCode(c)).join('')
        + '@'
        + EMAIL_HOST.map((c) => String.fromCharCode(c)).join('');

    document.querySelectorAll('[data-email]').forEach((el) => {
        el.setAttribute('href', `mailto:${EMAIL}`);
        if (el.hasAttribute('data-email-text')) el.textContent = EMAIL;
    });

    /* ── haunted facts: one random fact appears at a time ───── */

    const factList = document.getElementById('aboutFacts');
    if (factList) {
        const facts = [...factList.querySelectorAll('li')];
        if (facts.length) {
            let factIndex = Math.floor(Math.random() * facts.length);
            facts[factIndex].classList.add('active');

            function hauntNextFact() {
                facts[factIndex].classList.remove('active');
                let next;
                do {
                    next = Math.floor(Math.random() * facts.length);
                } while (next === factIndex && facts.length > 1);
                factIndex = next;
                facts[factIndex].classList.add('active');
                window.setTimeout(hauntNextFact, 2400 + Math.random() * 2600);
            }

            window.setTimeout(hauntNextFact, 2400 + Math.random() * 2600);
        }
    }

    /* ── reveal-on-scroll for sections ──────────────────────── */

    const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    // footer year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
