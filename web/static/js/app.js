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
       1 → hero/dice, 2 → about, 3 → cv, 4 → projects, 5 → music, 6 → contact */
    const SECTION_BY_FACE = {
        1: 'dice',
        2: 'about',
        3: 'cv',
        4: 'projects',
        5: 'music',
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

    const face = 1 + Math.floor(Math.random() * 6);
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
