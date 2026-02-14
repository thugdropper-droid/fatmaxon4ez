/* ========== STATE ========== */
let cur = 1;
const P = {};
const TOTAL = 8;

document.addEventListener('DOMContentLoaded', () => {
    for (let i = 1; i <= TOTAL; i++) P[i] = document.getElementById('page' + i);
    initPage1();
    initPage2();
    initPage3();
    initPage6();
    initPage7();
    spawnHearts();
});

/* ========== PAGE SWITCH ========== */
function go(n) {
    if (n < 1 || n > TOTAL) return;
    const prev = P[cur], next = P[n];
    if (!prev || !next) return;
    prev.style.opacity = '0';
    setTimeout(() => {
        prev.classList.remove('active');
        prev.style.display = 'none';
        prev.style.opacity = '';
        next.style.display = 'flex';
        next.style.opacity = '0';
        next.classList.add('active');
        requestAnimationFrame(() => next.style.opacity = '1');
        cur = n;
        spawnHearts();
        if (n === 4) setTimeout(() => go(5), 2200);
        if (n === 5) runMedia();
    }, 500);
}

/* ========== FLOATING EMOJI ========== */
function spawnHearts() {
    // Disabled - using pure background now
}

/* ========== PAGE 1 — NAME ========== */
const names = ['Фатимы','Фатимахона','Фатэмчэка','Фатмахонэса','Узбекихона','Сисяхона <3'];
let ni = 0, dragging = false, startY = 0, scrollY = 0, animLock = false, scrollCooldown = false;

function initPage1() {
    const d = document.getElementById('nameDisplay');
    if (!d) return;
    d.textContent = names[0];

    d.addEventListener('touchstart', e => { dragging = true; startY = e.touches[0].clientY; scrollY = 0; }, { passive: true });
    d.addEventListener('touchmove', e => {
        if (!dragging) return;
        const diff = startY - e.touches[0].clientY;
        scrollY = diff;
        d.style.opacity = 1 - Math.min(Math.abs(diff) / 60, 1) * .6;
        d.style.transform = `translateY(${-diff * .3}px)`;
    }, { passive: true });
    d.addEventListener('touchend', () => {
        if (!dragging) return; dragging = false;
        if (Math.abs(scrollY) > 30) {
            ni = (ni + (scrollY > 0 ? 1 : -1) + names.length) % names.length;
        }
        d.style.transition = 'opacity .3s,transform .3s';
        d.style.opacity = '1'; d.style.transform = 'translateY(0)';
        d.textContent = names[ni];
        setTimeout(() => {
            d.style.transition = '';
            // Check if at end, go to next page
            if (ni === names.length - 1) {
                setTimeout(() => go(2), 1000);
            }
        }, 300);
    });

    d.addEventListener('wheel', e => {
        e.preventDefault();
        if (animLock || scrollCooldown) return;
        
        scrollCooldown = true;
        setTimeout(() => scrollCooldown = false, 800);
        
        animLock = true;
        const dir = e.deltaY > 0 ? 1 : -1;
        ni = (ni + dir + names.length) % names.length;
        d.style.transition = 'opacity .25s,transform .25s';
        d.style.opacity = '0'; d.style.transform = `translateY(${-dir * 18}px)`;
        setTimeout(() => {
            d.textContent = names[ni];
            d.style.transform = `translateY(${dir * 18}px)`;
            requestAnimationFrame(() => { d.style.opacity = '1'; d.style.transform = 'translateY(0)'; });
            setTimeout(() => {
                d.style.transition = '';
                animLock = false;
                // Check if at end, go to next page
                if (ni === names.length - 1) {
                    setTimeout(() => go(2), 1000);
                }
            }, 280);
        }, 250);
    }, { passive: false });
}

/* ========== PAGE 2 — SLIDER ========== */
const msgs = [
    { at: 14, t: 'Ты прикл ;)' },
    { at: 28, t: 'Втюрился...' },
    { at: 42, t: 'Тащусь с тебя!' },
    { at: 57, t: 'Ты моя мразььь!' },
    { at: 71, t: 'Жинька походу....' },
    { at: 85, t: 'Люблю пиздец!!!' },
    { at: 100, t: 'ТЫ ЧТО ЗА ВЫШЕДШИЙ БЕС!!! 🧎🧎' },
];
const FINAL = 'ТЫ ЧТО ЗА ВЫШЕДШИЙ БЕС!!! 🧎🧎';
let meterDrag = false, meterVal = 0, overflow = false;

