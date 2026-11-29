// チャレンジ1：パスワード検証＆確認一致チェック
const pwMain = document.getElementById('pw-main');
const pwConfirm = document.getElementById('pw-confirm');
const pwMessage = document.getElementById('pw-message');
const pwCheckBtn = document.getElementById('pw-check-btn');
const pwSubmitBtn = document.getElementById('pw-submit-btn');

const showPwMessage = (text, isError) => {
  pwMessage.classList.remove('is-error', 'is-ok');
  pwMessage.textContent = text;

  if (isError) {
    pwMessage.classList.add('is-error');
    pwSubmitBtn.setAttribute('disabled', 'true');
  } else {
    pwMessage.classList.add('is-ok');
    pwSubmitBtn.removeAttribute('disabled');
  }
};

const validatePassword = () => {
  const val1 = pwMain.value;
  const val2 = pwConfirm.value;

  if (val1 === '' || val2 === '') {
    showPwMessage('両方のパスワードを入力してください', true);
    return;
  }

  if (val1.length < 8) {
    showPwMessage('8文字以上で入力してください', true);
    return;
  }

  if (val1 !== val2) {
    showPwMessage('確認用パスワードが一致しません', true);
    return;
  }

  showPwMessage('登録可能な安全なパスワードです', false);
};

pwCheckBtn.addEventListener('click', () => {
  validatePassword();
});

pwSubmitBtn.addEventListener('click', () => {
  pwMessage.textContent = '登録が完了しました';
});

// チャレンジ2：ループ循環スライドショー
const slideImage = document.getElementById('slide-image');
const slideCaption = document.getElementById('slide-caption');
const prevSlideBtn = document.getElementById('prev-slide-btn');
const nextSlideBtn = document.getElementById('next-slide-btn');
const dotBtns = document.querySelectorAll('.dot-btn');

const slideImages = [
  'https://picsum.photos/id/1015/600/280',
  'https://picsum.photos/id/1018/600/280',
  'https://picsum.photos/id/1036/600/280',
  'https://picsum.photos/id/1043/600/280'
];

const slideTitles = [
  '1枚目：静寂のフィヨルド',
  '2枚目：ハイランドの山並み',
  '3枚目：白銀の雪原',
  '4枚目：夕暮れのアルプス'
];

let currentSlide = 0;

const showSlide = (index) => {
  currentSlide = index;
  slideImage.setAttribute('src', slideImages[index]);
  slideCaption.textContent = slideTitles[index];

  for (let i = 0; i < dotBtns.length; i++) {
    dotBtns[i].classList.remove('is-active');
  }
  dotBtns[index].classList.add('is-active');
};

showSlide(0);

nextSlideBtn.addEventListener('click', () => {
  currentSlide++;
  if (currentSlide >= slideTitles.length) {
    currentSlide = 0;
  }
  showSlide(currentSlide);
});

prevSlideBtn.addEventListener('click', () => {
  currentSlide--;
  if (currentSlide < 0) {
    currentSlide = slideTitles.length - 1;
  }
  showSlide(currentSlide);
});

for (let i = 0; i < dotBtns.length; i++) {
  dotBtns[i].addEventListener('click', () => {
    showSlide(i);
  });
}

// チャレンジ3：ビンゴ番号抽選機（1〜15・履歴＆リセット付き）
const bingoCurrent = document.getElementById('bingo-current');
const bingoRemaining = document.getElementById('bingo-remaining');
const bingoDrawBtn = document.getElementById('bingo-draw-btn');
const bingoResetBtn = document.getElementById('bingo-reset-btn');
const bingoHistory = document.getElementById('bingo-history');

let bingoNumbers = [];
let drawnNumbers = [];

const initBingo = () => {
  bingoNumbers = [];
  drawnNumbers = [];

  for (let i = 1; i <= 15; i++) {
    bingoNumbers.push(i);
  }

  bingoCurrent.textContent = '-';
  bingoRemaining.textContent = `残り：${bingoNumbers.length}個`;
  bingoHistory.innerHTML = '';
  bingoDrawBtn.removeAttribute('disabled');
};

initBingo();

bingoDrawBtn.addEventListener('click', () => {
  if (bingoNumbers.length > 0) {
    const randomIndex = Math.floor(Math.random() * bingoNumbers.length);
    const pickedNumber = bingoNumbers.splice(randomIndex, 1)[0];

    drawnNumbers.push(pickedNumber);
    bingoCurrent.textContent = pickedNumber;

    let historyHtml = '';
    for (let i = 0; i < drawnNumbers.length; i++) {
      historyHtml += `<span class="ball">${drawnNumbers[i]}</span>`;
    }
    bingoHistory.innerHTML = historyHtml;

    if (bingoNumbers.length > 0) {
      bingoRemaining.textContent = `残り：${bingoNumbers.length}個`;
    } else {
      bingoRemaining.textContent = 'すべて引き終わりました';
      bingoDrawBtn.setAttribute('disabled', 'true');
    }
  }
});

bingoResetBtn.addEventListener('click', () => {
  initBingo();
});

// チャレンジ4：3連おみくじガチャ（連続重複防止＆特賞判定）
const tripleGachaBtn = document.getElementById('triple-gacha-btn');
const tripleResultList = document.getElementById('triple-result-list');
const jackpotBanner = document.getElementById('jackpot-banner');

