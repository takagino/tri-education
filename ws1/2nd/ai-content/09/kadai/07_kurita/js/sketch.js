// NIGHT ESCAPE - maze movement, phase gates, collectible key and exit
const TILE = 40;
const MAZE_WIDTH = 19;
const MAZE_HEIGHT = 15;
let MAZE = [];
let HIDDEN_PASSAGE = {};
let KEY_LOCATION = {};
let NIGHT_ENEMY = {};
let LIGHT_DOOR = {};
let DARK_DOOR = {};
let NIGHT_ONLY_PASSAGES = [];
let EXIT = {};
const START = { x: 1, y: 1 };

let player;
let enemyNightImg;
let treeImg;
let stoneImg;
let playerImg;
let exitImg;
let keyImg;
let discoveryImages = {};
const DISCOVERIES = [
    { x: 3, y: 3, image: 'spirit', title: '木陰の森の精', detail: '昼寝中の森の精。近くを通ると小さな寝息が聞こえる。' },
    { x: 10, y: 5, image: 'shard', title: '月のかけら', detail: '夜の光を集める、不思議な青いかけら。' },
    { x: 7, y: 11, image: 'relic', title: '森の守り人', detail: '古い森を見守ってきた、小さな守り人の像。' }
];
let gameState = 'START';
let isNight = false;
let keyboardNight = false;
let hasKey = false;
let lastMoveAt = 0;
let startButtonWasDown = false;
let previousButtonDown = false;
let notice = '';
let noticeUntil = 0;
const STEP_DELAY = 125;

// 音声読み上げ用
let previousNightState = null;

// テキストを音声で読み上げる
function speakText(message) {
    // 画面下に文字を表示
    showGameMessage(message);

    if (!('speechSynthesis' in window)) {
        console.log('音声読み上げに対応していません');
        return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);

    utterance.lang = 'ja-JP';
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    utterance.volume = 1.0;

    speechSynthesis.speak(utterance);
}
// メッセージ表示用
let typingTimer = null;

function showGameMessage(message) {
    const textElement = document.getElementById('message-text');

    if (!textElement) return;

    if (typingTimer) {
        clearInterval(typingTimer);
    }

    textElement.textContent = '';

    let index = 0;
    const displayCharacters = Array.from(message);

    typingTimer = setInterval(() => {
        if (index < displayCharacters.length) {
            textElement.textContent += displayCharacters[index];
            index++;
        } else {
            clearInterval(typingTimer);
            typingTimer = null;
        }
    }, 65);
}
function preload() {
    treeImg = loadImage('assets/ki_02_02.png');
    stoneImg = loadImage('assets/block_ishi.png');
    playerImg = loadImage('assets/character_elf_woman_01_01_gold.png');
    exitImg = loadImage('assets/door_shitsunai_03.png');
    keyImg = loadImage('assets/key_gold.png');
    enemyNightImg = loadImage('assets/enemy_night.png');
    discoveryImages.spirit = loadImage('assets/enemy_day.png');
    discoveryImages.shard = loadImage('assets/bullet.png');
    discoveryImages.relic = loadImage('assets/player.png');
}

function setup() {
    const gameCanvas = createCanvas(MAZE_WIDTH * TILE, MAZE_HEIGHT * TILE);
    gameCanvas.parent('game');
    textFont('M PLUS Rounded 1c');
    generateMaze();
    showGameMessage('光る鍵を探して出口を目指そう\nEnter / Space で開始\n矢印・WASDで移動 / E で調べる / Space で昼夜切替');
}

