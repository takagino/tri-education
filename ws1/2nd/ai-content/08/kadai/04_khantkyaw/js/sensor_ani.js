let luffy;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    // 画面中央に配置し直す
    luffy = new Sprite(280, 150, 90, 90);
    luffy.anis.frameDelay = 8;

    luffy.addAnis('assets/luffy.png', {
        run: { row: 0, frames: 4, frameDelay: 5 },
        punch: { row: 1, frames: 4, frameDelay: 15 },
        jump: { row: 2, frames: 4, frameDelay: 15 }
    });
    luffy.changeAni('run');
}

// 画面クリックでArduinoに接続
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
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
        luffy.changeAni('jump');
    } else if (v > 0.25) {
        // 手が中くらい：走る（近づくほど速く走る！）
        luffy.changeAni('punch');
    } else {
        // 手が遠い：待機
        luffy.changeAni('run');
    }

    // センサーの値を画面左上に表示
    fill('#000');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}