function initPage2() {
    const wrap = document.getElementById('meterWrap');
    const track = document.getElementById('meterTrack');
    const fill = document.getElementById('meterFill');
    const thumb = document.getElementById('meterThumb');
    const label = document.getElementById('meterLabel');
    if (!wrap) return;

    function render() {
        const tw = track.offsetWidth;
        if (meterVal <= 100) {
            const px = (meterVal / 100) * tw;
            fill.style.width = px + 'px';
            thumb.style.left = px + 'px';
            track.classList.remove('fat');
            thumb.classList.remove('fat');
            label.classList.remove('final');
            overflow = false;
            let m = msgs[0].t;
            for (const o of msgs) { if (meterVal <= o.at) { m = o.t; break; } }
            label.textContent = m;
        } else {
            const extra = ((meterVal - 100) / 100) * tw;
            fill.style.width = (tw + extra) + 'px';
            thumb.style.left = (tw + extra) + 'px';
            track.classList.add('fat');
            thumb.classList.add('fat');
            label.textContent = FINAL;
            label.classList.add('final');
            overflow = true;
        }
    }

    function move(cx) {
        const r = track.getBoundingClientRect();
        const rel = cx - r.left;
        const maxPx = window.innerWidth - r.left - 10;
        const clamped = Math.max(0, Math.min(rel, maxPx));
        meterVal = (clamped / r.width) * 100;
        render();
    }

    function end() {
        if (!meterDrag) return;
        meterDrag = false;
        if (overflow) setTimeout(() => go(3), 600);
    }

    wrap.addEventListener('mousedown', e => { meterDrag = true; move(e.clientX); });
    wrap.addEventListener('touchstart', e => { meterDrag = true; move(e.touches[0].clientX); }, { passive: true });
    document.addEventListener('mousemove', e => { if (meterDrag) move(e.clientX); });
    document.addEventListener('touchmove', e => { if (meterDrag) move(e.touches[0].clientX); }, { passive: true });
    document.addEventListener('mouseup', end);
    document.addEventListener('touchend', end);
}

/* ========== PAGE 3 — ESCAPE ========== */
function initPage3() {
    const y = document.getElementById('yesBtn2');
    const n = document.getElementById('noBtn2');
    const s = document.getElementById('page2ContinueBtn');

    function flee(btn) {
        // Calculate safe area (leaving margins from edges)
        const margin = 40; // Pixels from edge
        const bottomMargin = 120; // Extra space at bottom for secret button
        const mx = window.innerWidth - btn.offsetWidth - margin * 2;
        const my = window.innerHeight - btn.offsetHeight - margin - bottomMargin;
        
        btn.style.position = 'absolute';
        btn.style.left = (margin + Math.random() * mx) + 'px';
        btn.style.top = (margin + Math.random() * my) + 'px';
    }

    if (y) { 
        y.style.position = 'static';
        y.addEventListener('click', () => flee(y)); 
        y.addEventListener('touchstart', e => { e.preventDefault(); flee(y); }, { passive: false }); 
    }
    if (n) { 
        n.style.position = 'static';
        n.addEventListener('click', () => flee(n)); 
        n.addEventListener('touchstart', e => { e.preventDefault(); flee(n); }, { passive: false }); 
    }
    if (s) {
        const fire = () => { s.classList.add('pressed'); boom(s, ['💘','❤️','💕','✨','😇','🙏','💗']); setTimeout(() => go(4), 600); };
        s.addEventListener('click', fire);
        s.addEventListener('touchstart', e => { e.preventDefault(); fire(); }, { passive: false });
    }
}

/* ========== PAGE 5 — MEDIA ========== */
const vids = ['public/videos/IMG_1633.MP4','public/videos/IMG_1624.MP4','public/videos/IMG_6272.MP4','public/videos/IMG_1977.MP4'];
const pics = ['public/photos/photo1.png','public/photos/photo2.png','public/photos/photo3.png','public/photos/photo4.png','public/photos/photo5.png','public/photos/photo6.png','public/photos/photo7.png','public/photos/photo8.png','public/photos/photo9.png','public/photos/photo10.png','public/photos/photo11.png','public/photos/photo12.png'];

