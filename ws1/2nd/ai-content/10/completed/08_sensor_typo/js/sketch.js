// 第9章：距離センサー（A7）× インタラクティブ・ポスター
const headlineEl = document.getElementById('headline');
const subEl = document.getElementById('sub');
const hudEl = document.getElementById('hud');
const btnConnect = document.getElementById('btn-connect');

const text = headlineEl.textContent;
headlineEl.innerHTML = '';

// 各文字ごとに「遠い時のバラバラな位置・角度」を記憶させておく
const charData = [];
for (const ch of text) {
  const span = document.createElement('span');
  span.className = 'char';
  span.textContent = ch === ' ' ? '\u00A0' : ch;
  headlineEl.appendChild(span);

  charData.push({
    el: span,
    randX: gsap.utils.random(-280, 280),
    randY: gsap.utils.random(-180, 180),
    randRot: gsap.utils.random(-120, 120)
  });
}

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

// 毎フレーム更新して「遠い＝散らばる」「近い＝ピタッと整列」を制御
function loop() {
  if (Sensor.isConnected) {
    Sensor.update();
  }
  const v = Sensor.isConnected ? Sensor.value : simValue;
  const scatter = 1.0 - v; // 遠いほど 1.0、近いほど 0.0

  for (const item of charData) {
    gsap.set(item.el, {
      x: item.randX * scatter,
      y: item.randY * scatter,
      rotation: item.randRot * scatter,
      scale: 0.7 + v * 0.45,
      opacity: 0.25 + v * 0.75,
      color: v > 0.75 ? '#38bdf8' : '#f8fafc'
    });
  }

  // 近づいたらサブタイトルが浮かび上がる
  gsap.set(subEl, {
    opacity: v > 0.7 ? (v - 0.7) / 0.3 : 0,
    y: (1 - v) * 20
  });

  if (Sensor.isConnected) {
    hudEl.textContent = `Arduino接続中 | Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`;
  } else {
    hudEl.textContent = `マウス横移動でテスト中 (${v.toFixed(2)}) | 右下のボタンでArduino接続`;
  }

  requestAnimationFrame(loop);
}

loop();
