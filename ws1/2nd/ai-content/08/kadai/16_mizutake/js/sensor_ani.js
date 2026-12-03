let hiyoko;

// センサー値がこの範囲にある間は、近づくほど一番上の列を進める。
const APPROACH_START = 0.10;
const CLOSE_THRESHOLD = 0.99;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    // スプライトシートは4列×3行。元のコマ範囲で読み込み、表示時に約150pxへ縮小する。
    hiyoko = new Sprite(width / 2, 150, 397, 387);
    hiyoko.scale.x = 0.378;
    hiyoko.scale.y = 0.387;

    // 種は種、花は花の中心を基準に、各コマの絵が左右に揺れないシートを使う。
    hiyoko.addAnis('assets/hiyoko_sheet_new.png', {
        grow: { row: 0, frames: 4, frameSize: [397, 387] },
        idle: { row: 1, frames: 4, frameSize: [397, 387], frameDelay: 60 },
        close: { row: 2, frames: 4, frameSize: [397, 387] }
    });
    hiyoko.changeAni('idle');
}

function draw() {
    clear();
    background('#FFFFFF');

    // 未接続時も案内を表示する
    if (!Sensor.isConnected) {
        fill('#1e3a5f');
        noStroke();
        textSize(14);
        text(Sensor.status, 16, 24);
        return;
    }

    Sensor.update();
    let v = Sensor.value; // 0.0 〜 1.0

    // 遠いときは2段目、近づけている途中は最上段、近い状態を保つと最下段
    if (v >= CLOSE_THRESHOLD) {
        if (hiyoko.ani.name !== 'close') hiyoko.changeAni('close');
    } else if (v > APPROACH_START) {
        if (hiyoko.ani.name !== 'grow') hiyoko.changeAni('grow');

        // 手が近づくほど、最上段のコマを左から順に進める
        let stage = floor(map(v, APPROACH_START, CLOSE_THRESHOLD, 0, 4));
        stage = constrain(stage, 0, 3);
        if (hiyoko.ani.frame !== stage) hiyoko.ani.frame = stage;
    } else {
        if (hiyoko.ani.name !== 'idle') hiyoko.changeAni('idle');
    }

    // センサーの値を画面左上に表示
    fill('#1e3a5f');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
    text(Sensor.status, 16, 46);
}

// 画面クリックでArduinoに接続
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}
