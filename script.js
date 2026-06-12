/**
 * [AI-CONTEXT]
 * This is the core orchestrator (script.js).
 * It handles the global utilities ($, sleep, typeText), custom cursor, scrolling, audio playback,
 * background global particles, and the intersection observers that trigger features.
 * Scene-specific logic (Constellation, Cake, Galaxy) has been extracted to scenes.js for modularity.
 * The EmailJS logic is located in the finalBtn event listener.
 */
/* ═══════════════════════════════════════════════════════════
   UTILITIES
═══════════════════════════════════════════════════════════ */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionFactor = prefersReducedMotion ? 0.45 : 1;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function typeText(el, text, base = 45) {
    el.innerHTML = '';
    const cur = document.createElement('span');
    cur.className = 'cursor-blink';
    el.appendChild(cur);
    for (const ch of text) {
        cur.insertAdjacentText('beforebegin', ch);
        const delay = base + Math.random() * 40 + (/[.,!?]/.test(ch) ? 250 : 0);
        await sleep(delay);
    }
}


/* ═══════════════════════════════════════════════════════════
   CUSTOM CURSOR — desktop (pointer:fine) only
═══════════════════════════════════════════════════════════ */
const isPointer = window.matchMedia('(pointer:fine)').matches;
if (isPointer && !prefersReducedMotion) {
    document.body.classList.add('custom-cursor-active');
    const ring = $('#cursor-ring');
    const dot = $('#cursor-dot');
    let mx = -200, my = -200;

    document.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        dot.style.left = mx + 'px';
        dot.style.top = my + 'px';
    });

    // Smooth ring lag
    ; (function animateCursor() {
        const rx = parseFloat(ring.style.left || '-200');
        const ry = parseFloat(ring.style.top || '-200');
        ring.style.left = rx + (mx - rx) * 0.14 + 'px';
        ring.style.top = ry + (my - ry) * 0.14 + 'px';
        requestAnimationFrame(animateCursor);
    })();

    document.querySelectorAll('button, a, .memory-card').forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
} else {
    $('#cursor-ring')?.remove();
    $('#cursor-dot')?.remove();
}

/* ═══════════════════════════════════════════════════════════
   SCROLL PROGRESS
═══════════════════════════════════════════════════════════ */
const scrollBar = $('#scroll-bar');
window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const p = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    scrollBar.style.width = (Math.min(Math.max(p, 0), 1) * 100) + '%';
}, { passive: true });

/* ═══════════════════════════════════════════════════════════
   MUSIC
═══════════════════════════════════════════════════════════ */
const music = $('#bg-music');
const musicBtn = $('#music-btn');
const bars = $('#music-bars');
const musicLabel = musicBtn.querySelector('.music-label');
let playing = false;

function updateMusicButton() {
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    musicLabel.textContent = playing ? 'Pause Music' : 'Play Music';
}

music.addEventListener('error', () => {
    console.warn('Audio failed to load:', music.error && music.error.code);
    musicBtn.setAttribute('aria-label', 'Music failed to load');
});

musicBtn.addEventListener('click', async () => {
    if (playing) {
        music.pause();
        playing = false;
        bars.classList.add('paused');
        updateMusicButton();
    } else {
        try {
            await music.play();
            playing = true;
            bars.classList.remove('paused');
            updateMusicButton();
        } catch (e) {
            console.warn('Audio blocked:', e);
            playing = false;
            bars.classList.add('paused');
            updateMusicButton();
        }
    }
});

/* ═══════════════════════════════════════════════════════════
   GLOBAL PARTICLES
═══════════════════════════════════════════════════════════ */
const bgCanvas = $('#global-particles');
const bgCtx = bgCanvas.getContext('2d');
let W, H;

let bgDpr = 1;
function resizeBg() {
    bgDpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    bgCanvas.width = W * bgDpr;
    bgCanvas.height = H * bgDpr;
}
resizeBg();
window.addEventListener('resize', resizeBg, { passive: true });

const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
const PARTICLES = Array.from({ length: isMobile ? 50 : 120 }, () => ({
    x: Math.random(),  // stored as fraction [0,1]
    y: Math.random(),
    r: Math.random() * 1.6 + 0.2,
    vx: (Math.random() - 0.5) * 0.0003,
    vy: (Math.random() - 0.5) * 0.0003,
    alpha: Math.random() * 0.5 + 0.1,
    gold: Math.random() > 0.7,
}));