function generateMaze() {
    const cells = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill('#'));
    const stack = [{ x: START.x, y: START.y }];
    cells[START.y][START.x] = '.';

    // Randomized depth-first carving creates a connected, solvable maze each round.
    while (stack.length) {
        const current = stack[stack.length - 1];
        const options = [
            { x: current.x + 2, y: current.y },
            { x: current.x - 2, y: current.y },
            { x: current.x, y: current.y + 2 },
            { x: current.x, y: current.y - 2 }
        ].filter(next => next.x > 0 && next.x < MAZE_WIDTH - 1 &&
            next.y > 0 && next.y < MAZE_HEIGHT - 1 && cells[next.y][next.x] === '#');

        if (!options.length) {
            stack.pop();
            continue;
        }

        const next = random(options);
        cells[(current.y + next.y) / 2][(current.x + next.x) / 2] = '.';
        cells[next.y][next.x] = '.';
        stack.push(next);
    }

    MAZE = cells.map(row => row.join(''));
    const floorTiles = [];
    for (let y = 1; y < MAZE_HEIGHT - 1; y++) {
        for (let x = 1; x < MAZE_WIDTH - 1; x++) {
            if (MAZE[y][x] === '.') floorTiles.push({ x, y });
        }
    }

    const distances = getMazeDistances(START);
    const distanceOf = tile => distances[`${tile.x},${tile.y}`] ?? 0;
    const farTiles = floorTiles.filter(tile => distanceOf(tile) > 12)
        .sort((a, b) => distanceOf(b) - distanceOf(a));
    EXIT = { ...(farTiles[0] || floorTiles[floorTiles.length - 1]) };

    const keyCandidates = floorTiles.filter(tile => !sameTile(tile, EXIT) && distanceOf(tile) > 8);
    KEY_LOCATION = { ...random(keyCandidates) };

    const reserved = [START, EXIT, KEY_LOCATION];
    const eligibleGates = floorTiles.filter(tile => distanceOf(tile) > 3 &&
        !reserved.some(other => sameTile(tile, other)));
    shuffle(eligibleGates);
    NIGHT_ONLY_PASSAGES = eligibleGates.splice(0, 5).map(tile => ({ ...tile }));
    HIDDEN_PASSAGE = NIGHT_ONLY_PASSAGES[0];
    DARK_DOOR = NIGHT_ONLY_PASSAGES[1];

    const eligibleDayDoors = floorTiles.filter(tile => distanceOf(tile) > 3 &&
        ![...reserved, ...NIGHT_ONLY_PASSAGES].some(other => sameTile(tile, other)));
    LIGHT_DOOR = { ...random(eligibleDayDoors) };

    const eligibleDetails = floorTiles.filter(tile =>
        ![...reserved, LIGHT_DOOR, ...NIGHT_ONLY_PASSAGES].some(other => sameTile(tile, other)));
    shuffle(eligibleDetails);
    NIGHT_ENEMY = { ...eligibleDetails.pop() };
    DISCOVERIES.forEach(item => {
        const location = eligibleDetails.pop();
        item.x = location.x;
        item.y = location.y;
        item.inspected = false;
    });
    player = { x: START.x, y: START.y };
    hasKey = false;
}

function getMazeDistances(from) {
    const distances = { [`${from.x},${from.y}`]: 0 };
    const queue = [from];
    for (let i = 0; i < queue.length; i++) {
        const tile = queue[i];
        const distance = distances[`${tile.x},${tile.y}`];
        for (const next of [
            { x: tile.x + 1, y: tile.y }, { x: tile.x - 1, y: tile.y },
            { x: tile.x, y: tile.y + 1 }, { x: tile.x, y: tile.y - 1 }
        ]) {
            const key = `${next.x},${next.y}`;
            if (MAZE[next.y]?.[next.x] !== '.' || distances[key] !== undefined) continue;
            distances[key] = distance + 1;
            queue.push(next);
        }
    }
    return distances;
}

