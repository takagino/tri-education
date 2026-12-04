let hiyoko;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    // ★ 64, 64 の部分は、Illustratorで作った1コマのサイズ（幅, 高さ）に合わせてください
    hiyoko = new Sprite(250, 150, 128, 128);
    hiyoko.anis.frameDelay = 15;

    // パスの修正（assets重複解消）と、アニメーション名の統一（stand, run, roll）
    hiyoko.addAnis('assets/OriginalChara.png', {
        stand: { row: 0, frames: 3 },
        run: { row: 1, frames: 3 },
        roll: { row: 2, frames: 3, frameDelay: 12 }
    });

    // 初期状態を待機モーションに設定
    hiyoko.changeAni('roll');
}

function draw() {
    clear();
    background('#ffffff');

    // センサー未接続時はここで終了（初期状態のアニメーションだけ再生）
    if (!Sensor.isConnected) return;

    Sensor.update();
    let v = Sensor.value; // 0.0 〜 1.0 の値を取得

    // センサーの値に応じてアニメーションを切り替える
    if (v > 0.7) {
        // 反応が強い時：3段目のモーション（roll）
        hiyoko.changeAni('stand');
    } else if (v > 0.25) {
        // 反応が中くらいの時：2段目のモーション（run）
        hiyoko.changeAni('run');
        // 近づくほどアニメーションが速くなるギミック
        hiyoko.ani.frameDelay = floor(map(v, 0.25, 0.7, 10, 3));
    } else {
        // 反応が弱い時（遠い時）：1段目のモーション（stand）
        hiyoko.changeAni('roll');
    }

    // センサーの値を画面左上に表示
    fill('#000000');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}

// 画面クリックでArduino（センサー）に接続
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}