; (function drawBg() {
    if (document.body.classList.contains('galaxy-open')) return;
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    for (const p of PARTICLES) {
        if (!prefersReducedMotion) {
            p.x += p.vx; p.y += p.vy;
        }
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
        bgCtx.beginPath();
        bgCtx.arc(p.x * bgCanvas.width, p.y * bgCanvas.height, p.r * bgDpr, 0, Math.PI * 2);
        bgCtx.fillStyle = p.gold
            ? `rgba(245,200,66,${p.alpha})`
            : `rgba(196,160,255,${p.alpha})`;
        bgCtx.fill();
    }
    if (!prefersReducedMotion) {
        requestAnimationFrame(drawBg);
    }
})();

/* ═══════════════════════════════════════════════════════════
   DRAG-SCROLL for timeline
═══════════════════════════════════════════════════════════ */
const timeline = $('#timeline');
if (timeline) {
    let isDown = false, startX = 0, scrollLeft = 0;

    timeline.addEventListener('pointerdown', e => {
        isDown = true;
        startX = e.clientX;
        scrollLeft = timeline.scrollLeft;
        timeline.classList.add('dragging');
        timeline.setPointerCapture(e.pointerId);
    });

    const stopDrag = e => {
        if (!isDown) return;
        isDown = false;
        timeline.classList.remove('dragging');
        if (timeline.hasPointerCapture(e.pointerId)) {
            timeline.releasePointerCapture(e.pointerId);
        }
    };

    timeline.addEventListener('pointerup', stopDrag);
    timeline.addEventListener('pointercancel', stopDrag);
    timeline.addEventListener('lostpointercapture', () => {
        isDown = false;
        timeline.classList.remove('dragging');
    });

    timeline.addEventListener('pointermove', e => {
        if (!isDown) return;
        e.preventDefault();
        timeline.scrollLeft = scrollLeft - (e.clientX - startX);
    });
}

/* ═══════════════════════════════════════════════════════════
   INTERSECTION OBSERVER — fade-up
═══════════════════════════════════════════════════════════ */
const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

/* ═══════════════════════════════════════════════════════════
   INTRO SEQUENCE
═══════════════════════════════════════════════════════════ */
const introTextEl = $('#intro-text');
const enterBtn = $('#enter-btn');
const introScene = $('#intro-scene');
const mainContent = $('#main-content');

const sentences = [
    'Some people become memories…',
    'But you became something softer than that.',
    'Happy Birthday, Ereny.'
];

async function runIntro() {
    await sleep(600 * motionFactor);
    for (let i = 0; i < sentences.length; i++) {
        introTextEl.style.opacity = '1';
        await typeText(introTextEl, sentences[i], 75 * motionFactor);
        await sleep(1600 * motionFactor);
        if (i < sentences.length - 1) {
            introTextEl.style.transition = 'opacity 0.7s';
            introTextEl.style.opacity = '0';
            await sleep(800 * motionFactor);
            introTextEl.innerHTML = '';
            introTextEl.style.transition = '';
        }
    }
    // Remove blinking cursor after last sentence
    const cur = introTextEl.querySelector('.cursor-blink');
    if (cur) cur.style.animation = 'none';

    enterBtn.classList.add('visible');
}
runIntro();

enterBtn.addEventListener('click', () => {
    // Autoplay music
    if (!playing && music) {
        music.play().then(() => {
            playing = true;
            if (bars) bars.classList.remove('paused');
            updateMusicButton();
        }).catch(err => {
            console.warn('Music autoplay failed:', err);
        });
    }
    introScene.classList.add('exiting');
    setTimeout(() => {
        introScene.style.display = 'none';
        mainContent.style.display = 'block';
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                mainContent.style.opacity = '1';
                initMain();
            });
        });
    }, 1900);
});

/* ═══════════════════════════════════════════════════════════
   MAIN INIT — called once after intro
═══════════════════════════════════════════════════════════ */
function initMain() {
    // Attach fade-up observers
    $$('.fade-up').forEach(el => fadeObserver.observe(el));

    initFlower();
    initConstellation();
    initLetterObserver();
    initCake();
}

/* ─── FLOWER ─── */
function initFlower() {
    const hub = $('#flower-petals');
    const PETALS = 13;   // odd count gives a more natural look
    if (hub.dataset.ready === 'true') return;
    hub.dataset.ready = 'true';

    for (let i = 0; i < PETALS; i++) {
        const p = document.createElement('div');
        p.className = 'petal';
        const angle = (i / PETALS) * 360;
        p.style.transform = `rotate(${angle}deg) scale(0)`;
        hub.appendChild(p);
    }

    const flowerObs = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        flowerObs.disconnect();

        $('#flower-stem').style.height = '190px';

        setTimeout(() => {
            const petals = hub.querySelectorAll('.petal');
            petals.forEach((p, i) => {
                const angle = (i / PETALS) * 360;
                setTimeout(() => {
                    p.style.opacity = '0.88';
                    p.style.transform = `rotate(${angle}deg) scale(1)`;
                }, i * 70);
            });

            setTimeout(() => {
                $('#flower-center').style.opacity = '1';
            }, PETALS * 70 + 300);

        }, 2100);

    }, { threshold: 0.3 });
    flowerObs.observe($('#flower-area'));
}


