let hiyoko;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    hiyoko = new Sprite(250, 150, 100, 100);
    hiyoko.anis.frameDelay = 8;

    hiyoko.addAnis('assets/neco.png', {
        cat: { row: 0, frames: 4 },
        cat2: { row: 1, frames: 4 },
        cat3: { row: 2, frames: 4 },
    });
    hiyoko.changeAni('cat');
}

function draw() {
    clear();
    background('#fff');

    // センサー未接続時はここで終了
    if (!Sensor.isConnected) return;

    Sensor.update();
    let v = Sensor.value; // 0.0 〜 1.0

    // センサーの値に応じてアニメーションを切り替える
    if (v > 0.7) {
        // 手がとても近い：くるくる転がり続ける！
        hiyoko.changeAni('cat3');
    } else if (v > 0.25) {
        // 手が中くらい：走る（近づくほど速く走る！）
        hiyoko.changeAni('cat2');
        hiyoko.ani.frameDelay = floor(map(v, 0.25, 0.7, 10, 3));
    } else {
        // 手が遠い：待機
        hiyoko.changeAni('cat');
    }

    // センサーの値を画面左上に表示
    fill('#000');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}

// 画面クリックでArduinoに接続
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}