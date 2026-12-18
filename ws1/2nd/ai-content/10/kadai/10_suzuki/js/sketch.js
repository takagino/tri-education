// ScrambleText（文字化け）と Physics2D（重力）のプラグインを GSAP に登録
gsap.registerPlugin(ScrambleTextPlugin, Physics2DPlugin);

const headlineEl = document.getElementById('headline');
const hudEl = document.getElementById('hud');
const meterBar = document.getElementById('meter-bar');
const btnConnect = document.getElementById('btn-connect');

// 暗号っぽく見せるための記号
const CHARS = '!<>-_\\/[]{}=+*^?#%&@░▒▓';
const HYSTERESIS = 0.03;  // しきい値付近でチカチカ切り替わらないための余白
const ORDER = 'left';     // 解読される順番：'left'（左から） / 'random'（ランダム）
const BG_WORD = 'COMPLETE'; // 背景に敷き詰める単語
const BG_ORDER = 'left';    // 背景の解読順：'left'（左上から読む順） / 'random'（ランダム）
const HOLD = 0.5;         // 全部解読されてから落ちるまでの待ち時間（秒）
const REARM_BELOW = 0.3;  // 並び直したあと、値がこれより下がるまで解読しない（一度離れてもらう）

// 'idle'：通常 / 'dropping'：落下〜並び直し中 / 'locked'：離れるのを待っている
let state = 'idle';

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

// --- 1文字ずつ span に分ける ---
const text = headlineEl.textContent;
headlineEl.innerHTML = '';

const chars = [];
for (const ch of text) {
  const span = document.createElement('span');
  span.className = 'char';
  headlineEl.appendChild(span);

  if (ch === ' ') {
    span.textContent = ' '; // スペースはそのまま（暗号化しない）
    continue;
  }
  span.textContent = randomChar();
  chars.push({ el: span, ch, threshold: 0, decoded: false, tween: null });
}

// --- 各文字に「何の値で解読されるか」を割り当てる ---
// 0.05〜0.95 の間に均等に並べる（v=0 で全部暗号、v=1 で全部解読）
function assignThresholds(list, orderType) {
  const order = list.map((_, i) => i);
  if (orderType === 'random') gsap.utils.shuffle(order);
  order.forEach((index, k) => {
    list[index].threshold = 0.05 + 0.9 * (k / Math.max(1, list.length - 1));
  });
}
assignThresholds(chars, ORDER);

// ===== 背景：COMPLETE をびっしり敷き詰める =====
// 文字数が数千になるので、背景は「ずっと動くtween」を使わず、
// 解読するときだけ ScrambleText を使い、うごめきは毎フレーム一部の文字を書き換えて表現する
const bgEl = document.getElementById('bg');
let bgChars = [];

function buildBackground() {
  bgChars.forEach((c) => c.tween && c.tween.kill());
  bgEl.innerHTML = '';

  // 1文字の幅と高さを測って、画面を埋めるのに必要な行数・列数を出す
  const probe = document.createElement('span');
  probe.textContent = 'M'.repeat(20);
  bgEl.appendChild(probe);
  const rect = probe.getBoundingClientRect();
  const cols = Math.ceil(window.innerWidth / (rect.width / 20)) + 1;
  const rows = Math.ceil(window.innerHeight / rect.height) + 1;
  bgEl.innerHTML = '';

  const frag = document.createDocumentFragment();
  bgChars = [];
  let k = 0;
  for (let r = 0; r < rows; r++) {
    const row = document.createElement('div');
    for (let c = 0; c < cols; c++) {
      const span = document.createElement('span');
      span.className = 'bg-char';
      span.textContent = randomChar();
      row.appendChild(span);
      // 行をまたいでも COMPLETECOMPLETE… と続くように
      bgChars.push({ el: span, ch: BG_WORD[k % BG_WORD.length], threshold: 0, decoded: false, tween: null });
      k++;
    }
    frag.appendChild(row);
  }
  bgEl.appendChild(frag);
  assignThresholds(bgChars, BG_ORDER);
}

function decodeBg(c) {
  c.decoded = true;
  c.el.classList.add('is-decoded');
  c.tween = gsap.to(c.el, {
    duration: 0.4,
    ease: 'none',
    scrambleText: { text: c.ch, chars: CHARS, speed: 0.6 }
  });
}

function encodeBg(c) {
  c.decoded = false;
  c.tween && c.tween.kill();
  c.tween = null;
  c.el.classList.remove('is-decoded');
  c.el.textContent = randomChar();
}

function updateBackground(v) {
  // 見出しと同じく、値に応じて1文字ずつ解読・暗号化
  if (state === 'idle') {
    bgChars.forEach((c) => {
      if (!c.decoded && v >= c.threshold) {
        decodeBg(c);
      } else if (c.decoded && v < c.threshold - HYSTERESIS) {
        encodeBg(c);
      }
    });
  }

  // 暗号のままの文字を毎フレームいくつか書き換えて、うごめかせる（近いほど多く）
  const n = Math.round(bgChars.length * (0.01 + v * 0.04));
  for (let i = 0; i < n; i++) {
    const c = bgChars[Math.floor(Math.random() * bgChars.length)];
    if (!c.decoded) c.el.textContent = randomChar();
  }
}