/* ─── FINAL BUTTON ─── */
const finalBtn = $('#final-btn');
let galaxyStarted = false;

finalBtn.addEventListener('click', async () => {
    console.log('🎯 Final button clicked - starting email process');

    if (galaxyStarted) {
        console.log('Already started');
        return;
    }
    galaxyStarted = true;
    finalBtn.disabled = true;

    // --- EMAILJS: Send Email Automatically ---
    try {
        // 1. Initialize EmailJS with your Public Key
        emailjs.init(window.ENV?.EMAILJS_PUBLIC_KEY || "cfMTxySIzpMhtyY5H");

        const templateParams = {
            to_name: "إيريني",
            message: "كل سنة وانتي طيبة وبخير دايماً يا إيريني. حبيت أعملك الهدية البسيطة دي عشان تفكرك بيا وتكون ذكرى حلوة بينا. يارب أشوفك دايماً مبسوطة وأحسن حد في الدنيا، ومبسوط اننا عرفنا بعض 🥹❤️",
            // 2. Target email address
            to_email: window.ENV?.TARGET_EMAIL || "erenyemadibrahim@gmail.com"
        };

        // 3. Send email using your Service ID and Template ID
        emailjs.send(window.ENV?.EMAILJS_SERVICE_ID || "service_8kbd9x4", window.ENV?.EMAILJS_TEMPLATE_ID || "template_8nkakxk", templateParams)
            .then(() => {
                console.log('💌 Email sent successfully!');
            })
            .catch((error) => {
                console.error('Failed to send email:', error);
            });
    } catch (err) {
        console.error('EmailJS error:', err);
    }
    // -------------------------------------------

    console.log('🌌 Starting Galaxy scene');
    const scene = $('#galaxy-scene');
    scene.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    document.body.classList.add('galaxy-open');

    initGalaxy();

    // Force reflow so the browser registers display: flex before opacity transitions to 1
    void scene.offsetWidth;
    scene.classList.add('visible');

    // Text sequence
    await sleep(1500);
    const gl1 = $('#gl-1'); gl1.classList.add('visible');

    await sleep(2800);
    gl1.classList.remove('visible');

    // Hide gl1 after its 1.45s transition ends so it doesn't occupy
    // layout space and push gl2/gl3 off-center
    setTimeout(() => { gl1.style.display = 'none'; }, 1500);

    await sleep(1600);
    const gl2 = $('#gl-2'); gl2.style.display = 'block';
    await sleep(60);
    gl2.classList.add('visible');

    await sleep(1700);
    const gl3 = $('#gl-3'); gl3.style.display = 'block';
    await sleep(60);
    gl3.classList.add('visible');
});

/* ═══════════════════════════════════════════════════════════
   AUDIO VOLUME & COUNTDOWN
═══════════════════════════════════════════════════════════ */
const volSlider = $('#volume-slider');
if (volSlider && music) {
    music.volume = volSlider.value;
    volSlider.addEventListener('input', (e) => {
        music.volume = e.target.value;
    });
}

function initCountdown() {
    // Set target to next occurrence of June 10 (Ereny's birthday)
    const now2 = new Date();
    const targetDate = new Date(now2.getFullYear(), 5, 10, 0, 0, 0); // June 10
    if (targetDate <= now2) {
        targetDate.setFullYear(now2.getFullYear() + 1); // push to next year if passed
    }

    const elDays = $('#cd-days'), elHours = $('#cd-hours'), elMins = $('#cd-mins'), elSecs = $('#cd-secs');
    if (!elDays) return;

    function update() {
        const now = new Date();
        const diff = targetDate - now;
        if (diff <= 0) return;

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);

        function setIfChanged(el, val) {
            const str = val.toString().padStart(2, '0');
            if (el.textContent !== str) {
                el.style.transform = 'scale(1.15)';
                el.style.transition = 'transform 0.15s ease';
                el.textContent = str;
                setTimeout(() => { el.style.transform = ''; }, 150);
            }
        }
        setIfChanged(elDays, d);
        setIfChanged(elHours, h);
        setIfChanged(elMins, m);
        setIfChanged(elSecs, s);
    }
    setInterval(update, 1000);
    update();
}
initCountdown();
