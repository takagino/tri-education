let myChar;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0;

    // キャラクターを画面中央に配置
    // シートは横4分割なので1コマを約89×82で読み込み、表示倍率で大きさを調整
    myChar = new Sprite(width / 2, height / 2 + 15, 89, 82);
    myChar.scale = 1.1;

    // スプライトシートの読み込み
    myChar.addAnis('assets/myChar_sheet.png', {
        idle: { row: 0, frames: 4 },
        active: { row: 1, frames: 2 },
        special: { row: 2, frames: 2 }
    });

    // 最初は待機アニメーション
    myChar.changeAni('idle');
    myChar.ani.frameDelay = 20;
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

    // センサー未接続時は終了
    if (!Sensor.isConnected) return;

    Sensor.update();
    let v = Sensor.value;

    // センサーの値によってアニメーションを変更
    if (v > 0.7) {

        // 手がとても近い：特別アニメーション
        myChar.changeAni('special');
        myChar.ani.frameDelay = 20;

    } else if (v > 0.25) {

        // 手が中くらい：反応アニメーション
        myChar.changeAni('active');

        // 近づくほど速く動く
        myChar.ani.frameDelay = floor(map(v, 0.25, 0.7, 25, 15));

    } else {

        // 手が遠い：待機アニメーション
        myChar.changeAni('idle');
        myChar.ani.frameDelay = 20;

    }

    // センサーの値を表示
    fill('#222222');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}
