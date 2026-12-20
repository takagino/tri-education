// 演習1：createElementとappendでタグを動的に追加・削除
const tagInput = document.getElementById('tag-input');
const addTagBtn = document.getElementById('add-tag-btn');
const tagList = document.getElementById('tag-list');

addTagBtn.addEventListener('click', () => {
  const text = tagInput.value.trim();

  if (text !== '') {
    const tag = document.createElement('span');
    tag.classList.add('tag-item');
    tag.textContent = `${text} ×`;

    tag.addEventListener('click', () => {
      tag.remove();
    });

    tagList.append(tag);
    tagInput.value = '';
    tagInput.focus();
  }
});

// 演習2：オブジェクト配列からリンク一覧をcreateElementで生成
const resourceList = document.getElementById('resource-list');

const resources = [
  { title: 'MDN Web Docs（JavaScript）', url: 'https://developer.mozilla.org/ja/docs/Web/JavaScript' },
  { title: 'Can I use（ブラウザ対応確認）', url: 'https://caniuse.com/' },
  { title: 'Google Fonts', url: 'https://fonts.google.com/' }
];

for (let i = 0; i < resources.length; i++) {
  const li = document.createElement('li');
  const link = document.createElement('a');

  link.classList.add('resource-link');
  link.textContent = `${resources[i].title} ↗`;
  link.setAttribute('href', resources[i].url);
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');

  li.append(link);
  resourceList.append(li);
}