function shuf(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=~~(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]} return b; }

function runMedia() {
    const stage = document.getElementById('media-container');
    if (!stage) return; stage.innerHTML = '';
    const v = shuf(vids), p = shuf(pics);
    let vi = 0, pi = 0;

    function next() {
        if (vi < v.length) {
            playV(v[vi], () => { vi++;
                const n = Math.min(2 + ~~(Math.random() * 2), p.length - pi);
                n > 0 ? showP(p.slice(pi, pi + n), () => { pi += n; next(); }) : next();
            });
        } else if (pi < p.length) {
            const n = Math.min(3, p.length - pi);
            showP(p.slice(pi, pi + n), () => { pi += n; next(); });
        } else setTimeout(() => go(6), 800);
    }

    function playV(src, cb) {
        const el = document.createElement('video');
        el.src = src; el.autoplay = true; el.playsInline = true; el.muted = false;
        el.style.position = 'relative'; el.style.zIndex = '20';
        stage.appendChild(el);
        el.addEventListener('ended', () => { el.remove(); cb(); });
        el.addEventListener('error', () => { el.remove(); cb(); });
        el.play().catch(() => { el.muted = true; el.play().catch(() => { el.remove(); cb(); }); });
    }

    function showP(srcs, cb) {
        let done = 0;
        srcs.forEach((s, i) => {
            setTimeout(() => {
                const img = document.createElement('img');
                img.src = s; img.className = 'photo-item';
                const ox = (Math.random() - .5) * 140, oy = (Math.random() - .5) * 120, rot = (Math.random() - .5) * 22;
                img.style.left = `calc(50% - 140px + ${ox}px)`;
                img.style.top = `calc(50% - 190px + ${oy}px)`;
                img.style.transform = `rotate(${rot}deg) scale(.9)`;
                stage.appendChild(img);
                requestAnimationFrame(() => { img.classList.add('visible'); img.style.transform = `rotate(${rot}deg) scale(1)`; });
                if (++done === srcs.length) setTimeout(cb, 1400);
            }, i * 500);
        });
    }
    next();
}

/* ========== PAGE 6 — VALENTINE ========== */
function initPage6() {
    const y = document.getElementById('valentineYesBtn');
    const n = document.getElementById('valentineNoBtn');
    if (y) {
        y.style.left = 'calc(50% - 140px)'; y.style.top = '58%';
        y.addEventListener('click', () => { boom(y, ['❤️','💕','🎉','💖','✨']); setTimeout(() => go(7), 800); });
    }
    if (n) {
        n.style.left = 'calc(50% + 30px)'; n.style.top = '58%';
        const flee = () => { boom(n, ['😂']); const w = window.innerWidth-n.offsetWidth-16, h = window.innerHeight-n.offsetHeight-16; n.style.left = Math.max(8,Math.random()*w)+'px'; n.style.top = Math.max(8,Math.random()*h)+'px'; };
        n.addEventListener('click', flee);
        n.addEventListener('touchstart', e => { e.preventDefault(); flee(); }, { passive: false });
    }
}

/* ========== PAGE 7 — FINALE ========== */
function initPage7() {
    const btn = document.getElementById('finaleBtn');
    const p7 = document.getElementById('page7');
    if (!btn || !p7) return;

    new MutationObserver(() => {
        if (p7.classList.contains('active')) {
            setTimeout(() => {
                btn.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
                btn.style.transform = 'translateY(0)';
            }, 5000);
        }
    }).observe(p7, { attributes: true, attributeFilter: ['class'] });

    btn.addEventListener('click', () => go(8));
}

/* ========== EMOJI EXPLOSION ========== */
function boom(el, emojis) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 20; i++) {
        const s = document.createElement('span');
        s.className = 'emoji-pop';
        s.textContent = emojis[~~(Math.random() * emojis.length)];
        s.style.left = cx + 'px'; s.style.top = cy + 'px';
        s.style.setProperty('--tx', (Math.random() - .5) * 300 + 'px');
        s.style.setProperty('--ty', (Math.random() - .5) * 300 + 'px');
        s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1200);
    }
}