function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
        const j = floor(random(i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
}

function draw() {
    isNight = Sensor.isConnected ? Sensor.isNight : keyboardNight;
    let timeChangeMessage = '';

    // 昼夜が切り替わったか確認
    if (gameState === 'PLAY') {
        if (previousNightState === null) {
            previousNightState = isNight;
        } else if (previousNightState !== isNight) {
            timeChangeMessage = isNight
                ? '夜になりました。暗闇に気をつけて進みましょう。'
                : '朝になりました。森が明るくなってきました。';
            previousNightState = isNight;
        }
    }
    drawWorld();

    if (gameState === 'START') {
        drawStartScreen();
        if (Sensor.joyBtn && !startButtonWasDown) startGame();
    } else if (gameState === 'PLAY') {
        handleMovement();
        checkEnemyEncounter();
        drawPlayer();
        drawHUD();
    } else if (gameState === 'CLEAR') {
        drawPlayer();
        drawClearScreen();
        if (Sensor.joyBtn && !startButtonWasDown) restartGame();
    }
    if (timeChangeMessage) speakText(timeChangeMessage);
    startButtonWasDown = Sensor.joyBtn;
}

function drawWorld() {
    background(isNight ? '#10152b' : '#b9e7a2');
    noStroke();

    for (let y = 0; y < MAZE.length; y++) {
        for (let x = 0; x < MAZE[y].length; x++) {
            const wall = MAZE[y][x] === '#';
            const px = x * TILE;
            const py = y * TILE;
            fill(isNight ? '#1d2340' : '#80bd69');
            rect(px, py, TILE, TILE);
            if (wall) {
                if (treeImg && treeImg.width > 1) {
                    image(treeImg, px, py, TILE, TILE);
                } else {
                    fill(isNight ? '#34305c' : '#286444');
                    rect(px + 3, py + 3, TILE - 6, TILE - 6, 10);
                    fill(isNight ? '#655994' : '#4f8b55');
                    ellipse(px + TILE / 2, py + TILE / 2, TILE * 0.62, TILE * 0.62);
                    fill(isNight ? '#342e55' : '#315d3f');
                    rect(px + TILE * 0.43, py + TILE * 0.52, TILE * 0.14, TILE * 0.36, 3);
                }
            } else {
                fill(isNight ? '#272b49' : '#a4d984');
                ellipse(px + 8, py + 12, 3, 3);
                ellipse(px + 30, py + 29, 2, 2);
            }
        }
    }

    drawPhaseBarrier(LIGHT_DOOR, !isNight, '#ffd866');
    for (const passage of NIGHT_ONLY_PASSAGES) {
        drawPhaseBarrier(passage, isNight, '#8cf5dd');
    }

    drawExit();

    if (!hasKey && isNight) {
        drawTileGlow(KEY_LOCATION, '#ffe36e');
        drawKey();
    }

    drawDiscoveries();

    if (isNight) {
        drawNightEnemy();
        drawNightLighting();
    }
}

function drawDiscoveries() {
    for (const item of DISCOVERIES) {
        const img = discoveryImages[item.image];
        if (!img || img.width <= 1) continue;
        const cx = (item.x + 0.5) * TILE;
        const cy = (item.y + 0.5) * TILE;
        if (item.inspected) {
            noFill();
            stroke(isNight ? '#82e8dd' : '#fff0a8');
            strokeWeight(2);
            ellipse(cx, cy, 34, 34);
            noStroke();
        }
        imageMode(CENTER);
        image(img, cx, cy, 30, 30);
        imageMode(CORNER);
    }
}

function drawPhaseBarrier(pos, open, glowColor) {
    const px = pos.x * TILE;
    const py = pos.y * TILE;
    const cx = px + TILE / 2;
    const cy = py + TILE / 2;
    if (!open) {
        if (stoneImg && stoneImg.width > 1) {
            image(stoneImg, px + 2, py + 2, TILE - 4, TILE - 4);
        } else {
            noStroke();
            fill('#777777');
            rect(px + 4, py + 4, TILE - 8, TILE - 8, 5);
        }
        return;
    }

    if (sameTile(pos, HIDDEN_PASSAGE)) {
        drawTileGlow(pos, glowColor);
        drawTileLabel(pos, '✦', '#e3fff7');
    } else if (sameTile(pos, DARK_DOOR)) {
        // Keep the opened dark gate visible without a moon marker.
        noFill();
        stroke(glowColor);
        strokeWeight(2);
        rect(px + 7, py + 6, TILE - 14, TILE - 12, 8);
        noStroke();
    } else if (sameTile(pos, LIGHT_DOOR)) {
        noFill();
        stroke('#ffe9a1');
        strokeWeight(2);
        rect(px + 7, py + 6, TILE - 14, TILE - 12, 8);
        noStroke();
    } else {
        drawTileGlow(pos, glowColor);
    }
}

function drawTileGlow(pos, color) {
    noStroke();
    fill(color + '55');
    ellipse((pos.x + 0.5) * TILE, (pos.y + 0.5) * TILE, TILE * 0.95, TILE * 0.95);
}

function drawTileLabel(pos, label, color) {
    fill(color);
    textAlign(CENTER, CENTER);
    textSize(21);
    text(label, (pos.x + 0.5) * TILE, (pos.y + 0.5) * TILE);
}

function drawExit() {
    const cx = (EXIT.x + 0.5) * TILE;
    const cy = (EXIT.y + 0.5) * TILE;
    if (exitImg && exitImg.width > 1) {
        imageMode(CENTER);
        image(exitImg, cx, cy, 34, 38);
        imageMode(CORNER);
    } else {
        noFill();
        stroke('#ffe48b');
        strokeWeight(3);
        rect(EXIT.x * TILE + 7, EXIT.y * TILE + 6, TILE - 14, TILE - 12, 10);
        noStroke();
    }
}

function drawKey() {
    const cx = (KEY_LOCATION.x + 0.5) * TILE;
    const cy = (KEY_LOCATION.y + 0.5) * TILE;
    if (keyImg && keyImg.width > 1) {
        imageMode(CENTER);
        image(keyImg, cx, cy, 19, 34);
        imageMode(CORNER);
    } else {
        drawTileLabel(KEY_LOCATION, '⚿', '#fff2a3');
    }
}

function drawNightEnemy() {
    const cx = (NIGHT_ENEMY.x + 0.5) * TILE;
    const cy = (NIGHT_ENEMY.y + 0.5) * TILE;
    if (enemyNightImg && enemyNightImg.width > 1) {
        imageMode(CENTER);
        image(enemyNightImg, cx, cy, 30, 30);
        imageMode(CORNER);
    } else {
        noStroke();
        fill('#d55cff');
        ellipse(cx, cy, 22, 22);
        fill('#ffffff');
        ellipse(cx - 4, cy - 2, 4, 4);
        ellipse(cx + 4, cy - 2, 4, 4);
    }
}

function drawNightLighting() {
    const cx = (player.x + 0.5) * TILE;
    const cy = (player.y + 0.5) * TILE;
    const ctx = drawingContext;
    const gradient = ctx.createRadialGradient(cx, cy, 28, cx, cy, 175);
    gradient.addColorStop(0, 'rgba(4, 7, 26, 0.02)');
    gradient.addColorStop(0.55, 'rgba(4, 7, 26, 0.42)');
    gradient.addColorStop(1, 'rgba(4, 7, 26, 0.88)');
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
}

function handleMovement() {
    let dx = 0;
    let dy = 0;
    if (Sensor.isConnected) {
        if (Math.abs(Sensor.joyX) > Math.abs(Sensor.joyY) && Math.abs(Sensor.joyX) > 0.35) {
            dx = Math.sign(Sensor.joyX);
        } else if (Math.abs(Sensor.joyY) > 0.35) {
            dy = Math.sign(Sensor.joyY);
        }
    } else {
        if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) dx = -1;
        else if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) dx = 1;
        else if (keyIsDown(UP_ARROW) || keyIsDown(87)) dy = -1;
        else if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) dy = 1;
    }

    if ((dx || dy) && millis() - lastMoveAt >= STEP_DELAY) {
        tryMove(dx, dy);
        lastMoveAt = millis();
    }

    const buttonDown = Sensor.joyBtn || keyIsDown(32) && keyIsPressed;
    if (buttonDown && !previousButtonDown) interact();
    previousButtonDown = buttonDown;
}

