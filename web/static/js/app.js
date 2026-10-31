/* s11o.me — entrance dice modal
   A 3D CSS die (adapted from the roll-dice project) rolls once when the page
   loads, lands on a number, sends the visitor to the matching section and the
   modal fades away, leaving the portfolio clean. */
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
    const ROLL_MS = 3000;    // matches the "rolling" keyframes duration
    const SETTLE_MS = 1050;  // 1s transform transition + a beat
    const OUTRO_MS = 700;    // modal fade before removal

    // face 1's final rotation is the die's resting pose, so the entrance
    // tumble would end without any visible settle — skip it
    let face = 1 + Math.floor(Math.random() * 6);
    if (face === 1) face = 2 + Math.floor(Math.random() * 5);
    let finished = false;

    function redirect() {
        const targetId = SECTION_BY_FACE[face];
        const target = document.getElementById(targetId);
        if (target) {
            target.scrollIntoView({
                behavior: REDUCED_MOTION ? 'auto' : 'smooth',
                block: 'start',
            });
        }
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
            dice.style.animation = 'rolling 3s';
        }, 250);
        window.setTimeout(settleDie, 250 + ROLL_MS + 50);
        window.setTimeout(finish, 250 + ROLL_MS + 50 + SETTLE_MS);
    }

    /* ── roll-the-dice section ──────────────────────────────── */

    const sectionDice = document.getElementById('dice3dRoll');
    const rollResult = document.getElementById('rollResult');

    if (sectionDice && rollResult) {
        let sectionLocked = false;
        const HINT = 'the die never stops — click it to see where it takes you';

        function resumeSpin() {
            sectionLocked = false;
            rollResult.textContent = HINT;
            if (!REDUCED_MOTION) {
                sectionDice.style.animation = 'spin-die 4s linear infinite';
            }
        }

        // clicking the die stops it on a face and sends the visitor there
        function takeChance() {
            if (sectionLocked) return;
            sectionLocked = true;

            const rolledFace = 1 + Math.floor(Math.random() * 6);
            sectionDice.style.animation = 'none';
            sectionDice.style.transform = FINAL_TRANSFORM[rolledFace];
            rollResult.textContent = `you rolled a ${rolledFace}`;

            window.setTimeout(() => {
                const targetId = SECTION_BY_FACE[rolledFace];
                const target = document.getElementById(targetId);
                if (target) {
                    target.scrollIntoView({
                        behavior: REDUCED_MOTION ? 'auto' : 'smooth',
                        block: 'start',
                    });
                }
                window.setTimeout(resumeSpin, 900);
            }, 1050);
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
