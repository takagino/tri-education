const headlineEl = document.getElementById('headline');
const soundsEl = document.getElementById('sounds');
const btnConnect = document.getElementById('btn-connect');
const posterEl = document.querySelector('.poster');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// プリンも擬音も、同じ方法で一文字ずつ span に分割する。
function splitChars(line, className) {
    const text = line.textContent;
    line.textContent = '';
    const chars = [];
    for (const ch of text) {
        const span = document.createElement('span');
        span.className = className;
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.setAttribute('aria-hidden', 'true');
        line.appendChild(span);
        chars.push(span);
    }
    return chars;
}
const chars = splitChars(headlineEl, 'char');

// 距離による色の変化。弾む変形とは分けて上書きを避ける。
const squeeze = gsap.timeline({ paused: true });
squeeze.fromTo(chars, {
    color: '#ffd76d',
}, {
    color: '#ffbc50',
    duration: 1,
    ease: 'none',
}, 0)
    .fromTo('.pudding-glow', { scale: 0.8, backgroundColor: '#ffeabb' },
        { scale: 1.15, backgroundColor: '#ffdfa1', duration: 1, ease: 'none' }, 0);

const state = { target: 0, value: 0 };
let bounce;
let bounceLevel = 0;
let lastBounceTime = -Infinity;

function bouncePudding() {
    bounce?.kill();
    const power = 0.7 + state.target * 0.3;
    if (reducedMotion.matches) {
        sounds.forEach((sound) => {
            if (state.target >= sound.threshold) {
                sound.active = true;
                showSound(sound);
            }
        });
        return;
    }
    bounce = gsap.timeline();
    // プ → リ → ン。横には動かさず、0.16秒ずつ遅れて跳ねる。
    for (let i = 0; i < chars.length; i++) {
        const start = i * 0.16;
        bounce.to(chars[i], { scaleX: 1.08, scaleY: 0.88, yPercent: 3,
            rotation: 0, duration: 0.12, ease: 'power2.out' }, start)
            .to(chars[i], { scaleX: 0.94, scaleY: 1.14, yPercent: -17 * power,
                rotation: (i - 1) * 2, duration: 0.25, ease: 'power2.out' }, start + 0.12)
            .to(chars[i], { scaleX: 1, scaleY: 1, yPercent: 0, rotation: 0,
                duration: 1.35, ease: 'elastic.out(1, 0.34)' }, start + 0.37);
    }
    // 文字が跳ね上がる瞬間に擬音もぽんっと出す。
    sounds.forEach((sound, i) => {
        if (state.target < sound.threshold) return;
        bounce.call(() => {
            // 途中で手を離した場合は、遅れて擬音を出さない。
            if (state.target < sound.threshold - 0.06) return;
            sound.active = true;
            showSound(sound);
        }, [], 0.12 + i * 0.16);
    });
}
const words = ['ぷるん', 'ぽよん', 'ぷるぷる', 'とろ〜ん', 'ふるふる'];
const colors = ['#be7656', '#b97d22', '#bf7c8c', '#8b9870'];
// 大きくなったプリンとボタンを避けた四つのエリア。
const slots = gsap.utils.shuffle([
    { x: 25, y: 16 }, { x: 74, y: 18 },
    { x: 23, y: 84 }, { x: 75, y: 82 },
]);
let previousWord = -1;
const sounds = slots.map((slot, i) => {
    const el = document.createElement('p');
    el.className = 'sound';
    el.style.opacity = '0';
    soundsEl.appendChild(el);
    return { el, slot, chars: [], threshold: [0.16, 0.36, 0.59, 0.82][i], active: false };
});

