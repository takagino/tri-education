let yukidaruma;
let moveDirection = 1;
let snowflakes = [];
const startX = 250;
const groundY = 180;
const farThreshold = 0.15;
const nearThreshold = 0.7;
const sheetFrameWidth = 1134 / 4;
const sheetFrameHeight = 851 / 3;
const jumpOffsets = [0, -12, -36, -12];

function getSheetRow(row) {
    return Array.from({ length: 4 }, (_, column) => [
        column * sheetFrameWidth,
        row * sheetFrameHeight,
        sheetFrameWidth,
        sheetFrameHeight
    ]);
}

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない

    for (let i = 0; i < 70; i++) {
        snowflakes.push({
            x: random(width),
            y: random(height),
            size: random(2, 5),
            speed: random(0.6, 1.8),
            sway: random(-0.4, 0.4)
        });
    }

    yukidaruma = new Sprite(startX, groundY);

    // sheet_yukidaruma.pngを4列 x 3行のまま、1コマずつ正確に切り出す。
    yukidaruma.addAni('stand', loadAni('assets/sheet_yukidaruma.png', getSheetRow(0)));
    yukidaruma.addAni('move', loadAni('assets/sheet_yukidaruma.png', getSheetRow(1)));
    yukidaruma.addAni('branch', loadAni('assets/sheet_yukidaruma.png', getSheetRow(2)));
    yukidaruma.scale = 0.4;
    yukidaruma.anis.stand.frameDelay = 20;
    yukidaruma.anis.move.frameDelay = 16;
    yukidaruma.anis.branch.frameDelay = 14;
    yukidaruma.changeAni('stand');
}

function draw() {
    clear();
    drawWinterScene(yukidaruma.ani.name === 'move');

    // 枝が取れる3行目だけをジャンプ用アニメーションにする。
    // 3コマ目が一番高く、4コマ目で着地する。
    const frame = yukidaruma.ani.frame ?? 0;
    const targetY = yukidaruma.ani.name === 'branch' ? groundY + jumpOffsets[frame] : groundY;
    yukidaruma.y = lerp(yukidaruma.y, targetY, 0.25);

    // 色が変わる2行目の間だけ、雪だるまを左右に往復させる。
    if (yukidaruma.ani.name === 'move') {
        yukidaruma.x += 2 * moveDirection;

        if (yukidaruma.x >= 360 || yukidaruma.x <= 140) {
            moveDirection *= -1;
        }
    } else {
        yukidaruma.x = lerp(yukidaruma.x, startX, 0.1);
    }

    // センサー未接続時はここで終了
    if (!Sensor.isConnected) return;

    Sensor.update();
    let v = Sensor.value; // 0.0（遠い）〜 1.0（近い）

    // センサーの値に応じてアニメーションを切り替える
    if (v > nearThreshold) {
        // 手がとても近い：色が変わる2行目を再生
        yukidaruma.changeAni('move');
    } else if (v > farThreshold) {
        // 手が中くらい：枝が取れる3行目を再生してジャンプする。
        yukidaruma.changeAni('branch');
        yukidaruma.ani.frameDelay = floor(map(v, farThreshold, nearThreshold, 20, 12));
    } else {
        // 手が遠い：1行目の待機ポーズを再生
        yukidaruma.changeAni('stand');
    }

    // センサーの値を画面左上に表示
    fill('#ffffff');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}

function drawWinterScene(isLiveMode) {
    background(isLiveMode ? '#10172f' : '#aee4f7');

    // 雪が積もった地面
    noStroke();
    fill(isLiveMode ? '#dcecff' : '#f8fdff');
    rect(0, 230, width, 70);
    ellipse(80, 230, 180, 35);
    ellipse(250, 225, 240, 45);
    ellipse(440, 230, 190, 35);

    if (isLiveMode) {
        // 雪だるまを追いかけるメインライト
        fill(255, 246, 205, 92);
        quad(
            yukidaruma.x - 15,
            0,
            yukidaruma.x + 15,
            0,
            yukidaruma.x + 92,
            230,
            yukidaruma.x - 92,
            230
        );
    }

    // 上から降る雪
    fill('#ffffff');
    for (const snowflake of snowflakes) {
        circle(snowflake.x, snowflake.y, snowflake.size);
        snowflake.x += snowflake.sway;
        snowflake.y += snowflake.speed;

        if (snowflake.y > height) {
            snowflake.x = random(width);
            snowflake.y = -snowflake.size;
        }
    }
}

// 画面クリックでArduinoに接続
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}
