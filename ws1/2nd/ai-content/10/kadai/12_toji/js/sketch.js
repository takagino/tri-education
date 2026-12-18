const headlineEl = document.getElementById('headline');
const hudEl = document.getElementById('hud');
const btnConnect = document.getElementById('btn-connect');
const connectLabelEl = btnConnect.querySelector('.connect-label');
const statusDotEl = document.querySelector('.status-dot');
const formEl = document.getElementById('form');
const inputEl = document.getElementById('text-input');
const sensorValueEl = document.getElementById('sensor-value');
const weightValueEl = document.getElementById('weight-value');
const trackingValueEl = document.getElementById('tracking-value');
const sensorMeterEl = document.querySelector('.sensor-meter');
let currentChars = [];
let bursting = false;
let connectionFailed = false;

function renderWord(text) {
  gsap.killTweensOf(currentChars);
  currentChars = [];
  bursting = false;
  headlineEl.replaceChildren();
  headlineEl.setAttribute('aria-label', text);

  for (const word of text.split(/\s+/)) {
    const wordEl = document.createElement('span');
    wordEl.className = 'word';
    wordEl.setAttribute('aria-hidden', 'true');

    for (const ch of word) {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch;
      wordEl.appendChild(span);
      currentChars.push(span);
    }

    headlineEl.appendChild(wordEl);
  }

  gsap.from(currentChars, {
    y: -50,
    opacity: 0,
    scale: 1.35,
    duration: 0.55,
    stagger: 0.035,
    ease: 'back.out(1.7)'
  });
}

function burstWord() {
  if (!Sensor.isConnected || bursting || currentChars.length === 0) return;

  bursting = true;
  const intensity = Sensor.value;
  const spread = 100 + intensity * 220;
  const colors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c'];

  gsap.to(currentChars, {
    x: () => gsap.utils.random(-spread, spread),
    y: () => gsap.utils.random(-spread * 0.7, spread * 0.7),
    rotation: () => gsap.utils.random(-360, 360),
    scale: () => gsap.utils.random(0.6, 1.8),
    color: () => colors[Math.floor(Math.random() * colors.length)],
    opacity: 0,
    duration: 0.9,
    stagger: 0.02,
    ease: 'power3.out',
    onComplete: () => {
      gsap.to(currentChars, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        color: '#f8fafc',
        opacity: 1,
        duration: 0.8,
        stagger: 0.03,
        ease: 'elastic.out(1, 0.55)',
        onComplete: () => {
          bursting = false;
        }
      });
    }
  });
}

renderWord(headlineEl.textContent);

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = inputEl.value.trim();
  if (text) {
    renderWord(text);
    inputEl.value = '';
  }
});

headlineEl.addEventListener('click', burstWord);

window.addEventListener('mousemove', (event) => {
  if (bursting) return;

  const sensorValue = Sensor.isConnected ? Sensor.value : 0;
  const mouseX = event.clientX;
  const mouseY = event.clientY;
  const maxDist = 140;
  const maxPower = 75 * (1 + sensorValue);

  for (const ch of currentChars) {
    const rect = ch.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - mouseX;
    const dy = rect.top + rect.height / 2 - mouseY;
    const dist = Math.hypot(dx, dy);

    if (dist < maxDist && dist > 0) {
      const power = (1 - dist / maxDist) * maxPower;
      gsap.to(ch, {
        x: -(dx / dist) * power,
        y: -(dy / dist) * power,
        scale: 1 + sensorValue * 0.25,
        color: '#b6ef44',
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    } else {
      gsap.to(ch, {
        scale: 1,
        color: '#f8fafc',
        duration: 0.3,
        overwrite: 'auto'
      });
    }
  }
});

btnConnect.addEventListener('click', () => {
  connectionFailed = false;
  btnConnect.disabled = true;
  connectLabelEl.textContent = '接続中...';
  Sensor.connect().then(() => {
    if (!Sensor.isConnected) {
      connectionFailed = true;
      btnConnect.disabled = false;
      connectLabelEl.textContent = '再接続';
    }
  });
});

function loop() {
  if (Sensor.isConnected) {
    Sensor.update();
    btnConnect.style.display = 'none';
    statusDotEl.classList.add('is-connected');

    const value = Sensor.value;
    const weight = Math.round(100 + value * 800);
    const tracking = (0.12 - value * 0.17).toFixed(3) + 'em';
    const skew = ((0.5 - value) * 20).toFixed(1) + 'deg';
    const percent = Math.round(value * 100);

    document.documentElement.style.setProperty('--weight', weight);
    document.documentElement.style.setProperty('--tracking', tracking);
    document.documentElement.style.setProperty('--skew', skew);
    document.documentElement.style.setProperty('--sensor-level', value.toFixed(3));
    document.documentElement.style.setProperty('--glow', `${(value * 24).toFixed(1)}px`);
    sensorValueEl.textContent = `${String(percent).padStart(2, '0')}%`;
    weightValueEl.textContent = String(weight);
    trackingValueEl.textContent = tracking;
    sensorMeterEl.setAttribute('aria-valuenow', String(percent));
    hudEl.textContent = `Arduino接続中 | 距離反応: ${value.toFixed(2)} (raw: ${Sensor.rawValue}) | 太さ: ${weight}`;
  } else if (!btnConnect.disabled) {
    statusDotEl.classList.remove('is-connected');
    hudEl.textContent = connectionFailed
      ? '接続できませんでした。Arduinoとブラウザを確認してください。'
      : 'Arduinoの距離センサーを接続してください';
  }

  requestAnimationFrame(loop);
}

loop();
