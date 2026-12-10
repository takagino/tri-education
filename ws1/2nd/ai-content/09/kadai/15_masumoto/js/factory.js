let rabbitImage;
let waffleImages = [];
const WAFFLE_FLAVORS = ['プレーン', 'チョコ'];
let game;
let ui;
let voiceEnabled = true;
let speakingUntil = 0;
let message = 'いっしょに、ワッフルを焼こう！';
let pressure = 0;
let displayPressure = 0;
let confetti = [];
let lastHint = '';
let lastHintTime = -10;
let clockSeconds = 0;
let inputAvailable = true;

function preload() {
    rabbitImage = loadImage('assets/factory-rabbit.svg');
    waffleImages = [loadImage('assets/waffle_plane_nl.svg'), loadImage('assets/waffle_choco_nl.svg')];
}

function setup() {
    new Canvas(900, 500);
    document.getElementById('stage').appendChild(document.querySelector('canvas'));
    textFont('sans-serif');
    noSmooth();
    strokeJoin(ROUND);
    ui = Object.fromEntries(['start','voice','connect','overlay','welcome-title','welcome-copy',
        'distance','mode','lamp','batch','timer','count','order','sensor-status','game-status','input-label','far','near']
        .map(id => [id, document.getElementById(id)]));
    game = new FactoryGame(handleEvent);
    ui.start.disabled = false;
    ui.start.textContent = '工房をひらく';
    ui.start.addEventListener('click', () => {
        ui.overlay.hidden = true;
        confetti = [];
        lastHint = '';
        lastHintTime = clockSeconds;
        game.start();
        updateOrder();
        ui.start.blur();
    });
    ui.connect.addEventListener('click', () => Sensor.connect());
    ui.far.addEventListener('click', () => Sensor.calibrate('far'));
    ui.near.addEventListener('click', () => Sensor.calibrate('near'));
    ui.voice.addEventListener('click', () => {
        voiceEnabled = !voiceEnabled;
        ui.voice.setAttribute('aria-pressed', String(voiceEnabled));
        ui.voice.textContent = voiceEnabled ? '声：ON' : '声：OFF';
        if (!voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
        if (voiceEnabled) say('いっしょに作ろうね！');
    });
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        voiceEnabled = false;
        ui.voice.textContent = '音声なし（字幕で遊べます）';
        ui.voice.disabled = true;
        ui.voice.setAttribute('aria-pressed', 'false');
    }
    // 日本語音声のリストは、開始時や発話時に取得する。
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            game.hold = game.over = game.release = 0;
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        }
    });
    window.addEventListener('pagehide', () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    });
    updateOrder();
}

function say(words) {
    if (!voiceEnabled || document.hidden) return;
    try {
        const speech = new SpeechSynthesisUtterance(words);
        speech.lang = 'ja-JP';
        speech.pitch = 1.35;
        speech.rate = 1.04;
        const japanese = window.speechSynthesis.getVoices().find(voice => voice.lang.startsWith('ja'));
        if (japanese) speech.voice = japanese;
        window.speechSynthesis.cancel();
        speech.onstart = () => { speakingUntil = clockSeconds + Math.max(1, words.length * 0.13); };
        speech.onend = speech.onerror = () => { speakingUntil = 0; };
        window.speechSynthesis.speak(speech);
    } catch (error) {
        console.info('音声合成:', error.message);
    }
}

function announce(words, voiced = true) {
    message = words;
    ui['game-status'].textContent = words;
    if (voiced) say(words);
}

