/* s11o.me — haunted pixel die
   One die with ghost/skull pips, roll animation and floating pixel souls.
   Rolling it sends the visitor to the section matching the face.
   Pure canvas, no dependencies. */
(() => {
    'use strict';

    const canvas = document.getElementById('diceCanvas');
    const button = document.getElementById('rollButton');
    if (!canvas || !button) return;

    const ctx = canvas.getContext('2d');
    const W = 640; // logical width (CSS scales it responsively)
    const H = 320; // logical height

    // crisp pixels on hi-dpi screens
    function setupCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
    }
    setupCanvas();

    /* ── tiny pixel sprites ─────────────────────────────────── */

    const SPRITES = {
        skull: [
            '01110',
            '11111',
            '10101',
            '11111',
            '01110',
        ],
        ghost: [
            '01110',
            '11111',
            '10101',
            '11111',
            '11111',
            '10101',
        ],
    };

    function makeSprite(rows) {
        const h = rows.length;
        const w = rows[0].length;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        rows.forEach((row, y) => {
            for (let x = 0; x < w; x++) {
                if (row[x] === '1') {
                    g.fillStyle = '#f0e6e4';
                    g.fillRect(x, y, 1, 1);
                }
            }
        });
        return c;
    }

    const skull = makeSprite(SPRITES.skull);
    const ghost = makeSprite(SPRITES.ghost);

    /* ── die state ──────────────────────────────────────────── */

    const SIZE = 170;
    const die = { x: 0, y: 0, face: 3, tilt: -0.06, glow: 0 };

    function layout() {
        die.x = W / 2;
        die.y = H / 2 - SIZE * 0.06;
    }
    layout();

    // standard dice pip layouts on a -1..1 grid
    const PIPS = {
        1: [[0, 0]],
        2: [[-1, -1], [1, 1]],
        3: [[-1, -1], [0, 0], [1, 1]],
        4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
        5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
        6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    };

    function drawPip(x, y, r) {
        ctx.drawImage(ghost, x - r, y - r * 1.2, r * 2, r * 2.4);
    }

    function drawDie(d, bob, flash) {
        ctx.save();
        ctx.translate(d.x, d.y + bob);
        ctx.rotate(d.tilt);

        // floor shadow
        ctx.save();
        ctx.translate(0, SIZE * 0.22);
        ctx.rotate(-d.tilt);
        ctx.fillStyle = 'rgba(251, 12, 44, 0.10)';
        ctx.fillRect(-SIZE / 2 + 8, -SIZE / 2 + 8, SIZE - 16, SIZE - 16);
        ctx.restore();

        if (flash) {
            ctx.shadowColor = '#fb0c2c';
            ctx.shadowBlur = 34;
        }

        // body
        ctx.fillStyle = '#141519';
        ctx.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
        ctx.strokeStyle = flash ? '#fb0c2c' : '#2e2b26';
        ctx.lineWidth = 4;
        ctx.strokeRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
        ctx.shadowBlur = 0;

        // bevel
        ctx.fillStyle = '#1d1f25';
        ctx.fillRect(-SIZE / 2 + 7, -SIZE / 2 + 7, SIZE - 14, SIZE - 14);

        // face plate
        const inset = 22;
        ctx.fillStyle = '#0b0b0e';
        ctx.fillRect(-SIZE / 2 + inset, -SIZE / 2 + inset, SIZE - inset * 2, SIZE - inset * 2);
        ctx.strokeStyle = 'rgba(240, 230, 228, 0.14)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-SIZE / 2 + inset, -SIZE / 2 + inset, SIZE - inset * 2, SIZE - inset * 2);

        // ghost pips
        const gap = (SIZE - inset * 2) / 3.4;
        const pips = PIPS[d.face] || PIPS[6];
        for (const [gx, gy] of pips) {
            drawPip(gx * gap, gy * gap, gap * 0.24);
        }

        // curse aura
        if (d.glow > 0.02) {
            ctx.strokeStyle = `rgba(251, 12, 44, ${d.glow.toFixed(3)})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(-SIZE / 2 - 9, -SIZE / 2 - 9, SIZE + 18, SIZE + 18);
        }

        ctx.restore();
    }

    /* ── particles (freed souls) ────────────────────────────── */

    const particles = [];

    function spawnBurst(x, y) {
        for (let i = 0; i < 18; i++) {
            particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -(0.6 + Math.random() * 1.7),
                life: 1,
                size: 3 + Math.floor(Math.random() * 3),
                red: Math.random() < 0.45,
            });
        }
    }

    function drawParticles() {
        for (let i = particles.length - 1; i >= 0; i--) {
            const pt = particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 0.016;
            if (pt.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = Math.max(0, pt.life);
            ctx.fillStyle = pt.red ? '#fb0c2c' : '#f0e6e4';
            ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }
        ctx.globalAlpha = 1;
    }

    /* ── roll animation ─────────────────────────────────────── */

    // each die face points at one of the six sections:
    // 1 → hero/dice, 2 → know you, 3 → cv, 4 → projects, 5 → music, 6 → contact
    const SECTION_BY_FACE = {
        1: 'dice',
        2: 'about',
        3: 'cv',
        4: 'projects',
        5: 'music',
        6: 'contact',
    };

    let roll = null;
    let hasRolled = false;
    let rollRedirect = false;

    function startRoll(userInitiated = false) {
        if (roll) return;
        hasRolled = true;
        rollRedirect = userInitiated;
        roll = {
            start: performance.now(),
            dur: 1300,
            from: die.face,
            to: 1 + Math.floor(Math.random() * 6),
        };
    }

    function updateRoll(now) {
        if (!roll) return;
        const p = Math.min(1, (now - roll.start) / roll.dur);
        const ease = 1 - Math.pow(1 - p, 3); // easeOutCubic
        const spin = Math.floor(ease * 10);

        die.face = 1 + ((roll.from - 1 + spin) % 6);
        die.tilt = -0.06 + Math.sin(p * Math.PI * 6) * (1 - p) * 0.5;
        die.glow = (1 - p) * 0.55;

        const bob = Math.sin(p * Math.PI * 6) * (1 - p) * 12;
        const flash = p < 0.45;

        ctx.clearRect(0, 0, W, H);
        drawBackdrop(now);
        drawDie(die, bob, flash);
        drawParticles();

        if (p >= 1) {
            die.face = roll.to;
            die.glow = 0;
            spawnBurst(die.x, die.y - SIZE * 0.35);

            // when the visitor rolled on purpose, the die sends them to the section
            const targetId = SECTION_BY_FACE[roll.to];
            const redirect = rollRedirect;
            roll = null;
            rollRedirect = false;

            if (redirect && targetId) {
                setTimeout(() => {
                    const target = document.getElementById(targetId);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }, 750);
            }
        }
    }

    /* ── backdrop: oxblood halo + wandering wisps ───────────── */

    function drawBackdrop(now) {
        const cx = W / 2;
        const cy = H / 2;
        const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 210);
        grad.addColorStop(0, 'rgba(115, 1, 2, 0.26)');
        grad.addColorStop(1, 'rgba(115, 1, 2, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        const t = now / 900;
        for (let i = 0; i < 5; i++) {
            const wx = cx + Math.sin(t + i * 2.1) * 95 + i * 24 - 48;
            const wy = cy - 108 + Math.cos(t * 0.8 + i * 1.7) * 16;
            ctx.globalAlpha = 0.10 + 0.05 * Math.sin(t + i);
            ctx.drawImage(skull, wx - 3, wy - 3, 6, 6);
        }
        ctx.globalAlpha = 1;
    }

    /* ── main loop ──────────────────────────────────────────── */

    function loop(now) {
        updateRoll(now);
        if (!roll) {
            ctx.clearRect(0, 0, W, H);
            drawBackdrop(now);
            drawDie(die, 0, false);
            drawParticles();
        }
        requestAnimationFrame(loop);
    }

    /* ── interactions ───────────────────────────────────────── */

    button.addEventListener('click', () => startRoll(true));
    canvas.addEventListener('click', () => startRoll(true));

    // first time the die is seen, it rolls by itself (no redirect)
    const diceObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting && !hasRolled) {
                startRoll();
            }
        }
    }, { threshold: 0.4 });
    diceObserver.observe(canvas);

    // reveal-on-scroll for sections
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

    requestAnimationFrame(loop);
})();
