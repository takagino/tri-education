const infoEl = document.getElementById('info');
const guideEl = document.getElementById('guide');

// キープ判定の設定（必要に応じて調整）
const HOLD_DURATION_MS = 1000; // 同じ場所でキープし続ける時間（ミリ秒）
const MOVE_THRESHOLD = 0.03;   // 「動いた」とみなす変化量（0.0〜1.0基準）

const holdSecondsText = (HOLD_DURATION_MS / 1000).toFixed(1).replace(/\.0$/, '');

function updateGuideText() {
    if (!guideEl) return;
    if (!Sensor.isConnected) {
        guideEl.textContent = `画面をクリックしてArduinoに接続 → 距離で太さが変化、同じ位置で${holdSecondsText}秒キープすると色がランダムに変わります！`;
    } else {
        guideEl.textContent = `手を近づけたり離したりして太さを変えよう！同じ位置で${holdSecondsText}秒キープすると色がランダムに変わります`;
    }
}

updateGuideText();

let anchorValue = 0;
let holdStartTime = null;
let colorChangedInCurrentHold = false;

// 暗い背景（#111827）でも見やすい明るいランダム色を生成（HSL）
function getRandomBrightColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 85%, 68%)`;
}

function applyRandomColor() {
    const nextColor = getRandomBrightColor();
    gsap.to(document.documentElement, {
        '--text-color': nextColor,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
    });
    return nextColor;
}

// 画面クリックでArduinoに接続
window.addEventListener('click', async () => {
    if (!Sensor.isConnected) {
        await Sensor.connect();
        updateGuideText();
    }
});

// 字間と傾きは固定
gsap.set(document.documentElement, {
    '--tracking': '0.02em',
    '--skew': '0deg'
});

function animate(now) {
    requestAnimationFrame(animate);

    if (!Sensor.isConnected) return;

    Sensor.update();
    const nx = Sensor.value; // 0.0 〜 1.0

    // 1. 距離で太さ（100〜900）を更新
    const weight = Math.round(100 + nx * 800);
    gsap.to(document.documentElement, {
        '--weight': weight,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto'
    });

    // 2. 同じ場所でキープし続けているか判定
    if (holdStartTime === null) {
        anchorValue = nx;
        holdStartTime = now;
        colorChangedInCurrentHold = false;
    }

    const diffFromAnchor = Math.abs(nx - anchorValue);
    let statusText = 'キープ中...';

    if (diffFromAnchor > MOVE_THRESHOLD) {
        // 手を動かしたのでリセット
        anchorValue = nx;
        holdStartTime = now;
        colorChangedInCurrentHold = false;
        statusText = '移動中';
    } else {
        const elapsed = now - holdStartTime;
        const progress = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));

        if (!colorChangedInCurrentHold && elapsed >= HOLD_DURATION_MS) {
            applyRandomColor();
            colorChangedInCurrentHold = true;
            statusText = '色変更完了！';
        } else if (colorChangedInCurrentHold) {
            statusText = 'キープ中（色変更済み）';
        } else {
            statusText = `キープ中 ${progress}%`;
        }
    }

    infoEl.textContent = `距離: ${nx.toFixed(2)}  |  太さ(wght): ${weight}  |  ${statusText}`;
}

requestAnimationFrame(animate);