function handleEvent(event) {
    lastHintTime = clockSeconds;
    lastHint = '';
    if (event === 'start') announce('30秒で5枚焼こう！ まずは手を遠ざけてね。');
    if (event === 'ready') announce('新しいミント色の位置に合わせてね！', false);
    if (event === 'success') {
        announce(`${WAFFLE_FLAVORS[(game.made - 1) % 2]}ワッフル、こんがり焼けたね！`);
        updateOrder();
        for (let i = 0; i < 35; i++) confetti.push({ x:470, y:300,
            vx:random(-135,135), vy:random(-240,-60), life:random(1,2.4), color:random(['#e59aab','#e7ba66','#9cc9b7','#b6a0cf']) });
    }
    if (event === 'squash') announce('あらら、押しすぎちゃった！ もう一度やろう。');
    if (event === 'release') announce('目標の位置が変わったよ！ いちど手を遠ざけてね。', false);
    if (event === 'timeup') {
        announce(`時間切れ！ ${game.made}枚焼けたね。もう一度挑戦しよう！`);
        ui['welcome-title'].textContent = '時間切れ… また挑戦しよう！';
        ui['welcome-copy'].textContent = `今回は${game.made} / 5枚。毎回変わるミント色をねらって、30秒以内の完成に挑戦！`;
        ui.start.textContent = 'もういちど挑戦';
        ui.overlay.hidden = false;
    }
    if (event === 'complete') {
        announce('5枚焼けたね！ きみは、ワッフルづくりの名人！');
        ui['welcome-title'].textContent = 'ご注文、できあがり！';
        ui['welcome-copy'].textContent = `5枚焼けました！ 残り${Math.ceil(game.remaining)}秒。シェフも大よろこび！`;
        ui.start.textContent = 'もういちど作る';
        ui.overlay.hidden = false;
    }
}

function updateOrder() {
    ui.count.textContent = `${game.made} / 5 枚`;
    ui.batch.textContent = `TODAY'S ORDER · ${game.made} / 5`;
    ui.order.replaceChildren();
    for (let i = 0; i < 5; i++) {
        const slot = document.createElement('div');
        slot.className = 'sweet-slot' + (i < game.made ? ' done' : '');
        if (i < game.made) {
            const img = document.createElement('img');
            img.src = `assets/waffle_${i % 2 ? 'choco' : 'plane'}_nl.svg`;
            img.alt = `${i + 1}枚目：${WAFFLE_FLAVORS[i % 2]}ワッフル`;
            slot.appendChild(img);
        } else slot.textContent = String(i + 1).padStart(2,'0');
        ui.order.appendChild(slot);
    }
}

function draw() {
    const dt = Math.min(deltaTime / 1000, 0.1);
    clockSeconds += dt;
    Sensor.update();
    // 接続後は新しい実測値がある時だけ判定。通信停止を「手を離した」と誤判定しない。
    inputAvailable = !Sensor.isConnected || Sensor.hasFreshData;
    pressure = Sensor.isConnected ? (Sensor.hasFreshData ? Sensor.value : 0) : Number(ui.distance.value) / 100;
    ui.distance.disabled = Sensor.isConnected;
    ui.connect.disabled = Sensor.isConnected || Sensor.isConnecting;
    ui['input-label'].textContent = Sensor.isConnected ? '距離センサーで操作中' : 'おためしスライダー';
    ui.mode.textContent = Sensor.isConnected ? (Sensor.hasFreshData ? 'センサーでワッフルづくり' : 'センサーの受信待ち') : 'おためしモード';
    ui.lamp.classList.toggle('on', Sensor.hasFreshData);
    ui['sensor-status'].textContent = `${Sensor.status}${Sensor.hasFreshData ? ` ／ 受信値 ${Sensor.rawValue}` : ''}`;
    if (Sensor.hasFreshData) ui.distance.value = String(Math.round(pressure * 100));
    // 表示していない間の時間も時計に反映。戻った時に古い入力で成功させない。
    game.update(document.hidden ? 0 : dt, pressure, inputAvailable && !document.hidden);
    const seconds = Math.ceil(game.remaining);
    const timerText = `残り ${String(seconds).padStart(2, '0')} 秒`;
    if (ui.timer.textContent !== timerText) ui.timer.textContent = timerText;
    ui.timer.classList.toggle('urgent', seconds <= 10);
    if (game.phase === 'pressing' && inputAvailable) {
        const hint = pressure < game.targetMin ? 'low' : pressure <= game.targetMax ? 'good' : 'high';
        const words = {low:'もう少し近づけてね。',good:'そのまま、ちょっと止めて！',high:'近すぎるよ！ 少し手を戻してね。'};
        // 境界付近で何度もしゃべらず、状態の変化を間隔を空けて伝える。
        if (hint !== lastHint && clockSeconds - lastHintTime > 2.6 && pressure > 0.15) {
            lastHint = hint;
            lastHintTime = clockSeconds;
            announce(words[hint]);
        }
    }
    displayPressure = game.phase === 'result' ? (game.wasSuccess ? game.targetCenter : 1) : pressure;
    drawRoom();
    drawMachine(displayPressure);
    drawForeman();
    drawGauge();
    drawConfetti(dt);
}

