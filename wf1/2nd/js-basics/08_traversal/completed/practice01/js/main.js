// 演習1：カード内の要素操作（parentElement / nextElementSibling）
const memoBtns = document.querySelectorAll('.memo-btn');

for (let i = 0; i < memoBtns.length; i++) {
  memoBtns[i].addEventListener('click', () => {
    // 1. 親要素（.memo-card）を取得して .is-active をトグル
    const card = memoBtns[i].parentElement;
    card.classList.toggle('is-active');

    // 2. 次の兄弟要素（.memo-detail）を取得して .is-visible をトグル
    const detail = memoBtns[i].nextElementSibling;
    detail.classList.toggle('is-visible');
  });
}

// 演習2：複数配置のFAQアコーディオン
const faqBtns = document.querySelectorAll('.faq-question');

for (let i = 0; i < faqBtns.length; i++) {
  faqBtns[i].addEventListener('click', () => {
    // 1. 親要素（.faq-item）を取得して .is-open をトグル
    const faqItem = faqBtns[i].parentElement;
    faqItem.classList.toggle('is-open');

    // 2. ボタン内のアイコン（＋ / −）を開閉状態に合わせて更新
    const icon = faqBtns[i].querySelector('.faq-icon');
    if (faqItem.classList.contains('is-open')) {
      icon.textContent = '−';
    } else {
      icon.textContent = '＋';
    }
  });
}
