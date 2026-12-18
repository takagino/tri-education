const headlineEl = document.getElementById('headline');
const subEl = document.getElementById('sub');
const hudEl = document.getElementById('hud');
const btnConnect = document.getElementById('btn-connect');

const phrases = ['CHEESE BURGER', 'HAMBARGER', 'BIG BURGER', 'MOUNTEN BURGER'];
let currentPhrase = headlineEl.textContent;
let tl;

let simValue = 0; // 未接続時のマウステスト値（0.0〜1.0）

window.addEventListener('mousemove', (e) => {
    simValue = e.clientX / window.innerWidth;
});

btnConnect.addEventListener('click', async () => {
    await Sensor.connect();
    if (Sensor.isConnected) {
        btnConnect.style.display = 'none';
    }
});

const palettes = [
    { background: '#fff4d6', text: '#a52a1a', sub: '#ef8d32', hud: '#7a291f' },
    { background: '#ffd56a', text: '#7b2d1f', sub: '#b83b36', hud: '#5b241b' },
    { background: '#f5a623', text: '#fff2c2', sub: '#fff7df', hud: '#8a3d18' },
    { background: '#fff8e7', text: '#d95d39', sub: '#8a9a5b', hud: '#66533a' },
    { background: '#e84a27', text: '#fff3b0', sub: '#ffe169', hud: '#6f2518' }
];

let paletteIndex = 0;
let isAligned = false;
let isGathering = false;

function applyPalette() {
    const palette = palettes[paletteIndex];

    gsap.to('body', {
        backgroundColor: palette.background,
        duration: 0.55,
        ease: 'power2.out'
    });
    gsap.to('.char', {
        color: palette.text,
        duration: 0.55,
        ease: 'power2.out'
    });
    gsap.to(subEl, {
        color: palette.sub,
        duration: 0.55
    });
    hudEl.style.color = palette.hud;
}

function setHeadline(text) {
    currentPhrase = text;
    headlineEl.replaceChildren();

    for (const ch of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.color = palettes[paletteIndex].text;
        headlineEl.appendChild(span);
    }

    if (tl) {
        tl.kill();
    }

    tl = gsap.timeline({ paused: true });
    tl.from('.char', {
        x: () => gsap.utils.random(-280, 280),
        y: () => gsap.utils.random(-180, 180),
        rotation: () => gsap.utils.random(-120, 120),
        scale: 0.6,
        opacity: 0.25,
        duration: 1.0,
        stagger: 0.04,
        ease: 'power2.out'
    })
        .to('.char', {
            scale: 1.12,
            duration: 0.5,
            stagger: 0.02
        })
        .fromTo(subEl,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5 }
        );
}

setHeadline(currentPhrase);
applyPalette();

// 2. センサー値（0.0〜1.0）でタイムラインの再生位置を直接コントロール！
function loop() {
    if (Sensor.isConnected) {
        Sensor.update();
    }
    const v = Sensor.isConnected ? Sensor.value : simValue;

    if (!isGathering && v >= 0.55) {
        isGathering = true;
        const choices = phrases.filter((phrase) => phrase !== currentPhrase);
        const nextPhrase = choices[Math.floor(Math.random() * choices.length)];
        setHeadline(nextPhrase);
    }

    const progress = gsap.utils.clamp(0, 1, (v - 0.55) / (0.82 - 0.55));
    tl.progress(progress);

    // 0.0（遠い）では細く、1.0（近い）では太く連続変形する
    const weight = Math.round(200 + v * 500);
    gsap.set(document.documentElement, {
        '--weight': weight
    });
    gsap.set('.char', {
        fontWeight: weight,
        fontVariationSettings: `"wght" ${weight}`
    });

    if (v >= 0.82 && !isAligned) {
        isAligned = true;
        paletteIndex = (paletteIndex + 1) % palettes.length;
        applyPalette();
    } else if (v < 0.55) {
        isAligned = false;
    }
    if (v < 0.45) {
        isGathering = false;
    }

    if (Sensor.isConnected) {
        hudEl.textContent = `Arduino接続中 | Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`;
    } else {
        hudEl.textContent = `マウス横移動でテスト中 (${v.toFixed(2)}) | 右下のボタンでArduino接続`;
    }

    requestAnimationFrame(loop);
}

loop();