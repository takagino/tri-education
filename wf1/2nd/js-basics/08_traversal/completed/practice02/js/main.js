// 演習1：文字サイズ変更（イベント委譲 × closest）
const fontSwitcher = document.getElementById('font-switcher');
const fontBtns = document.querySelectorAll('.font-btn');
const previewText = document.getElementById('preview-text');

fontSwitcher.addEventListener('click', (e) => {
  // 1. クリックされた要素から最も近い .font-btn を特定
  const targetBtn = e.target.closest('.font-btn');

  // ボタン以外の余白がクリックされた場合は何もしない
  if (!targetBtn) {
    return;
  }

  // 2. ボタンの排他制御
  for (let i = 0; i < fontBtns.length; i++) {
    fontBtns[i].classList.remove('is-active');
  }
  targetBtn.classList.add('is-active');

  // 3. data-size 属性の値を取得してプレビュー文章に反映
  const newSize = targetBtn.getAttribute('data-size');
  previewText.classList.remove('size-small', 'size-medium', 'size-large');
  previewText.classList.add(newSize);
});

// 演習2：タスクリスト（後から追加された要素の操作）
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');

// 1. 新しいタスクを追加する処理
addTaskBtn.addEventListener('click', () => {
  const taskText = taskInput.value;
  if (taskText === '') {
    return;
  }

  taskList.innerHTML += `
    <li class="task-item">
      <span class="task-title">${taskText}</span>
      <button type="button" class="done-btn">完了</button>
    </li>
  `;

  taskInput.value = '';
});

// 2. 親要素（#task-list）1箇所で「完了」ボタンのクリックを一括監視（イベント委譲）
taskList.addEventListener('click', (e) => {
  const doneBtn = e.target.closest('.done-btn');
  if (!doneBtn) {
    return;
  }

  // DOMトラバーサルで、押されたボタンを包んでいる .task-item を取得
  const taskItem = doneBtn.closest('.task-item');
  taskItem.classList.toggle('is-done');

  if (taskItem.classList.contains('is-done')) {
    doneBtn.textContent = '戻す';
  } else {
    doneBtn.textContent = '完了';
  }
});
