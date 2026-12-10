// 第4章：マウスに反応して逃げる「生きている文字」
const lines = document.querySelectorAll('.line');
const chars = [];

// 1文字ずつ <span> に分割
for (const line of lines) {
  const text = line.textContent;
  line.innerHTML = '';
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    line.appendChild(span);
    chars.push(span);
  }
}

// マウス移動時に各文字との距離を計算
window.addEventListener('mousemove', (e) => {
  const mouseX = e.clientX;
  const mouseY = e.clientY;
  const maxDist = 140; // 反応する半径(px)

  for (const ch of chars) {
    const rect = ch.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = cx - mouseX;
    const dy = cy - mouseY;
    const dist = Math.hypot(dx, dy);

    if (dist < maxDist && dist > 0) {
      const power = (1 - dist / maxDist) * 75;
      const moveX = (dx / dist) * power;
      const moveY = (dy / dist) * power;
      const rot = (dx / dist) * 28;

      gsap.to(ch, {
        x: moveX,
        y: moveY,
        rotation: rot,
        scale: 1.25,
        color: '#ef4444',
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    } else {
      gsap.to(ch, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        color: '#1e293b',
        duration: 0.8,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto'
      });
    }
  }
});
