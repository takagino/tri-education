const headlineEl = document.getElementById('headline');
const subEl = document.getElementById('sub');
const hudEl = document.getElementById('hud');
const btnConnect = document.getElementById('btn-connect');
// ======================================
// 文字を1文字ずつ分割
// ======================================
const text = headlineEl.textContent;
headlineEl.innerHTML = '';
for (const ch of text) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    headlineEl.appendChild(span);
}
// ======================================
// メインアニメーション
// ======================================
const tl = gsap.timeline({ paused: true });
// STEP A：文字が奥から飛び出して集まる
tl.from('.char', {
    x: () => gsap.utils.random(-350, 350),
    y: () => gsap.utils.random(-220, 220),
    z: () => gsap.utils.random(-500, 500),
    rotationX: () => gsap.utils.random(-120, 120),
    rotationY: () => gsap.utils.random(-120, 120),
    rotationZ: () => gsap.utils.random(-90, 90),
    scale: 0.1,
    opacity: 0,
    filter: 'blur(20px)',
    duration: 1.5,
    stagger: 0.07,
    ease: 'power4.out'
})
    // STEP B：文字が白く発光
    .to('.char', {
        color: '#ffffff',
        scale: 1.1,
        textShadow: `
        0 0 10px rgba(255,255,255,1),
        0 0 25px rgba(255,255,255,0.8),
        0 0 50px rgba(255,255,255,0.4)
    `,
        duration: 0.7,
        stagger: 0.04,
        ease: 'power2.out'
    })
    // STEP C：上部ラベルが現れる
    .to('.top-label', {
        opacity: 1,
        y: -5,
        duration: 0.7,
        ease: 'power2.out'
    }, '-=0.2')
    // STEP D：サブタイトルが下から浮かび上がる
    .fromTo(subEl,
        {
            y: 40,
            opacity: 0,
            filter: 'blur(10px)'
        },
        {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1,
            ease: 'power3.out'
        }
    );
// ======================================
// ① 背景の光
// ======================================
gsap.to('.background-glow', {
    scale: 1.5,
    opacity: 0.5,
    duration: 5,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});
// ======================================
// ② 円形リングの回転
// ======================================
gsap.to('.ring-1', {
    rotation: 360,
    duration: 35,
    repeat: -1,
    ease: 'none'
});
gsap.to('.ring-2', {
    rotation: -360,
    duration: 55,
    repeat: -1,
    ease: 'none'
});
gsap.to('.ring-3', {
    rotation: 360,
    duration: 75,
    repeat: -1,
    ease: 'none'
});
// ======================================
// ③ 浮遊する粒子
// ======================================
for (let i = 0; i < 45; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = gsap.utils.random(1, 3);
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.opacity = 0;
    document.body.appendChild(particle);
    gsap.to(particle, {
        y: gsap.utils.random(-150, -350),
        x: gsap.utils.random(-60, 60),
        opacity: gsap.utils.random(0.2, 0.8),
        duration: gsap.utils.random(5, 12),
        repeat: -1,
        yoyo: true,
        delay: Math.random() * 5,
        ease: 'sine.inOut'
    });
}
// ======================================
// ④ 横切るスキャンライン
// ======================================
gsap.to('.scan-line', {
    top: '100%',
    opacity: 0.8,
    duration: 3,
    repeat: -1,
    repeatDelay: 2,
    ease: 'none'
});
// ======================================
// ⑤ 四隅の装飾
// ======================================
gsap.to('.corner', {
    opacity: 0.25,
    duration: 2,
    repeat: -1,
    yoyo: true,
    stagger: 0.5,
    ease: 'sine.inOut'
});
// ======================================
// ⑥ 左右のライン
// ======================================
gsap.fromTo('.line',
    {
        scaleX: 0,
        opacity: 0
    },
    {
        scaleX: 1,
        opacity: 1,
        duration: 2,
        repeat: -1,
        yoyo: true,
        stagger: 0.5,
        ease: 'sine.inOut'
    }
);
// ======================================
// ⑦ 下部ラベル
// ======================================
gsap.to('.bottom-label', {
    opacity: 0.8,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});
// ======================================
// ⑧ 完成した文字が呼吸する
// ======================================
gsap.to('.headline', {
    scale: 1.015,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: 2
});
// ======================================
// ⑨ サブタイトルがゆっくり光る
// ======================================
gsap.to('.sub', {
    textShadow: '0 0 15px rgba(255,255,255,0.3)',
    duration: 2.5,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});
// ======================================
// Arduino・マウス操作
// ======================================
let simValue = 0;
// マウス横移動でテスト
window.addEventListener('mousemove', (e) => {
    simValue = e.clientX / window.innerWidth;
});
// Arduino接続
btnConnect.addEventListener('click', async () => {
    try {
        await Sensor.connect();
        if (Sensor.isConnected) {
            btnConnect.style.display = 'none';
        }
    } catch (error) {
        console.error('Arduino接続エラー:', error);
    }
});
// ======================================
// センサー値でアニメーションを操作
// ======================================
function loop() {
    if (Sensor.isConnected) {
        Sensor.update();
    }
    const v = Sensor.isConnected ? Sensor.value : simValue;
    tl.progress(v);
    if (Sensor.isConnected) {
        hudEl.textContent =
            `Arduino接続中 | Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`;
    } else {
        hudEl.textContent =
            `マウス横移動でテスト中 (${v.toFixed(2)}) | 右下のボタンでArduino接続`;
    }
    requestAnimationFrame(loop);
}
loop();