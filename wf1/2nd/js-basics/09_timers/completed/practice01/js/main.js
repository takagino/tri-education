// 演習1：シェア用URLコピー（連打対策付き setTimeout）
const copyBtn = document.getElementById('copy-btn');
let copyTimerId = null;

copyBtn.addEventListener('click', () => {
  if (copyTimerId !== null) {
    clearTimeout(copyTimerId);
  }

  copyBtn.textContent = 'コピーしました';
  copyBtn.classList.add('is-copied');

  copyTimerId = setTimeout(() => {
    copyBtn.textContent = 'URLをコピー';
    copyBtn.classList.remove('is-copied');
    copyTimerId = null;
  }, 2000);
});

// 演習2：ボタンで始まる1秒カウンター（二重起動防止付き setInterval）
const counterDisplay = document.getElementById('counter-display');
const counterStartBtn = document.getElementById('counter-start-btn');
let count = 0;
let counterTimerId = null;

counterStartBtn.addEventListener('click', () => {
  if (counterTimerId !== null) {
    return;
  }

  counterTimerId = setInterval(() => {
    count++;
    counterDisplay.textContent = `現在のカウント：${count}`;
  }, 1000);
});

// 演習3：3秒後に自動で消えるトースト通知（連打対策付き）
const saveBtn = document.getElementById('save-btn');
const toast = document.getElementById('toast');
let toastTimerId = null;

saveBtn.addEventListener('click', () => {
  if (toastTimerId !== null) {
    clearTimeout(toastTimerId);
  }

  toast.classList.add('is-visible');

  toastTimerId = setTimeout(() => {
    toast.classList.remove('is-visible');
    toastTimerId = null;
  }, 3000);
});

// 演習4：二重起動しないストップウォッチ
const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const resetBtn = document.getElementById('reset-btn');

let seconds = 0;
let stopwatchId = null;

const stopStopwatch = () => {
  if (stopwatchId !== null) {
    clearInterval(stopwatchId);
    stopwatchId = null;
  }
};

startBtn.addEventListener('click', () => {
  if (stopwatchId !== null) {
    return;
  }

  stopwatchId = setInterval(() => {
    seconds++;
    timerDisplay.textContent = seconds;
  }, 1000);
});

stopBtn.addEventListener('click', () => {
  stopStopwatch();
});

resetBtn.addEventListener('click', () => {
  stopStopwatch();
  seconds = 0;
  timerDisplay.textContent = seconds;
});