function tryMove(dx, dy) {
    const next = { x: player.x + dx, y: player.y + dy };
    if (!isWalkable(next.x, next.y)) return;
    if (sameTile(next, HIDDEN_PASSAGE) && !isNight) {
        showNotice('隠し通路は夜にだけ現れる');
        return;
    }
    if (NIGHT_ONLY_PASSAGES.some(passage => sameTile(next, passage)) && !isNight) {
        showNotice('この通路は夜にだけ通れる');
        return;
    }
    if (sameTile(next, LIGHT_DOOR) && isNight) {
        showNotice('光の扉は昼に開く');
        return;
    }
    if (sameTile(next, DARK_DOOR) && !isNight) {
        showNotice('闇の扉は夜に開く');
        return;
    }
    player = next;
    if (!hasKey && isNight && sameTile(player, KEY_LOCATION)) {
        showNotice('光る鍵を発見！ボタンで取得');
    }
    if (sameTile(player, EXIT)) {
        if (hasKey) gameState = 'CLEAR';
        else showNotice('出口は鍵が必要だ');
    }
}

function isWalkable(x, y) {
    return y >= 0 && y < MAZE.length && x >= 0 && x < MAZE[y].length && MAZE[y][x] !== '#';
}

function sameTile(a, b) {
    return a.x === b.x && a.y === b.y;
}