function panel(x,y,w,h,color,r=12) {
    stroke('#9f7b67'); strokeWeight(2); fill(color); rect(x,y,w,h,r);
}
function label(words,x,y,size=13,color='#725344') {
    noStroke(); fill(color); textSize(size); textAlign(CENTER,CENTER); text(words,x,y);
}

function drawRoom() {
    background('#fff4e2');
    stroke('#ecdecb'); strokeWeight(1);
    for (let x=0;x<900;x+=45) line(x,0,x,400);
    for (let y=40;y<400;y+=45) line(0,y,900,y);
    noStroke(); fill('#f4e1ca'); rect(0,395,900,105);
    for (let x=15;x<900;x+=55) { fill('#ead4b8'); ellipse(x,450,25,5); }
    // 丸窓と、いちごミルク色の配管。
    panel(57,47,165,133,'#c7e0d7',35);
    noStroke(); fill('#e4f0e4'); ellipse(142,111,85,85);
    stroke('#a0bdb0');strokeWeight(3);line(139,55,139,172);line(65,112,215,112);
    noFill(); stroke('#e7b1b6');strokeWeight(20);beginShape();vertex(680,0);vertex(680,80);quadraticVertex(680,102,705,102);vertex(900,102);endShape();
    stroke('#aa7f6d');strokeWeight(2);line(670,31,690,31);line(720,92,720,112);line(852,92,852,112);
    panel(300,26,326,42,'#fffdf4',8);
    label('P O N !   W A F F L E   W O R K S',463,47,12);
    // ベルトコンベア。
    panel(268,365,420,44,'#d4bfa5',20);
    for(let x=293;x<676;x+=35) {
        fill('#f9ecd8'); stroke('#ad8d74');strokeWeight(2);ellipse(x,387,22,22);
        line(x-5,387,x+5,387);
    }
    panel(292,410,25,38,'#baa490',4);panel(640,410,25,38,'#baa490',4);
    label('01  /  そっと、ぎゅっと。',475,465,12,'#a2836c');
}

function drawMachine(p) {
    // 支柱は押す部分より後ろに描く。
    panel(327,112,25,246,'#c6dcd2',8);panel(590,112,25,246,'#c6dcd2',8);
    panel(304,88,334,51,'#eab0b9',13);
    for (const x of [325,617]) { noStroke();fill('#b58383');ellipse(x,114,9,9); }
    label('WAFFLE-O-MATIC',472,113,15,'#80545a');
    const plateY = game.phase === 'result' && game.wasSuccess ? 160 : 160 + p * 170;
    panel(450,140,43,Math.max(12,plateY-140),'#c1b8a9',4);
    stroke('#a29788');strokeWeight(2);
    for(let y=148;y<plateY-5;y+=11)line(454,y,489,y);
    // 生地。押しすぎると幅が広く、薄くなる。
    const chocolateBatch = game.made % 2 === 1;
    const squash = Math.max(0,(p-.65)/.35);
    const sweetWidth=76+squash*57;
    const sweetHeight=65-squash*45;
    if (game.phase === 'result' && game.wasSuccess) {
        image(waffleImages[(game.made-1)%2],427,260,90,96);
        label(`${WAFFLE_FLAVORS[(game.made-1)%2]}、焼きたて！`,645,325,12,'#a46b32');
        // 焼きあがったワッフルから、ふんわり湯気。
        noFill();stroke('#c7b391');strokeWeight(2);
        for (let i=0;i<3;i++) {
            const steamY=247-Math.sin(clockSeconds*2+i)*4;
            arc(444+i*28,steamY,10,17,-PI/2,PI/2);
        }
    } else {
        noStroke(); fill('#d8b591');ellipse(472,359,120,10);
        stroke('#bf965f');strokeWeight(2);fill(chocolateBatch ? '#b18b70' : (p > .5 ? '#edc47d' : '#f4dca6'));
        ellipse(472,355-sweetHeight/2,sweetWidth,sweetHeight);
        noStroke();fill(chocolateBatch ? '#d5b39b' : '#fff0c4');ellipse(460,343-sweetHeight/2,sweetWidth*.4,sweetHeight*.25);
        fill('#704a43');ellipse(459,351-sweetHeight/2,4,5);ellipse(484,351-sweetHeight/2,4,5);
        if(squash>.6) {stroke('#704a43');strokeWeight(2);line(466,357-sweetHeight/2,477,357-sweetHeight/2);}
        else {noFill();stroke('#704a43');strokeWeight(2);arc(471,355-sweetHeight/2,10,7,0,PI);}
    }
    panel(380,plateY-10,184,22,'#b8d4c5',7);
    noStroke(); fill('#e0eee1');rect(387,plateY-6,170,5,4);
    // 上下の焼き型。格子のあるプレートでワッフルの生地をはさむ。
    noStroke();fill('#89735c');rect(387,plateY+7,170,5,2);
    for (let x=397;x<551;x+=14) {fill('#b7a18b');rect(x,plateY+7,5,5);}
    panel(384,356,176,8,'#89735c',3);
    // 正解の範囲にいる間の、少しずつたまる焼きあがりゲージ。
    noStroke();fill('#e5d6c4');rect(384,433,176,8,4);
    fill('#7aa994');rect(384,433,176*Math.min(1,game.hold/game.holdDuration),8,4);
    label(game.phase === 'release' ? 'いちど手を遠ざけよう' : game.phase === 'result'
        ? game.wasSuccess ? 'こんがり！ 焼きあがり' : 'ぺちゃんこ… もう一度！' : 'ミント色で、ちょっとストップ',472,422,12);
}

