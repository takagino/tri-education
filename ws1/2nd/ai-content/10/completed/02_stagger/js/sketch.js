// 第3章：1文字ずつ分割して stagger で順番に動かす
const logoEl = document.getElementById('logo');
const originalText = logoEl.textContent;

// 文字列を1文字ずつ <span class="char"> に分割する
logoEl.innerHTML = '';
for (const ch of originalText) {
  const span = document.createElement('span');
  span.className = 'char';
  span.textContent = ch === ' ' ? '\u00A0' : ch;
  logoEl.appendChild(span);
}

// 1. ウェーブ登場
function playWave() {
  gsap.fromTo(
    '.char',
    { y: 60, opacity: 0, scale: 0.5 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.7,
      stagger: 0.05,
      ease: 'back.out(2)'
    }
  );
}

// 2. ランダム方向から飛び込む
function playRandomBounce() {
  gsap.fromTo(
    '.char',
    {
      x: () => gsap.utils.random(-200, 200),
      y: () => gsap.utils.random(-150, 150),
      rotation: () => gsap.utils.random(-180, 180),
      opacity: 0
    },
    {
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      duration: 0.9,
      stagger: { each: 0.04, from: 'center' },
      ease: 'elastic.out(1, 0.6)'
    }
  );
}

// 3. くるっと回転ウェーブ
function playSpin() {
  gsap.fromTo(
    '.char',
    { rotationY: 0, color: '#ffffff' },
    {
      rotationY: 360,
      color: '#38bdf8',
      duration: 0.8,
      stagger: 0.04,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: 1
    }
  );
}

playWave();

document.getElementById('btn-wave').addEventListener('click', playWave);
document.getElementById('btn-bounce').addEventListener('click', playRandomBounce);
document.getElementById('btn-spin').addEventListener('click', playSpin);