buildBackground();

// 画面サイズが変わったら敷き詰め直す
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildBackground, 200);
});

// --- 状態1：暗号のまま、記号がうごめき続ける ---
function startNoise(c) {
  c.tween = gsap.to(c.el, {
    duration: 0.4,
    ease: 'none',
    scrambleText: { text: randomChar(), chars: CHARS, speed: 0.5 },
    onComplete: () => startNoise(c) // 終わったら次の記号へ（無限ループ）
  });
}

// --- 状態2：値がしきい値を超えたので、この1文字を解読 ---
function decode(c) {
  c.decoded = true;
  c.tween && c.tween.kill();
  c.el.classList.add('is-decoded');
  c.tween = gsap.to(c.el, {
    duration: 0.5,
    ease: 'none',
    scrambleText: { text: c.ch, chars: CHARS, revealDelay: 0.2, speed: 0.6 }
  });
}

// --- 状態3：値が下がったので、この1文字を暗号に戻す ---
function encode(c) {
  c.decoded = false;
  c.tween && c.tween.kill();
  c.el.classList.remove('is-decoded');
  startNoise(c);
}

// --- 全部解読されたら：重力で落とす → 暗号文字を上から落として並べ直す ---
function playDropSequence() {
  state = 'dropping';
  const els = chars.map((c) => c.el);

  const tl = gsap.timeline({
    onComplete: () => {
      chars.forEach(startNoise); // 並び終わったら、また記号がうごめき始める
      state = 'locked';
    }
  });

  // 1. 少し待って、読ませる時間をつくる
  tl.to({}, { duration: HOLD });

  // 2. 左の文字から順に、重力で放り投げられるように落ちる
  chars.forEach((c, i) => {
    tl.to(c.el, {
      duration: 1.8,
      ease: 'none',
      physics2D: {
        velocity: gsap.utils.random(150, 350),  // 最初の勢い
        angle: gsap.utils.random(-120, -60),    // 少し上向きに飛び出す（-90が真上）
        gravity: 1800                           // 重力の強さ
      },
      rotation: gsap.utils.random(-200, 200)
    }, HOLD + i * 0.08); // 0.08秒ずつ遅らせて左から順に
  });

  // 3. 画面の外に落ちたら、文字を暗号に戻して画面の上へ移動させておく
  tl.add(() => {
    chars.forEach((c) => {
      c.tween && c.tween.kill();
      c.decoded = false;
      c.el.classList.remove('is-decoded');
      c.el.textContent = randomChar();
    });
    bgChars.forEach((c) => c.decoded && encodeBg(c)); // 背景もまとめて暗号に戻す
    gsap.set(els, { x: 0, y: -window.innerHeight, rotation: 0 });
  });

  // 4. 暗号文字が上から左の文字から順に落ちてきて、元の位置に並ぶ
  tl.to(els, {
    y: 0,
    duration: 0.9,
    ease: 'bounce.out', // 着地してぽんぽん跳ねる
    stagger: 0.06
  });
}

chars.forEach(startNoise);

let simValue = 0; // 未接続時のマウステスト値（0.0〜1.0）

window.addEventListener('mousemove', (e) => {
  simValue = e.clientX / window.innerWidth;
});

btnConnect.addEventListener('click', async () => {
  await Sensor.connect();
  if (Sensor.isConnected) {
    btnConnect.style.display = 'none';
  }
});

function loop() {
  if (Sensor.isConnected) {
    Sensor.update();
  }
  const v = Sensor.isConnected ? Sensor.value : simValue;

  // 並び直したあとは、値が下がる（一度離れる）まで解読を止めておく
  if (state === 'locked' && v < REARM_BELOW) {
    state = 'idle';
  }

  updateBackground(v);

  chars.forEach((c) => {
    if (state !== 'idle') {
      if (state === 'locked') c.tween.timeScale(0.3 + v * 3);
      return; // 落下中・ロック中は解読の判定をしない
    }

    if (!c.decoded && v >= c.threshold) {
      decode(c);
    } else if (c.decoded && v < c.threshold - HYSTERESIS) {
      encode(c);
    }

    // 暗号の文字は、近づくほど速くうごめく
    if (!c.decoded) {
      c.tween.timeScale(0.3 + v * 3);
    }
  });

  const count = chars.filter((c) => c.decoded).length;

  // 全部の文字が解読されたら落下演出スタート
  if (state === 'idle' && count === chars.length) {
    playDropSequence();
  }
  meterBar.style.width = `${v * 100}%`;

  const status = state === 'locked' ? '一度離れてください' : `解読 ${count}/${chars.length}`;
  if (Sensor.isConnected) {
    hudEl.textContent = `Arduino接続中 | Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue}) | ${status}`;
  } else {
    hudEl.textContent = `マウス横移動でテスト中 (${v.toFixed(2)}) | ${status}`;
  }

  requestAnimationFrame(loop);
}

loop();
