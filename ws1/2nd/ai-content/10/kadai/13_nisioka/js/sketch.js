
/* =========================================
   BREATHE
   Interactive Typography
========================================= */

// =========================================
// DOM取得
// =========================================

const breatheText = document.getElementById('breatheText');
const breathText = document.getElementById('breathText');

const sensorValue = document.getElementById('sensorValue');
const sensorBar = document.getElementById('sensorBar');

const btnConnect = document.getElementById('btn-connect');

const shapes = document.querySelectorAll('.shape');
const statusDot = document.querySelector('.status-dot');

// =========================================
// 基本設定
// =========================================

const clamp = gsap.utils.clamp(0, 1);

const phrase = '近づくほど、世界が動き出す。';

let simValue = 0;
let currentValue = 0;

let currentMode = '';

const letters = [];

// =========================================
// 文字を一文字ずつ分解
// =========================================

breatheText.innerHTML = '';

[...phrase].forEach((char, index) => {

    const span = document.createElement('span');

    span.className = 'letter';
    span.textContent = char;

    breatheText.appendChild(span);

    letters.push({
        element: span,
        index: index
    });

});

// =========================================
// 文字を漂わせる
// 遠いときの演出
// =========================================

function startFloating() {

    letters.forEach((letter) => {

        const element = letter.element;

        // 前のアニメーションを停止
        gsap.killTweensOf(element);

        // ランダムな移動先
        const randomX = gsap.utils.random(-100, 100);
        const randomY = gsap.utils.random(-100, 100);
        const randomRotation = gsap.utils.random(-25, 25);

        // ふわふわ漂う
        gsap.to(element, {

            x: randomX,
            y: randomY,

            rotation: randomRotation,

            scale: gsap.utils.random(0.85, 1.15),

            duration: gsap.utils.random(2.5, 5),

            ease: 'sine.inOut',

            repeat: -1,
            yoyo: true,

            delay: gsap.utils.random(0, 1.5)

        });

    });

}

// =========================================
// 文字を少しずつ集める
// 中間距離の演出
// =========================================

function middleLetters() {

    letters.forEach((letter) => {

        const element = letter.element;

        gsap.killTweensOf(element);

        // 少しだけ散らばった位置に移動
        const randomX = gsap.utils.random(-20, 20);
        const randomY = gsap.utils.random(-20, 20);
        const randomRotation = gsap.utils.random(-8, 8);

        gsap.to(element, {

            x: randomX,
            y: randomY,

            rotation: randomRotation,

            scale: 1,

            duration: 1.2,

            ease: 'power2.out'

        });

    });

}

// =========================================
// 文字を整列させる
// 近いときの演出
// =========================================

function gatherLetters() {

    letters.forEach((letter, index) => {

        const element = letter.element;

        // 漂う動きを停止
        gsap.killTweensOf(element);

        // 元の位置へ戻す
        gsap.to(element, {

            x: 0,
            y: 0,

            rotation: 0,
            scale: 1,

            duration: 1.2,

            ease: 'elastic.out(1, 0.65)',

            delay: index * 0.025

        });

    });

}

// =========================================
// 状態の切り替え
// =========================================

function updateMode(value) {

    let nextMode = '';

    if (value < 0.3) {

        nextMode = 'FLOAT';

    } else if (value < 0.7) {

        nextMode = 'MIDDLE';

    } else {

        nextMode = 'GATHER';

    }

    // 状態が変わっていなければ何もしない
    if (nextMode === currentMode) return;

    currentMode = nextMode;

    // 演出を切り替える
    if (nextMode === 'FLOAT') {

        startFloating();

        breathText.textContent = 'RESTING';

    } else if (nextMode === 'MIDDLE') {

        middleLetters();

        breathText.textContent = 'INHALE';

    } else {

        gatherLetters();

        breathText.textContent = 'EXHALE';

    }

    // 状態表示アニメーション
    gsap.fromTo(
        breathText,
        {
            opacity: 0,
            y: 8
        },
        {
            opacity: 1,
            y: 0,
            duration: 0.5
        }
    );

    // ステータスランプ
    if (statusDot) {

        gsap.to(statusDot, {

            scale: nextMode === 'GATHER' ? 1.5 : 1,

            backgroundColor:
                nextMode === 'FLOAT' ? '#B69CFF' :
                    nextMode === 'MIDDLE' ? '#FFE66D' :
                        '#75F4D0',

            duration: 0.4

        });

    }

}

// =========================================
// 背景の図形を動かす
// =========================================

shapes.forEach((shape) => {

    gsap.to(shape, {

        x: gsap.utils.random(-30, 30),
        y: gsap.utils.random(-30, 30),

        rotation: gsap.utils.random(-20, 20),

        duration: gsap.utils.random(5, 9),

        repeat: -1,
        yoyo: true,

        ease: 'sine.inOut'

    });

});

// =========================================
// センサー接続ボタン
// =========================================

btnConnect.addEventListener('click', async () => {

    const connected = await Sensor.connect();

    if (connected && Sensor.isConnected) {

        btnConnect.style.display = 'none';

    }

});

// =========================================
// マウス操作で動作確認
// =========================================

window.addEventListener('mousemove', (event) => {

    // センサー接続中はマウス操作を無効化
    if (Sensor.isConnected) return;

    simValue = clamp(
        event.clientX / window.innerWidth
    );

});

// =========================================
// メインループ
// =========================================

function loop() {

    // センサーの値を更新
    if (Sensor.isConnected) {

        Sensor.update();

    }

    // センサーまたはマウスの値を取得
    const targetValue = Sensor.isConnected
        ? Sensor.value
        : simValue;

    // 滑らかに追従
    currentValue +=
        (targetValue - currentValue) * 0.06;

    const value = clamp(currentValue);

    // 状態を更新
    updateMode(value);

    // 文字全体の大きさ
    gsap.set(breatheText, {

        scale: 0.9 + value * 0.15

    });

    // 背景色を変化
    const backgroundColor = gsap.utils.interpolate(
        '#17152B',
        '#5B285C',
        value
    );

    document.body.style.backgroundColor = backgroundColor;

    // 背景の図形
    shapes.forEach((shape, index) => {

        gsap.set(shape, {

            scale: 1 + value * (0.3 + index * 0.08)

        });

    });

    // センサー数値
    sensorValue.textContent =
        `VALUE : ${value.toFixed(2)}`;

    // センサーバー
    sensorBar.style.width =
        `${value * 100}%`;

    requestAnimationFrame(loop);

}

// =========================================
// 最初の表示アニメーション
// =========================================

gsap.from('.main-content', {

    opacity: 0,
    y: 40,

    duration: 1.2,

    ease: 'power3.out'

});

// =========================================
// 起動
// =========================================

// 最初は文字が漂う
startFloating();

// メインループ開始
loop();
