// 第5章：CSS変数 × 可変フォント（Variable Font）で連続変形
const infoEl = document.getElementById('info');

window.addEventListener('mousemove', (e) => {
  const nx = e.clientX / window.innerWidth;  // 0.0 〜 1.0
  const ny = e.clientY / window.innerHeight; // 0.0 〜 1.0

  // 横位置でフォントの太さ（100〜900）と字間を計算
  const weight = Math.round(100 + nx * 800);
  const tracking = (-0.06 + nx * 0.28).toFixed(3) + 'em';
  // 縦位置で傾き（-24deg 〜 +24deg）を計算
  const skew = ((ny - 0.5) * -48).toFixed(1) + 'deg';

  // CSS変数をGSAPで滑らかに更新
  gsap.to(document.documentElement, {
    '--weight': weight,
    '--tracking': tracking,
    '--skew': skew,
    duration: 0.25,
    ease: 'power2.out'
  });

  infoEl.textContent = `太さ(wght): ${weight}  |  字間: ${tracking}  |  傾き: ${skew}`;
});