function interact() {
    if (!hasKey && isNight && sameTile(player, KEY_LOCATION)) {

        hasKey = true;

        showNotice('鍵を手に入れた！出口を探そう');

        speakText('光る鍵を発見しました！これで出口を開けられます。');

    } else if (sameTile(player, EXIT)) {
        if (hasKey) gameState = 'CLEAR';
        else showNotice('出口は鍵が必要だ');
    } else {
        const item = DISCOVERIES.find(found => sameTile(player, found));

        if (item) {

            item.inspected = true;

            showNotice(item.title);

            notice = `${item.title} — ${item.detail}`;

            noticeUntil = millis() + 4200;

            // 発見物の名前と説明を読み上げる

            speakText(`${item.title}。${item.detail}`);

        } else {
            showNotice('ここには調べるものがない');
        }
    }
}

function checkEnemyEncounter() {
    if (isNight && sameTile(player, NIGHT_ENEMY)) {
        player = { x: START.x, y: START.y };
        showNotice('暗闇の敵に見つかった！入口に戻された');
    }
}

function drawPlayer() {
    const cx = (player.x + 0.5) * TILE;
    const cy = (player.y + 0.5) * TILE;
    if (playerImg && playerImg.width > 1) {
        imageMode(CENTER);
        image(playerImg, cx, cy, 35, 38);
        imageMode(CORNER);
        return;
    }
    noStroke();
    fill(isNight ? '#f5d6ff' : '#fff3b0');
    ellipse(cx, cy, 25, 25);
    fill(isNight ? '#b66cff' : '#e89945');
    ellipse(cx, cy + 2, 17, 17);
    fill('#25334a');
    ellipse(cx - 4, cy - 2, 3, 4);
    ellipse(cx + 4, cy - 2, 3, 4);
}

function drawHUD() {
    noStroke();
    fill(13, 23, 29, 220);
    rect(0, height - 34, width, 34);
    fill('#ffffff');
    textSize(13);
    textAlign(LEFT, CENTER);
    const inspectedCount = DISCOVERIES.filter(item => item.inspected).length;
    text(`鍵: ${hasKey ? '取得済み ⚿' : '未取得'}  •  発見: ${inspectedCount}/${DISCOVERIES.length}`, 12, height - 17);
    textAlign(RIGHT, CENTER);
    fill(isNight ? '#d6b5ff' : '#ffeb88');
    const sensorStatus = Sensor.isConnected
        ? ` • 距離 ${Sensor.rawDistance}cm`
        : ' • Space切替 / Eで調べる';
    text(`${isNight ? '夜' : '昼'}${sensorStatus}`, width - 12, height - 17);
}

function showNotice(message) {
    notice = message;
    noticeUntil = millis() + 2200;
    showGameMessage(message);
}

function drawStartScreen() {
    fill(5, 12, 24, 195);
    rect(0, 0, width, height);
}

function drawClearScreen() {
    fill(5, 12, 24, 195);
    rect(0, 0, width, height);
    textAlign(CENTER, CENTER);
    fill('#ffe68b');
    textSize(38);
    text('ESCAPED!', width / 2, height / 2 - 32);
    fill('#ffffff');
    textSize(17);
    text('鍵を使って森の出口を開いた！', width / 2, height / 2 + 20);
    textSize(14);
    text(`調べた発見物: ${DISCOVERIES.filter(item => item.inspected).length}/${DISCOVERIES.length}`, width / 2, height / 2 + 54);
    fill('#f4e8ad');
    text('ボタン / Enter / Space で もう一度プレイ', width / 2, height / 2 + 92);
}

function startGame() {

    gameState = 'PLAY';

    speakText('光る鍵を探して、森の出口を目指そう！');

}

function keyPressed() {
    if (gameState === 'CLEAR' && (keyCode === ENTER || key === ' ' || key === 'r' || key === 'R')) restartGame();
    else if (gameState === 'START' && (keyCode === ENTER || key === ' ')) startGame();
    else if (gameState === 'PLAY' && key === ' ') keyboardNight = !keyboardNight;
    else if (gameState === 'PLAY' && (key === 'e' || key === 'E')) interact();
}

function restartGame() {
    generateMaze();
    keyboardNight = false;
    previousButtonDown = true;
    gameState = 'PLAY';
}

async function mousePressed() {
    if (!Sensor.isConnected) {
        await Sensor.connect();
        if (gameState === 'START') startGame();
        return;
    }
    if (gameState === 'START') startGame();
}
