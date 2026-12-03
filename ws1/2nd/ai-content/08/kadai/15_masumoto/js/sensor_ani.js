// chocolate_transform_sheet.webp: 4列×3行。最下段の最後の2コマは境界が異なる。
let chocolateSheet;
let chocolate;
let animationPosition = 0;
let demoButton;
let connectButton;
let connectionStatus;
let sensorStatus;
let demoPressed = false;
// センサー未接続時のボタン／スペースキーのデモ速度。
const DEMO_FPS = 5;

function preload() {
    chocolateSheet = loadImage('assets/chocolate_transform_sheet.webp');
}

function setup() {
    new Canvas(500, 360);
    document.getElementById('stage').appendChild(document.querySelector('canvas'));
    noSmooth();
    world.gravity.y = 0;

    // スプライトシートから切り出し、透明な100×100のコマの中央に配置する。
    // 最下段のstep10はx=294から始まるため、step9との境界をx=280にする。
    const frames = [];
    for (let row = 0; row < 3; row++) {
        const columnEdges = row === 2
            ? [0, 100, 200, 280, chocolateSheet.width]
            : [0, 100, 200, 300, chocolateSheet.width];
        for (let col = 0; col < 4; col++) {
            const frame = createImage(100, 100);
            const x = columnEdges[col];
            const y = row * 100;
            const w = columnEdges[col + 1] - x;
            const h = Math.min(100, chocolateSheet.height - y);
            frame.copy(chocolateSheet, x, y, w, h, 0, 0, w, h);
            // 透明な余白を除いた絵の中心を、各コマの上下左右中央に揃える。
            frame.loadPixels();
            let left = 100;
            let right = -1;
            let top = 100;
            let bottom = -1;
            for (let py = 0; py < 100; py++) {
                for (let px = 0; px < 100; px++) {
                    if (frame.pixels[(py * 100 + px) * 4 + 3] > 0) {
                        left = Math.min(left, px);
                        right = Math.max(right, px);
                        top = Math.min(top, py);
                        bottom = Math.max(bottom, py);
                    }
                }
            }
            const centeredFrame = createImage(100, 100);
            if (right >= left) {
                const visibleWidth = right - left + 1;
                const visibleHeight = bottom - top + 1;
                const offsetX = Math.floor((100 - visibleWidth) / 2);
                const offsetY = Math.floor((100 - visibleHeight) / 2);
                // 大きさは変更せず、絵の中心だけを合わせる。
                centeredFrame.copy(frame, left, top, visibleWidth, visibleHeight,
                    offsetX, offsetY, visibleWidth, visibleHeight);
            }
            frames.push(centeredFrame);
        }
    }
    chocolate = new Sprite(width / 2, height / 2, 100, 100, 'none');
    chocolate.addAni('transform', ...frames);
    chocolate.ani.stop();
    chocolate.ani.frame = 0;
    chocolate.scale = 2;

    connectButton = document.getElementById('connect-sensor');
    demoButton = document.getElementById('demo');
    connectionStatus = document.getElementById('connection-status');
    sensorStatus = document.getElementById('sensor-status');
    connectButton.addEventListener('click', () => Sensor.connect());
    document.getElementById('calibrate-far').addEventListener('click', () => Sensor.calibrate('far'));
    document.getElementById('calibrate-near').addEventListener('click', () => Sensor.calibrate('near'));
    demoButton.addEventListener('pointerdown', (event) => {
        demoPressed = true;
        demoButton.setPointerCapture(event.pointerId);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        demoButton.addEventListener(name, () => { demoPressed = false; });
    }
    window.addEventListener('blur', () => { demoPressed = false; });
}

function draw() {
    background('#f8eedb');
    // 包み紙の細い罫線と、チョコを引き立てる柔らかな背景。
    noFill();
    stroke('#dfc8a6');
    strokeWeight(1);
    rect(14, 14, width - 28, height - 28);
    noStroke();
    fill('#efe0c4');
    ellipse(width / 2, height / 2, 244, 244);
    fill('#f4e7cf');
    ellipse(width / 2, height / 2, 208, 208);
    Sensor.update();
    const demoActive = demoPressed || kb.pressing('space');
    if (Sensor.hasFreshData) {
        // 手の距離に対応するコマを直接表示する。自動再生や速度制限は行わない。
        // 手を速く近づければ速く進み、ゆっくりならゆっくり進む。
        animationPosition = constrain(Sensor.value, 0, 1) * 11;
    } else {
        // センサー未接続時だけ、キー／ボタンで一定速度のデモを行う。
        const targetPosition = demoActive ? 11 : 0;
        const step = DEMO_FPS * Math.min(deltaTime, 100) / 1000;
        animationPosition += constrain(targetPosition - animationPosition, -step, step);
    }
    chocolate.ani.frame = Math.round(animationPosition);

    fill('#886748');
    noStroke();
    textAlign(CENTER, CENTER);
    textFont('Georgia');
    textSize(11);
    text('THE CHOCOLATE COLLECTION', width / 2, 42);
    // 手の距離に応じて埋まる、小さなチョコ色の目盛り。
    for (let i = 0; i < 12; i++) {
        fill(i <= Math.round(animationPosition) ? '#9f3832' : '#dfc9ab');
        rect(width / 2 - 70 + i * 12, 301, 8, 4);
    }

    connectionStatus.textContent = Sensor.status;
    connectButton.disabled = Sensor.isConnected || Sensor.isConnecting;
    sensorStatus.textContent = Sensor.hasFreshData
        ? `受信値: ${Sensor.rawValue} ／ 近さ: ${Math.round(Sensor.value * 100)}%`
        : 'スペースキーかボタンで試せます';
}
