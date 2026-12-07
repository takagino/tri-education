// ====================================================
// 1. ニュースカテゴリー絞り込み（イベント委譲）
// ====================================================
const filterGroup = document.getElementById('filter-group');
const filterBtns = document.querySelectorAll('.filter-btn');
const newsItems = document.querySelectorAll('.news-item');

filterGroup.addEventListener('click', (e) => {
  const targetBtn = e.target.closest('.filter-btn');
  if (!targetBtn) {
    return;
  }

  // ボタンの排他制御
  for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].classList.remove('is-active');
  }
  targetBtn.classList.add('is-active');

  // 絞り込み処理
  const selectedFilter = targetBtn.getAttribute('data-filter');

  for (let i = 0; i < newsItems.length; i++) {
    const itemCategory = newsItems[i].getAttribute('data-category');

    if (selectedFilter === 'all' || itemCategory === selectedFilter) {
      newsItems[i].classList.remove('is-hidden');
    } else {
      newsItems[i].classList.add('is-hidden');
    }
  }
});

// ====================================================
// 2. FAQアコーディオン（DOMトラバーサル）
// ====================================================
const faqTriggers = document.querySelectorAll('.faq-trigger');

for (let i = 0; i < faqTriggers.length; i++) {
  faqTriggers[i].addEventListener('click', (e) => {
    // e.currentTarget はイベントを登録した .faq-trigger ボタン自身
    const triggerBtn = e.currentTarget;
    const faqItem = triggerBtn.parentElement;

    faqItem.classList.toggle('is-open');

    const isOpen = faqItem.classList.contains('is-open');
    const icon = triggerBtn.querySelector('.faq-icon');

    if (isOpen) {
      icon.textContent = '−';
      triggerBtn.setAttribute('aria-expanded', 'true');
    } else {
      icon.textContent = '＋';
      triggerBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// ====================================================
// 3. お問い合わせモーダル（イベント委譲で閉じる統合）
// ====================================================
const openContactBtn = document.getElementById('open-contact-btn');
const contactModal = document.getElementById('contact-modal');

const openModal = () => {
  contactModal.classList.add('is-open');
};

const closeModal = () => {
  contactModal.classList.remove('is-open');
};

openContactBtn.addEventListener('click', () => {
  openModal();
});

// モーダル全体の1箇所でクリックを監視し、.js-close-modal 要素なら閉じる
contactModal.addEventListener('click', (e) => {
  const closeTarget = e.target.closest('.js-close-modal');
  if (closeTarget) {
    closeModal();
  }
});
