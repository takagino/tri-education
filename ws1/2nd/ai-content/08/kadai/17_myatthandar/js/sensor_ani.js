let flower;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    flower = new Sprite(250, 150, 92, 85);

    flower.addAnis('assets/flower.png', {
        shake: { row: 0, frames: 4, frameDelay: 20 },
        jump: { row: 1, frames: 4, frameDelay: 15 },
        down: { row: 2, frames: 4, frameDelay: 15 }
    });
    flower.changeAni('shake');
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
        flower.changeAni('jump');
    } else if (v > 0.25) {
        // 手が中くらい：走る（近づくほど速く走る！）
        flower.changeAni('down');
    } else {
        // 手が遠い：待機
        flower.changeAni('shake');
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