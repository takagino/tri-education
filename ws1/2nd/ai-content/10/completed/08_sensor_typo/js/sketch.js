// 第9章：距離センサー（A7）× タイムライン連携ポスター
const headlineEl = document.getElementById('headline');
const subEl = document.getElementById('sub');
const hudEl = document.getElementById('hud');
const btnConnect = document.getElementById('btn-connect');

const text = headlineEl.textContent;
headlineEl.innerHTML = '';

for (const ch of text) {
  const span = document.createElement('span');
  span.className = 'char';
  span.textContent = ch === ' ' ? '\u00A0' : ch;
  headlineEl.appendChild(span);
}

// 1. タイムラインを一時停止状態（paused: true）で作っておく
const tl = gsap.timeline({ paused: true });

// ステップA：バラバラに散らばった文字が順番に集まる
tl.from('.char', {
  x: () => gsap.utils.random(-280, 280),
  y: () => gsap.utils.random(-180, 180),
  rotation: () => gsap.utils.random(-120, 120),
  scale: 0.6,
  opacity: 0.25,
  duration: 1.0,
  stagger: 0.04,
  ease: 'power2.out'
})
// ステップB：文字がシアンに光り、背景も少し明るくなる
.to('.char', {
  color: '#38bdf8',
  scale: 1.12,
  duration: 0.5,
  stagger: 0.02
})
.to('body', {
  backgroundColor: '#1e293b',
  duration: 0.5
}, '<')
// ステップC：サブタイトルが下から浮かび上がる
.fromTo(subEl,
  { y: 24, opacity: 0 },
  { y: 0, opacity: 1, duration: 0.5 }
);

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

// 2. センサー値（0.0〜1.0）でタイムラインの再生位置を直接コントロール！
function loop() {
  if (Sensor.isConnected) {
    Sensor.update();
  }
  const v = Sensor.isConnected ? Sensor.value : simValue;

  tl.progress(v);

  if (Sensor.isConnected) {
    hudEl.textContent = `Arduino接続中 | Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`;
  } else {
    hudEl.textContent = `マウス横移動でテスト中 (${v.toFixed(2)}) | 右下のボタンでArduino接続`;
  }

  requestAnimationFrame(loop);
}

loop();