function showSound(sound) {
    const { el, slot } = sound;
    const choices = words.map((_, i) => i).filter((i) => i !== previousWord);
    previousWord = gsap.utils.random(choices);
    gsap.killTweensOf(sound.chars);
    el.textContent = words[previousWord];
    sound.chars = splitChars(el, 'sound-char');
    el.style.left = `${slot.x + gsap.utils.random(-3, 3)}%`;
    el.style.top = `${slot.y + gsap.utils.random(-2, 2)}%`;
    el.style.color = gsap.utils.random(colors);
    gsap.killTweensOf(el);
    const pose = { xPercent: -50, yPercent: -50, y: 0, scale: 1, opacity: 1, rotation: gsap.utils.random(-15, 15) };
    gsap.set(el, { ...pose, rotation: reducedMotion.matches ? 0 : pose.rotation });
    if (reducedMotion.matches) {
        gsap.set(sound.chars, { y: 0, scale: 1, opacity: 1, rotation: 0 });
    } else {
        gsap.fromTo(sound.chars, { y: 10, scale: 0.2, opacity: 0, rotation: -8 },
            { y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.65,
                stagger: 0.045, ease: 'elastic.out(1, 0.5)' });
    }
}

function hideSound(sound) {
    gsap.killTweensOf(sound.chars);
    gsap.killTweensOf(sound.el);
    gsap.to(sound.el, { opacity: 0, scale: reducedMotion.matches ? 1 : 0.6,
        y: reducedMotion.matches ? 0 : -12, duration: reducedMotion.matches ? 0 : 0.25, ease: 'power2.out' });
}

function setEnergy(event) {
    if (!Sensor.isConnected) state.target = gsap.utils.clamp(0, 1, event.clientX / window.innerWidth);
}
posterEl.addEventListener('pointermove', setEnergy);
posterEl.addEventListener('pointerdown', setEnergy);
window.addEventListener('keydown', (event) => {
    if (Sensor.isConnected || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    state.target = gsap.utils.clamp(0, 1, state.target + (event.key === 'ArrowRight' ? 0.15 : -0.15));
});

reducedMotion.addEventListener('change', () => {
    bounce?.kill();
    gsap.set(chars, { scaleX: 1, scaleY: 1, yPercent: 0, rotation: 0 });
    sounds.forEach((sound) => {
        if (sound.active) showSound(sound);
        else hideSound(sound);
    });
});

let connecting = false;
let wasConnected = false;
btnConnect.addEventListener('click', async () => {
    if (connecting || Sensor.isConnected) return;
    connecting = true;
    btnConnect.disabled = true;
    btnConnect.textContent = '接続先を選択…';
    try {
        await Sensor.connect();
    } finally {
        Sensor.isConnected = false;
        connecting = false;
        btnConnect.disabled = false;
        btnConnect.textContent = 'Arduinoに接続';
    }
});

gsap.ticker.add((time, deltaTime) => {
    if (Sensor.isConnected) {
        Sensor.update();
        // 小さな入力にも反応しやすくする。センサー自体の測定範囲は変更しない。
        state.target = Math.pow(gsap.utils.clamp(0, 1, Sensor.value), 0.65);
    }
    // 近づいた時は素早く、離した時は約2秒かけて柔らかく戻る。
    const responseTime = state.target > state.value ? 100 : 750;
    state.value += (state.target - state.value) * (1 - Math.exp(-Math.min(deltaTime, 64) / responseTime));
    const strength = state.value;
    // 近づく動作だけで弾ませる。保持中や微小なノイズでは連打しない。
    if (state.target < bounceLevel - 0.1) bounceLevel = state.target;
    if (state.target - bounceLevel > 0.14 && time - lastBounceTime > 0.7) {
        bounceLevel = state.target;
        lastBounceTime = time;
        bouncePudding();
    }
    squeeze.progress(reducedMotion.matches ? 0 : strength);
    if (reducedMotion.matches) {
        gsap.set('.title-wrap', { scaleX: 1, scaleY: 1, rotation: 0, y: 0 });
    } else {
        // 全体は距離に応じた拡大だけ。弾みは各文字で順番につける。
        const size = 0.88 + strength * 0.2;
        gsap.set('.title-wrap', {
            scaleX: size, scaleY: size, rotation: 0, y: -strength * 6,
        });
    }
    // 出現は弾むタイムラインに同期。離した時だけゆっくり消す。
    sounds.forEach((sound) => {
        if (sound.active && strength < sound.threshold - 0.06) {
            sound.active = false;
            hideSound(sound);
        }
    });
    if (Sensor.isConnected !== wasConnected) {
        wasConnected = Sensor.isConnected;
        btnConnect.disabled = wasConnected || connecting;
        btnConnect.textContent = wasConnected ? 'Arduino 接続中' : 'Arduinoに接続';
    }
});
