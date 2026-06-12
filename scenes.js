/**
 * [AI-CONTEXT]
 * This file (scenes.js) contains the complex, canvas-based animation scenes for the experience.
 * It includes: Constellation logic, Letter typing effect, Cake & Confetti interactions, and Galaxy canvas rendering.
 * All these functions are initialized from script.js via IntersectionObservers or button clicks to ensure performance.
 * Make sure to reference global variables (like motionFactor, prefersReducedMotion, $) which are defined in script.js.
 */

/* ─── CONSTELLATION ─── */
function initConstellation() {
    const canvas = $('#constellation-canvas');
    const ctx = canvas.getContext('2d');
    let W, H;
    const stars = [];
    const TRAITS = ['smart', 'kind', 'cute', 'artistic', 'chaotic', 'comfort'];
    let mx = -999, my = -999;
    let raf = null;
    let active = false;

    let dpr = 1;
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.offsetWidth;
        H = canvas.offsetHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildStars();
    }

    function buildStars() {
        stars.length = 0;
        const margin = Math.min(W, H) * 0.12;
        const startX = margin + Math.random() * (W - margin * 2);
        const startY = margin + Math.random() * (H - margin * 2);
        // Center: Ereny
        stars.push({
            x: startX,
            y: startY,
            baseX: startX,
            baseY: startY,
            label: 'Ereny',
            center: true,
            angle: Math.random() * Math.PI * 2,
            amp: Math.min(W, H) * 0.06,
            speed: prefersReducedMotion ? 0.00032 : 0.0012,
            r: 6
        });
        // Trait stars
        TRAITS.forEach((t, i) => {
            const a = (i / TRAITS.length) * Math.PI * 2;
            const rad = Math.min(W, H) * 0.28;
            const velocityScale = prefersReducedMotion ? 0.08 : 1;
            stars.push({
                x: W / 2 + Math.cos(a) * rad + (Math.random() - 0.5) * 40,
                y: H / 2 + Math.sin(a) * rad + (Math.random() - 0.5) * 40,
                label: t, center: false,
                vx: (Math.random() - 0.5) * 0.18 * velocityScale,
                vy: (Math.random() - 0.5) * 0.18 * velocityScale,
                r: 2.5
            });
        });
        // Background faint stars
        for (let i = 0; i < 50; i++) {
            stars.push({
                x: Math.random() * W, y: Math.random() * H,
                label: '', center: false,
                vx: (Math.random() - 0.5) * 0.08,
                vy: (Math.random() - 0.5) * 0.08,
                r: 0.8
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);

        // Lines
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            if (s.center) {
                s.angle += s.speed;
                s.x = s.baseX + Math.cos(s.angle) * s.amp;
                s.y = s.baseY + Math.sin(s.angle) * s.amp;
            } else {
                s.x += s.vx; s.y += s.vy;
                if (s.x < 0 || s.x > W) s.vx *= -1;
                if (s.y < 0 || s.y > H) s.vy *= -1;
            }
            for (let j = i + 1; j < stars.length; j++) {
                const d = Math.hypot(s.x - stars[j].x, s.y - stars[j].y);
                if (d < 140) {
                    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(stars[j].x, stars[j].y);
                    ctx.strokeStyle = `rgba(196,160,255,${0.45 * (1 - d / 140)})`;
                    ctx.lineWidth = 0.6; ctx.stroke();
                }
            }
        }

        // Stars & labels
        for (const s of stars) {
            // Glow
            const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
            if (s.center) {
                g.addColorStop(0, 'rgba(255,255,255,0.96)');
                g.addColorStop(1, 'rgba(255,143,232,0)');
            } else {
                g.addColorStop(0, 'rgba(196,160,255,0.7)');
                g.addColorStop(1, 'rgba(196,160,255,0)');
            }
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 6, 0, Math.PI * 2);
            ctx.fillStyle = g; ctx.fill();

            if (s.center) {
                const pulse = 1 + 0.12 * Math.sin(performance.now() * 0.002);
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 6 * pulse, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255,143,232,${0.06 * (1 + pulse)})`;
                ctx.fill();
            }

            // Core dot
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.center ? '#fff' : '#c4a0ff';
            ctx.fill();

            // Label on hover
            const d = Math.hypot(s.x - mx, s.y - my);
            if (d < 72 && s.label) {
                ctx.save();
                ctx.font = s.center ? "500 18px 'Cinzel', serif" : "400 13px 'Cormorant Garamond', serif";
                ctx.fillStyle = 'rgba(255,255,255,0.92)';
                ctx.textAlign = 'center';
                ctx.shadowColor = s.center ? '#ff8fe8' : '#c4a0ff';
                ctx.shadowBlur = 12;
                ctx.fillText(s.label, s.x, s.y - (s.center ? 18 : 14));
                ctx.restore();
            }
        }

        raf = requestAnimationFrame(draw);
    }

    function updatePointer(e) {
        const r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left; my = e.clientY - r.top;
    }

    // Mouse / pen
    canvas.addEventListener('pointermove', updatePointer);
    canvas.addEventListener('mouseleave', () => { mx = -999; my = -999; });

    canvas.addEventListener('touchmove', e => {
        if (!e.touches.length) return;
        const r = canvas.getBoundingClientRect();
        mx = e.touches[0].clientX - r.left;
        my = e.touches[0].clientY - r.top;
    }, { passive: false });
    canvas.addEventListener('touchend', () => { mx = -999; my = -999; });

    // Click/tap handler — show labels on tap (mobile) + center pulse
    let tapTimeout = null;
    canvas.addEventListener('click', e => {
        updatePointer(e);

        // Center star pulse
        const centerStar = stars.find(s => s.center);
        if (centerStar) {
            const dx = mx - centerStar.x;
            const dy = my - centerStar.y;
            if (Math.hypot(dx, dy) < 60) {
                const ov = $('#pulse-overlay');
                ov.style.opacity = '1';
                setTimeout(() => ov.style.opacity = '0', 700);
            }
        }

        // On touch devices, keep pointer position for 2s so labels render
        if ('ontouchstart' in window) {
            clearTimeout(tapTimeout);
            tapTimeout = setTimeout(() => { mx = -999; my = -999; }, 2000);
        }
    });

    // IntersectionObserver to pause/resume animation loop
    const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            if (!active) { active = true; resize(); draw(); }
        } else {
            if (active) { active = false; cancelAnimationFrame(raf); }
        }
    }, { threshold: 0.05 });

    obs.observe(canvas.closest('section'));
    window.addEventListener('resize', () => { if (active) resize(); }, { passive: true });
}

/* ─── LETTER ─── */
function initLetterObserver() {
    let done = false;
    const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !done) {
            done = true;
            obs.disconnect();
            typeLetter();
        }
    }, { threshold: 0.25 });
    obs.observe($('#letter-box'));
}

const LETTER = `Happy Birthday 💜

I genuinely hope life becomes kinder to you this year.
I hope you keep smiling at small things,
keep drawing,
keep being yourself,
and keep becoming the person you dream about.

And honestly…
thank you for existing.

— Fady`;

async function typeLetter() {
    const el = $('#letter-content');
    el.innerHTML = '';
    // Add blinking cursor
    const cur = document.createElement('span');
    cur.className = 'letter-cursor';
    el.appendChild(cur);

    for (const ch of LETTER) {
        if (ch === '\n') {
            cur.insertAdjacentHTML('beforebegin', '<br>');
        } else {
            cur.insertAdjacentText('beforebegin', ch);
        }
        const d = 28 + Math.random() * 45 + (/[.,…]/.test(ch) ? 280 : 0);
        await sleep(d);
        if (Math.random() < 0.04) spawnHeart();
    }
    // Remove cursor when done
    setTimeout(() => { cur.style.animation = 'none'; cur.style.opacity = '0'; }, 1500);
}

function spawnHeart() {
    const box = $('#letter-box');
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = '💜';
    heart.style.left = (Math.random() * 80 + 10) + '%';
    heart.style.bottom = '8%';
    box.appendChild(heart);
    setTimeout(() => heart.remove(), 3600);
}

/* ─── CAKE ─── */
function initCake() {
    if (typeof confetti === "undefined") { window.confetti = function(){}; }

    const canvas = $('#cake-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const SIZE = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let blown = false;
    let flameAlive = true;
    let flameFlicker = 0;
    let raf;

    // ── Draw everything ──
    function draw() {
        ctx.clearRect(0, 0, SIZE, SIZE);
        const now = performance.now();

        // Plate shadow
        ctx.beginPath();
        ctx.ellipse(SIZE / 2, SIZE - 52, 110, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fill();

        // Cake base (3 layers)
        const layers = [
            { y: SIZE - 64, h: 50, w: 200, color1: '#c4a0ff', color2: '#7b2cbf' },
            { y: SIZE - 114, h: 44, w: 160, color1: '#ff8fe8', color2: '#e060c0' },
            { y: SIZE - 158, h: 38, w: 124, color1: '#f5c842', color2: '#e0a800' },
        ];

        layers.forEach(l => {
            const x = SIZE / 2 - l.w / 2;
            // Side face
            const sideGrad = ctx.createLinearGradient(x, l.y, x + l.w, l.y + l.h);
            sideGrad.addColorStop(0, l.color2);
            sideGrad.addColorStop(0.5, l.color1);
            sideGrad.addColorStop(1, l.color2);
            ctx.beginPath();
            ctx.roundRect(x, l.y, l.w, l.h, [0, 0, 10, 10]);
            ctx.fillStyle = sideGrad;
            ctx.fill();
            // Top face highlight
            ctx.beginPath();
            ctx.ellipse(SIZE / 2, l.y, l.w / 2, 10, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            ctx.fill();
            // Frosting drip on top
            ctx.beginPath();
            ctx.ellipse(SIZE / 2, l.y, l.w / 2, 10, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fill();
        });

        // Sprinkles
        const sprinkles = [
            { x: 132, y: SIZE - 90, c: '#ff8fe8', a: 30 }, { x: 172, y: SIZE - 88, c: '#f5c842', a: -20 },
            { x: 155, y: SIZE - 136, c: '#c4a0ff', a: 45 }, { x: 185, y: SIZE - 132, c: '#ff8fe8', a: -15 },
            { x: 145, y: SIZE - 176, c: '#f5c842', a: 60 }, { x: 165, y: SIZE - 174, c: '#c4a0ff', a: -40 },
            { x: 120, y: SIZE - 92, c: '#c4a0ff', a: 10 }, { x: 200, y: SIZE - 94, c: '#f5c842', a: 55 },
        ];
        sprinkles.forEach(s => {
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.a * Math.PI / 180);
            ctx.fillStyle = s.c;
            ctx.fillRect(-5, -2, 10, 4);
            ctx.restore();
        });

        // Candle
        const cx = SIZE / 2;
        const cy = SIZE - 160;
        const candleGrad = ctx.createLinearGradient(cx - 8, cy - 30, cx + 8, cy - 30);
        candleGrad.addColorStop(0, '#ffe0f0');
        candleGrad.addColorStop(1, '#ffc0e0');
        ctx.beginPath();
        ctx.roundRect(cx - 7, cy - 30, 14, 32, 4);
        ctx.fillStyle = candleGrad;
        ctx.fill();
        // Wick
        ctx.beginPath();
        ctx.moveTo(cx, cy - 30);
        ctx.lineTo(cx + 2, cy - 38);
        ctx.strokeStyle = '#3a2a1a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Flame
        if (flameAlive) {
            flameFlicker = Math.sin(now * 0.009) * 3 + Math.sin(now * 0.017) * 2;
            const fx = cx + flameFlicker * 0.5;
            const fy = cy - 38;

            // Outer glow
            const glowGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, 28);
            glowGrad.addColorStop(0, 'rgba(255,200,60,0.45)');
            glowGrad.addColorStop(1, 'rgba(255,100,30,0)');
            ctx.beginPath();
            ctx.arc(fx, fy, 28, 0, Math.PI * 2);
            ctx.fillStyle = glowGrad;
            ctx.fill();

            // Main flame body
            ctx.save();
            ctx.translate(fx, fy);
            const flameH = 18 + Math.sin(now * 0.007) * 3;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-7, -flameH * 0.4, -5, -flameH, 0, -flameH - 4);
            ctx.bezierCurveTo(5, -flameH, 7, -flameH * 0.4, 0, 0);
            const flameGrad = ctx.createLinearGradient(0, 0, 0, -flameH - 4);
            flameGrad.addColorStop(0, '#ff6000');
            flameGrad.addColorStop(0.4, '#ffb020');
            flameGrad.addColorStop(0.8, '#ffee80');
            flameGrad.addColorStop(1, 'rgba(255,255,200,0.6)');
            ctx.fillStyle = flameGrad;
            ctx.fill();

            // Inner blue core
            ctx.beginPath();
            ctx.moveTo(0, -2);
            ctx.bezierCurveTo(-3, -8, -2, -12, 0, -14);
            ctx.bezierCurveTo(2, -12, 3, -8, 0, -2);
            ctx.fillStyle = 'rgba(180,220,255,0.7)';
            ctx.fill();
            ctx.restore();
        } else {
            // Smoke wisps after blown
            const age = (now - blownAt) / 1000;
            if (age < 3) {
                for (let i = 0; i < 3; i++) {
                    const t = (age + i * 0.4) % 1.5;
                    const sy = cy - 38 - t * 40;
                    ctx.beginPath();
                    ctx.arc(cx + Math.sin(t * 4 + i) * 8, sy, 4 + t * 6, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(200,200,200,${0.3 - t * 0.2})`;
                    ctx.fill();
                }
            }
        }

        raf = requestAnimationFrame(draw);
    }

    let blownAt = 0;

    function blowCandle() {
        if (blown) return;
        blown = true;
        flameAlive = false;
        blownAt = performance.now();

        // Show "Wish made!" message
        setTimeout(() => {
            const msg = $('#cake-blown-msg');
            if (msg) msg.classList.add('visible');
        }, 600);

        // Confetti burst!
        spawnConfetti();
    }

    // Click to blow
    canvas.addEventListener('click', blowCandle);

    // Mic blow detection
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true, video: false })
            .then(stream => {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const analyser = audioCtx.createAnalyser();
                const source = audioCtx.createMediaStreamSource(stream);
                source.connect(analyser);
                analyser.fftSize = 256;
                const data = new Uint8Array(analyser.frequencyBinCount);

                let blowFrames = 0;
                let micReady = false;
                // Wait 1.5 seconds before listening to ignore microphone initialization pops
                setTimeout(() => { micReady = true; }, 1500);

                function checkBlow() {
                    if (blown) return;
                    analyser.getByteFrequencyData(data);
                    const avg = data.reduce((a, b) => a + b, 0) / data.length;
                    
                    if (micReady && avg > 40) {
                        blowFrames++;
                        // Require sustained noise for about 5 frames to avoid random spikes
                        if (blowFrames > 5) blowCandle(); 
                    } else {
                        blowFrames = 0;
                    }
                    
                    requestAnimationFrame(checkBlow);
                }
                checkBlow();
            })
            .catch(() => {
                // Mic not available — click only
            });
    }

    let active = false;
    // Start drawing when section enters view
    const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
            if (!active) {
                active = true;
                draw();
            }
        } else {
            if (active) {
                active = false;
                cancelAnimationFrame(raf);
            }
        }
    }, { threshold: 0.05 });
    obs.observe(canvas.closest('section'));
}