function drawForeman() {
    const bounce=game.phase==='result'&&game.wasSuccess?Math.sin(clockSeconds*16)*4:Math.sin(clockSeconds*2)*2;
    panel(27,211,234,64,'#fffdf7',16);
    noStroke();fill('#fffdf7');triangle(153,272,170,272,163,287);
    noStroke();fill('#725344');textSize(12);textAlign(CENTER,CENTER);
    text(message,39,218,210,50);
    image(rabbitImage,106,302+bounce,78,108);
    // コック帽と名札で、06のうさぎを工場長に。
    noStroke(); fill('#b79a7e');ellipse(145,412,86,9);
    stroke('#b39b87');strokeWeight(2);fill('#fffefa');
    rect(114,310+bounce,61,17,4);ellipse(123,302+bounce,26,24);ellipse(145,296+bounce,31,30);ellipse(167,302+bounce,26,24);
    noStroke();fill('#fffefa');rect(116,305+bounce,58,12);
    label('うさぎシェフ',145,436,12);
    if (voiceEnabled && clockSeconds<speakingUntil) {
        noFill();stroke('#cf8f9a');strokeWeight(2);arc(194,350,12,18,-PI/3,PI/3);arc(197,350,23,30,-PI/3,PI/3);
    }
}

function drawGauge() {
    panel(721,140,141,253,'#fffaf0',17);
    label('手の近さ',792,163,13);
    const top=191, length=165;
    noStroke();fill('#eddfcc');rect(772,top,39,length,10);
    fill('#e7b0ad');rect(772,top+length*game.overLimit,39,length*(1-game.overLimit),0,0,10,10);
    fill('#a9ccba');rect(772,top+length*game.targetMin,39,length*(game.targetMax-game.targetMin));
    const pos=top+pressure*length;
    stroke('#765c4a');strokeWeight(2);fill('#fffdf3');ellipse(791,pos,17,17);
    label('遠い',741,192,9,'#aa8f7e');label('近い',741,353,9,'#aa8f7e');
    label('ここ！',836,top+length*game.targetCenter,11,'#63947b');
    label(`${Math.round(pressure*100)}%`,792,374,11);
    if(!inputAvailable) label('受信待ち',792,414,12,'#c87979');
}

function drawConfetti(dt) {
    confetti=confetti.filter(bit=>bit.life>0);
    noStroke();
    for(const bit of confetti) {
        bit.x+=bit.vx*dt;bit.y+=bit.vy*dt;bit.vy+=260*dt;bit.life-=dt;
        fill(bit.color);rect(bit.x,bit.y,5,8,2);
    }
}