const omikujiTypes = ['大吉', '中吉', '小吉', '末吉'];

const hasDaikichi = (results) => {
  for (let i = 0; i < results.length; i++) {
    if (results[i] === '大吉') {
      return true;
    }
  }
  return false;
};

tripleGachaBtn.addEventListener('click', () => {
  const roundResults = [];
  let lastPick = -1;

  for (let i = 0; i < 3; i++) {
    let newPick = Math.floor(Math.random() * omikujiTypes.length);
    while (newPick === lastPick) {
      newPick = Math.floor(Math.random() * omikujiTypes.length);
    }
    roundResults.push(omikujiTypes[newPick]);
    lastPick = newPick;
  }

  let listHtml = '';
  for (let i = 0; i < roundResults.length; i++) {
    listHtml += `<li>${i + 1}回目：${roundResults[i]}</li>`;
  }
  tripleResultList.innerHTML = listHtml;

  const isJackpot = hasDaikichi(roundResults);
  if (isJackpot) {
    jackpotBanner.textContent = '大吉が出ました。おめでとうございます。';
    jackpotBanner.classList.add('is-jackpot');
  } else {
    jackpotBanner.textContent = 'また挑戦してみよう';
    jackpotBanner.classList.remove('is-jackpot');
  }
});

// チャレンジ5：カスタムツアー見積もり＆予約確認モーダル（発展総合）
const planBtns = document.querySelectorAll('.plan-btn');
const randomPlanBtn = document.getElementById('random-plan-btn');
const planImage = document.getElementById('plan-image');
const planTitle = document.getElementById('plan-title');
const planUnitPrice = document.getElementById('plan-unit-price');

const minusBtn = document.getElementById('minus-btn');
const plusBtn = document.getElementById('plus-btn');
const peopleCount = document.getElementById('people-count');
const totalPrice = document.getElementById('total-price');

const openConfirmBtn = document.getElementById('open-confirm-btn');
const confirmModal = document.getElementById('confirm-modal');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalIcon = document.getElementById('close-modal-icon');
const backBtn = document.getElementById('back-btn');

const modalPlanTitle = document.getElementById('modal-plan-title');
const modalPeopleCount = document.getElementById('modal-people-count');
const modalTotalPrice = document.getElementById('modal-total-price');

const planTitles = [
  '北海道グルメ満喫 3日間',
  '京都・古都の歴史めぐり 3日間',
  '沖縄美ら海リゾート滞在 4日間'
];

const planImages = [
  'https://picsum.photos/id/1018/700/360',
  'https://picsum.photos/id/1043/700/360',
  'https://picsum.photos/id/1015/700/360'
];

const planPrices = [35000, 28000, 42000];

let currentPlanIndex = 0;
let people = 1;

const calcTotal = (unitPrice, count) => {
  return Math.floor(unitPrice * count * 1.1);
};

const updateView = (index) => {
  currentPlanIndex = index;

  planImage.setAttribute('src', planImages[index]);
  planTitle.textContent = planTitles[index];
  planUnitPrice.textContent = planPrices[index];

  for (let i = 0; i < planBtns.length; i++) {
    planBtns[i].classList.remove('is-active');
  }
  planBtns[index].classList.add('is-active');

  peopleCount.textContent = people;
  const total = calcTotal(planPrices[index], people);
  totalPrice.textContent = total;
};

const openConfirmModal = () => {
  const total = calcTotal(planPrices[currentPlanIndex], people);

  modalPlanTitle.textContent = planTitles[currentPlanIndex];
  modalPeopleCount.textContent = `${people}名様`;
  modalTotalPrice.textContent = `${total}円（税込）`;

  confirmModal.classList.add('is-open');
};

const closeConfirmModal = () => {
  confirmModal.classList.remove('is-open');
};

updateView(0);

for (let i = 0; i < planBtns.length; i++) {
  planBtns[i].addEventListener('click', () => {
    updateView(i);
  });
}

randomPlanBtn.addEventListener('click', () => {
  let newIndex = Math.floor(Math.random() * planTitles.length);

  while (newIndex === currentPlanIndex) {
    newIndex = Math.floor(Math.random() * planTitles.length);
  }

  updateView(newIndex);
});

plusBtn.addEventListener('click', () => {
  people++;
  updateView(currentPlanIndex);
});

minusBtn.addEventListener('click', () => {
  if (people > 1) {
    people--;
    updateView(currentPlanIndex);
  }
});

openConfirmBtn.addEventListener('click', () => {
  openConfirmModal();
});

closeModalIcon.addEventListener('click', () => {
  closeConfirmModal();
});

backBtn.addEventListener('click', () => {
  closeConfirmModal();
});

modalOverlay.addEventListener('click', () => {
  closeConfirmModal();
});


// 見本保護：右クリックおよびソース閲覧・開発者ツール用ショートカット禁止
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

document.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  const isCtrlOrCmd = e.ctrlKey || e.metaKey;

  if (
    e.key === 'F12' ||
    (isCtrlOrCmd && e.shiftKey && ['I', 'J', 'C'].includes(key)) ||
    (e.metaKey && e.altKey && ['I', 'J', 'C'].includes(key)) ||
    (isCtrlOrCmd && (key === 'U' || key === 'S'))
  ) {
    e.preventDefault();
  }
});