function spawnConfetti() {
    if (typeof confetti !== 'undefined') {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    } else {
        const colors = ['#ff8fe8', '#c4a0ff', '#f5c842', '#ff6bb5', '#7b2cbf', '#ffffff', '#ff3d8f'];
        for (let i = 0; i < 80; i++) {
            setTimeout(() => {
                const piece = document.createElement('div');
                piece.className = 'confetti-piece';
                piece.style.left = (20 + Math.random() * 60) + 'vw';
                piece.style.top = (20 + Math.random() * 40) + 'vh';
                piece.style.background = colors[Math.floor(Math.random() * colors.length)];
                piece.style.width = (6 + Math.random() * 8) + 'px';
                piece.style.height = (6 + Math.random() * 8) + 'px';
                piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
                piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
                piece.style.animationDelay = '0s';
                document.body.appendChild(piece);
                setTimeout(() => piece.remove(), 3500);
            }, i * 18);
        }
    }
}

/* ─── GALAXY ─── */
function initGalaxy() {
    const canvas = $('#galaxy-canvas');
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const starColors = ['#ffffff', '#f8eaff', '#c4a0ff', '#ff8fe8', '#f5c842'];

    const stars = Array.from({ length: 140 }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: Math.random() * 0.85 + 0.15,
        size: Math.random() * 1.5 + 0.35,
        phase: Math.random() * Math.PI * 2,
        twinkle: Math.random() * 1.4 + 0.55,
        color: starColors[Math.floor(Math.random() * starColors.length)]
    }));

    const spiral = Array.from({ length: 160 }, () => {
        const radius = Math.pow(Math.random(), 0.62);
        return {
            radius,
            angle: Math.random() * Math.PI * 2,
            speed: (0.00008 + (1 - radius) * 0.00022) * (Math.random() > 0.5 ? 1 : -1),
            size: Math.random() * 1.8 + 0.8,
            length: Math.random() * 18 + 10,
            phase: Math.random() * Math.PI * 2,
            color: starColors[Math.floor(Math.random() * starColors.length)],
            alpha: Math.random() * 0.55 + 0.18
        };
    });

    const heartDust = Array.from({ length: 72 }, () => {
        const a = Math.random() * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(a), 3);
        const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const rand = Math.random();
        let color;
        if (rand < 0.35) {
            color = '#ff3d8f'; // Bright pink
        } else if (rand < 0.65) {
            color = '#ff1493'; // Deep pink
        } else if (rand < 0.85) {
            color = '#ffd700'; // Brighter gold
        } else {
            color = '#ff69b4'; // Hot pink
        }
        return {
            x: x / 18 + (Math.random() - 0.5) * 0.06,
            y: y / 18 + (Math.random() - 0.5) * 0.06,
            size: Math.random() * 2.2 + 0.9,
            phase: Math.random() * Math.PI * 2,
            color: color
        };
    });

    const comets = Array.from({ length: 4 }, () => ({
        x: Math.random() * 0.8 - 0.15,
        y: Math.random() * 0.65 - 0.1,
        dx: Math.random() * 0.4 + 0.55,
        dy: Math.random() * 0.28 + 0.08,
        speed: Math.random() * 0.000045 + 0.000025,
        offset: Math.random(),
        color: starColors[Math.floor(Math.random() * starColors.length)]
    }));

    function glow(x, y, r, inner, outer) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, inner);
        g.addColorStop(0.48, inner.replace(/[\d.]+\)$/, '0.08)'));
        g.addColorStop(1, outer);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
    }

    ; (function drawG() {
        const now = performance.now();
        const cx = W / 2;
        const cy = H / 2;
        const minSide = Math.min(W, H);
        ctx.clearRect(0, 0, W, H);

        ctx.globalCompositeOperation = 'lighter';
        glow(cx, cy, minSide * 0.28, 'rgba(255,61,143,0.42)', 'rgba(255,61,143,0)');
        glow(cx - W * 0.24, cy + H * 0.16, minSide * 0.38, 'rgba(255,20,147,0.28)', 'rgba(255,20,147,0)');
        glow(cx + W * 0.22, cy - H * 0.18, minSide * 0.32, 'rgba(255,215,0,0.18)', 'rgba(255,215,0,0)');

        for (const s of stars) {
            const twinkle = 0.45 + 0.55 * Math.sin(now * 0.001 * s.twinkle + s.phase);
            const x = (s.x * W + Math.sin(now * 0.00008 + s.phase) * 18 * s.z + W) % W;
            const y = (s.y * H + Math.cos(now * 0.00007 + s.phase) * 12 * s.z + H) % H;
            ctx.beginPath();
            ctx.arc(x, y, s.size * s.z * (0.75 + twinkle), 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.globalAlpha = 0.22 + twinkle * 0.58;
            ctx.fill();
        }

        const maxR = minSide * 0.5;
        for (const p of spiral) {
            const angle = p.angle + now * p.speed;
            const breathe = Math.sin(now * 0.0007 + p.phase) * 16;
            const radius = 72 + p.radius * maxR + breathe;
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius * 0.62;
            const fade = 1 - p.radius * 0.42;
            const rot = angle + Math.PI / 2;
            const cos = Math.cos(rot);
            const sin = Math.sin(rot);
            const hw = p.length / 2;
            const hh = p.size / 2;

            ctx.globalAlpha = p.alpha * fade;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(x + (-hw) * cos - (-hh) * sin, y + (-hw) * sin + (-hh) * cos);
            ctx.lineTo(x + (hw) * cos - (-hh) * sin, y + (hw) * sin + (-hh) * cos);
            ctx.lineTo(x + (hw) * cos - (hh) * sin, y + (hw) * sin + (hh) * cos);
            ctx.lineTo(x + (-hw) * cos - (hh) * sin, y + (-hw) * sin + (hh) * cos);
            ctx.fill();
        }

        const heartScale = Math.max(48, minSide * 0.088);
        for (const h of heartDust) {
            const pulse = 0.82 + 0.28 * Math.sin(now * 0.0025 + h.phase);
            const x = cx + h.x * heartScale * pulse;
            const y = cy - 4 + h.y * heartScale * pulse;
            ctx.globalAlpha = 0.58 + 0.42 * pulse;
            ctx.beginPath();
            ctx.arc(x, y, h.size * pulse * 1.1, 0, Math.PI * 2);
            ctx.fillStyle = h.color;
            ctx.fill();
            // Add extra glow for brighter effect
            ctx.globalAlpha = 0.24 * pulse;
            ctx.beginPath();
            ctx.arc(x, y, h.size * pulse * 1.6, 0, Math.PI * 2);
            ctx.fillStyle = h.color;
            ctx.fill();
        }

        for (const c of comets) {
            const p = (now * c.speed + c.offset) % 1;
            if (p > 0.72) continue;
            const x = W * (c.x + p * c.dx);
            const y = H * (c.y + p * c.dy);
            const tail = minSide * 0.11;
            const grad = ctx.createLinearGradient(x, y, x - tail, y - tail * 0.34);
            grad.addColorStop(0, c.color);
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = Math.sin((p / 0.72) * Math.PI) * 0.45;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - tail, y - tail * 0.34);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        requestAnimationFrame(drawG);
    })();
}

