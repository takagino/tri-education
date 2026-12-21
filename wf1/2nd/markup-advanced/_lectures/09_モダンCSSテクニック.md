# 09_モダンCSSテクニック

### HTML+CSS（火1-2 / 水1）

[00_導入](https://app.notion.com/p/00_-3c8bdf471aca80e3a92afe2bc6031e14?pvs=21)

[01_**環境設定と確認課題**](https://app.notion.com/p/01_-3f0bdf471aca80d0b9acf946b73cceaf?pvs=21)

[**02_CSS設計とBEM**](https://app.notion.com/p/02_CSS-BEM-3f1bdf471aca80f7b23cc380f650eb0f?pvs=21)

[03_CSSプリプロセッサ](https://app.notion.com/p/03_CSS-3f1bdf471aca801aaefedf63d430a800?pvs=21)

[04_相対単位の使い分け](https://app.notion.com/p/04_-405bdf471aca801e8053c3b9af7384d2?pvs=21)

[**05_モダン・レスポンシブWebデザイン**](https://app.notion.com/p/05_Responsive-41abdf471aca8033990ec380f650eb0f?pvs=21)

[**06_Webサイトパフォーマンス**](https://app.notion.com/p/06_Performance)

[**07_Webアクセシビリティ**](https://app.notion.com/p/07_Accessibility)

[**08_複雑なレイアウト**](https://app.notion.com/p/08_Layout)

**09_モダンCSSテクニック**

---

# 1. はじめに

これまでの授業では、BEMによるCSS設計、Sass、レスポンシブ対応、パフォーマンス、アクセシビリティ、そして複雑なレイアウトパターンを学んできました。

かつてのWeb制作では、「親要素の見た目を変える」「パーツの幅に合わせてデザインを切り替える」「入力中やチェック状態で親カードを装飾する」といった処理の多くに、**JavaScriptや大量の補助クラス** が必要でした。

しかし現在のCSSは大きく進化し、**CSSだけで賢く条件分岐・状態制御・詳細度管理ができる** ようになっています。
本単元では、JavaScriptに頼らずCSSの力で設計をシンプルにし、次の **単元10（GSAP等のアニメーション）** や **最終課題** でそのまま即戦力になるモダンCSSテクニックを習得します。

---

# 2. 今回学ぶこと

| 章 | テーマ | 主なテクニック |
| --- | --- | --- |
| **3章** | **条件分岐するセレクタ** | `:has()`（親・兄弟での条件分岐）、`:not()`（除外指定） |
| **4章** | **セレクタ整理と詳細度制御** | `:is()`（セレクタの短縮）、`:where()`（詳細度ゼロの活用） |
| **5章** | **動的に使えるCSS変数** | CSSカスタムプロパティ（`--var`）とSass変数（`$var`）の違い・活用 |
| **6章** | **パーツ幅でのレスポンシブ** | コンテナクエリ（`@container` / `container-type` / `cqw`） |
| **7章** | **最終課題で差がつくフォームUI** | `:focus-within` / `accent-color` / `:user-invalid` / 自作ラジオ・チェックボックス |

---

## 2-1. サンプルデータの準備

本資料の各テクニックは、サンプルサイト **`12-modern-css`** で実際にコードを追加・編集しながら動作確認できます。

- **作業用フォルダ**：`12-modern-css/starter/`（実装箇所に `TODO` コメント付き）
- **完成見本フォルダ**：`12-modern-css/completed/`

1. `12-modern-css/starter/sass/style.scss` を開き、**Watch Sass** を起動する。
2. `12-modern-css/starter/index.html` を **Live Server** で開き、`completed/` と見比べながら進める準備をしよう。

---

# 3. 条件分岐する最強セレクタ：`:has()` と `:not()`

## 3-1. 親や兄弟の状態でスタイルを変える「親セレクタ」：`:has()`

従来のCSSは「親から子（`.card .card__title`）」しか指定できず、**「子要素の状態を見て親のスタイルを変える」** ことはできませんでした。
`:has()` を使うと、**「特定の要素や状態を持っている親（または兄要素）」** をCSSだけで選択できます。

```css
/* 基本構文：〇〇 を中に持っている .parent にスタイルを当てる */
.parent:has(〇〇) { ... }
```

### ① 画像の有無でカードの余白・レイアウトを切り替える

同じ `.card` コンポーネントでも、「サムネイル画像があるカード」と「テキストだけのカード」でレイアウトを変えたい場面で威力を発揮します。

```scss
.card {
  display: grid;
  gap: rem(16);
  padding: rem(24);
  background-color: #fff;

  // 画像（.card__thumb）を含まないカードは背景色を変えて目立たせる
  &:not(:has(.card__thumb)) {
    background-color: #f8fafc;
    border-left: 4px solid #256be6;
  }

  // 画像があるカードだけ横並び2カラムにする
  &:has(.card__thumb) {
    grid-template-columns: 160px 1fr;
  }
}
```

### ② チェックボックスやラジオボタンで「親カード全体」をハイライトする

アンケートや料金プラン選択で、中の `<input type="radio">` や `<input type="checkbox">` がチェックされたとき、JavaScriptなしでカード全体の枠線や背景色を変えられます。

```html
<label class="plan-card">
  <input type="radio" name="plan" value="standard">
  <span class="plan-card__title">スタンダードプラン</span>
</label>
```

```scss
.plan-card {
  display: block;
  padding: rem(20);
  border: 2px solid #cbd5e1;
  border-radius: rem(12);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  // 中の input が :checked になったとき、親の .plan-card を装飾！
  &:has(input:checked) {
    border-color: #256be6;
    background-color: #eff6ff;
  }
}
```

### ③ ドロワーメニューやモーダルが開いたら「背面のスクロール」を止める

以前は JS で `document.body.classList.add('is-fixed')` のように制御していた背面スクロール禁止も、`body:has(...)` で1行で書けます。

```css
/* .gnav に .is-open が付いたとき（または <dialog open> が開いているとき）背面スクロールを停止 */
body:has(.gnav.is-open),
body:has(dialog[open]) {
  overflow: hidden;
}
```

### ④ サブメニューを持つナビ項目にだけ矢印を付ける

```scss
// 子要素に .gnav__sub を持つメニュー項目にだけ下向きアイコンを表示
.gnav__item:has(> .gnav__sub) > .gnav__link::after {
  content: "▼";
  margin-left: rem(6);
  font-size: 0.75em;
}
```

### ⑤ 要素の「個数」でレイアウトを変える（数量クエリ）

「アイテムが4つ以上あるときだけグリッドの列数を変える」といった制御も可能です。

```scss
.gallery {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: rem(16);

  // 直下の子要素が 4つ以上 ある場合だけ3カラムにする
  &:has(> :nth-child(4)) {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

### 📝 練習問題 1（`:has()`）
**`12-modern-css/starter/sass/style.scss`** の `TODO [練習1]` を実装しよう。
- **お題**：フォーム `.ex-has-form` の中に「不正な入力欄（`:user-invalid`）」が1つでもあるとき、中の送信ボタン（`.ex-has-form__submit`）を半透明（`opacity: 0.4`）かつクリック不可（`pointer-events: none`）にしてみよう（例以外のメールアドレスを入れて確認しよう）。

<details>
<summary>解答例を見る</summary>

```scss
.ex-has-form:has(:user-invalid) .ex-has-form__submit {
  opacity: 0.4;
  pointer-events: none;
}
```

</details>

---

## 3-2. 特定の要素・状態を除外する：`:not()`

`:not()` は、**「指定した条件に当てはまらない要素だけ」** を選択する疑似クラスです。

### ① 最後の要素以外にだけ境界線や余白を入れる

```scss
// 最後の <li> 以外にだけ下線を引く
.news__item:not(:last-child) {
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: rem(16);
  margin-bottom: rem(16);
}
```

※ 単純な「要素間の余白」だけであれば、今は親に `display: flex; flex-direction: column; gap: rem(16);` や `display: grid; gap: rem(16);` を書く方がよりシンプルです。`border-bottom` のように「余白以外のスタイルを最後だけ消したい」場合に `:not(:last-child)` が活躍します。

### ② 無効状態のボタンをホバー対象から外す

現在の `:not()` は **カンマ区切りで複数の条件** をまとめて書けます。

```scss
// disabled 属性も .is-disabled クラスも付いていないボタンだけホバーで浮かせる
.btn:not(:disabled, .is-disabled):hover {
  transform: translateY(-2px);
  opacity: 0.9;
}
```

### ③ 見出しやアイコン以外のテキストだけを狙う

```scss
// 先頭の要素（:first-child）以外の段落に上余白をつける
.article__body > p:not(:first-child) {
  margin-top: 1.5em;
}
```

> 💡 **注意：`:not()` の詳細度**
> `:not()` 自体は詳細度を持ちませんが、**カッコの中に書いたセレクタの詳細度はそのまま加算** されます。たとえば `.btn:not(.is-disabled)` はクラス2個分の詳細度（`0, 2, 0`）になります。

### 📝 練習問題 2（`:not()`）
**`12-modern-css/starter/sass/style.scss`** の `TODO [練習2]` を実装しよう。
- **お題**：パンくずリスト `.ex-breadcrumb` の各 `<li>` の後ろ（`::after`）に区切り文字 `" > "` を表示したいが、**最後の項目（`:last-child`）の後ろには付けない** ように `:not()` を使って書いてみよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-breadcrumb li:not(:last-child)::after {
  content: " > ";
  color: #94a3b8;
  margin-inline: 6px;
}
```

</details>

---

# 4. セレクタを整理し、詳細度を操る：`:is()` と `:where()`

## 4-1. 長いセレクタをスッキリまとめる：`:is()`

同じスタイルを複数のセレクタに当てたいとき、何度も親セレクタを書き直す手間を省けます。

```css
/* ❌ 旧来：親の .article や状態を何度も書く必要がある */
.article h2,
.article h3,
.article h4 {
  margin-top: 2em;
  line-height: 1.4;
}

/* ⭕️ モダン：:is() でスッキリ1行にまとめる */
.article :is(h2, h3, h4) {
  margin-top: 2em;
  line-height: 1.4;
}
```

アクセシビリティ対応でよく使う `:hover` と `:focus-visible` の同時指定にも非常に便利です。

```scss
.card__link:is(:hover, :focus-visible) {
  color: #256be6;
  text-decoration: underline;
}
```

---

## 4-2. 詳細度「0」で上書きしやすい設計を作る：`:where()`

`:where()` は、書き方も見た目も `:is()` とまったく同じですが、**「カッコ内に何を入れても、全体の詳細度が必ず `0` になる」** という強力な特徴があります。

```css
/* :is() の場合 → IDセレクタ(#header)に引きずられて詳細度が「1, 0, 1」と非常に強くなる */
:is(#header, .footer) a {
  color: #334155;
}

/* :where() の場合 → 何を書いても詳細度が「0, 0, 0」！ */
:where(#header, .footer) a {
  color: #334155;
}
```

### なぜ詳細度 `0` がうれしいのか？（BEM設計との相性）

第2回「CSS設計とBEM」で学んだとおり、CSSは詳細度が高くなりすぎると **「後からModifierクラスで上書きしたいのに負けて効かない！」** という事故が起きます。

共通のベーススタイルや簡易リセットを `:where()` で囲っておくと、**あとから単体クラス（`.btn--primary` など）を書くだけで必ず上書きできる** ようになります。

```scss
// ベースとなるリンクや見出しの初期化を :where() で書いておく（詳細度 0）
:where(.article) :where(h2, h3) {
  margin-top: rem(32);
  color: #1e293b;
}

// 後から1クラス書くだけで、詳細度バトルなしに確実に上書きできる！
.heading--accent {
  margin-top: 0;
  color: #b45309;
}
```

---

## 4-3. `:is()` と `:where()` の違いまとめ

| 擬似クラス | 働き | 詳細度（Specificity） | 主な使いどころ |
| --- | --- | --- | --- |
| **`:is(...)`** | 複数のセレクタをまとめる | **カッコ内で最も強いセレクタ** に合わせる | セレクタの短縮、`:is(:hover, :focus-visible)` |
| **`:where(...)`** | 複数のセレクタをまとめる | **常に `0`（最弱）** | リセットCSS、ベーススタイル、上書きを前提とした共通パーツ |

> 💡 **補足：`@layer`（カスケードレイヤー）について**
> 大規模なCSS設計では、`@layer reset, base, components, utilities;` のように「CSSの優先順位の階層（レイヤー）」自体を定義する `@layer` という仕組みもあります。詳しくは2年前期に学ぶ本格的なCSS設計（FLOCSS 等）と合わせて扱います。

### 📝 練習問題 3（`:is()` / `:where()`）
1. **`12-modern-css/starter/sass/style.scss`** の `TODO [練習3]` を実装しよう。
   - **お題**：`:where(.ex-card) :where(h4, p)` で基本の文字色（`#475569`）と太字を指定したあと、単体クラス `.ex-card__highlight`（文字色 `#f97316`）を当てて、`:where()` なら詳細度0なので簡単に上書きできることを確認しよう。
2. **詳細度クイズ**：`.card :is(#main, .sub) h3` と `.card :where(#main, .sub) h3` のうち、単体クラス `.title--red` で勝ちやすいのはどちらか考えてみよう。

<details>
<summary>解答例を見る</summary>

```scss
:where(.ex-card) :where(h4, p) {
  color: #475569;
  font-weight: 700;
}

.ex-card__highlight {
  color: #f97316; // :where() 側は詳細度0なので必ず勝てる！
}
```
- **クイズの答え**：後者（`:where(#main, .sub)` の方）。`:is()` は最も強い `#main` に引きずられて詳細度が `1, 1, 1` になるためです。

</details>

---

# 5. ブラウザ上で動的に変わる変数：CSSカスタムプロパティ（`--var`）

第3回「CSSプリプロセッサ（Sass）」で `$color-main: #256be6;` のような **Sass変数** を学びました。
一方で、ブラウザ標準の機能として **`--main-color: #256be6;`** のように書く **CSSカスタムプロパティ（CSS変数）** があります。

## 5-1. Sass変数（`$var`）と CSS変数（`--var`）の決定的な違い

| 比較項目 | Sass変数（`$color-main`） | CSS変数（`--color-main`） |
| --- | --- | --- |
| **変換のタイミング** | コンパイル時（CSS書き出し時に固定値になる） | **ブラウザの実行時（動的に書き換え可能）** |
| **メディアクエリでの変更** | 同じ変数の中身を `@media` 内で差し替えられない | **`@media` 内で値を1回書き換えるだけで全箇所に反映** |
| **ホバー・JSからの変更** | 不可（すでに数値に展開されているため） | **`:hover` や JavaScript（GSAP等）から動的に変更できる** |

---

## 5-2. 実務で超便利な3つの使い方

### ① ブレイクポイントごとに余白やサイズを自動切り替え

```scss
:root {
  --space-section: #{rem(48)};
  --header-height: #{rem(64)};

  @include mq(md) {
    --space-section: #{rem(96)};
    --header-height: #{rem(80)};
  }
}

.section {
  // ここに @media を書かなくても、画面幅に応じて 48px ↔ 96px が切り替わる！
  padding-block: var(--space-section);
}
```

> 💡 **Sassと組み合わせるときの注意**：Sassの関数（`rem(48)` や変数 `$color-main`）をCSS変数の中に入れたいときは、**`#{...}`（インターポレーション）** で囲みます。

### ② コンポーネント内のローカル変数でバリエーション（Modifier）を簡潔に書く

```scss
.badge {
  --badge-bg: #e2e8f0;
  --badge-color: #1e293b;

  display: inline-block;
  padding: rem(4) rem(12);
  border-radius: 9999px;
  background-color: var(--badge-bg);
  color: var(--badge-color);

  // Modifierでは「変数の中身だけ」差し替えればOK！
  &--info {
    --badge-bg: #dbeafe;
    --badge-color: #1d4ed8;
  }

  &--warn {
    --badge-bg: #fef3c7;
    --badge-color: #b45309;
  }
}
```

### ③ 次の単元10（GSAP / JavaScript）との連携

CSS変数は JavaScript から `element.style.setProperty('--progress', '0.5')` のように直接値を書き換えられます。
そのため、**「レイアウトや色の計算はCSS変数で行い、JS（GSAP）は変数に数値（進捗率やマウス座標など）を渡すだけ」** という非常に綺麗な役割分担ができます。

### 📝 練習問題 4（CSSカスタムプロパティ `--var`）
**`12-modern-css/starter/sass/style.scss`** の `TODO [練習4]` を実装しよう。
- **お題**：`.ex-btn` に `--btn-bg: #2563eb;` と `--btn-color: #ffffff;` を設定し、CSS変数の差し替えだけで **`.ex-btn--danger`**（背景 `#dc2626`）と **`.ex-btn--ghost`**（背景 `transparent`、文字 `#2563eb`）を作ってみよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-btn {
  --btn-bg: #2563eb;
  --btn-color: #ffffff;
  background-color: var(--btn-bg);
  color: var(--btn-color);
  border: 2px solid #2563eb;

  &--danger {
    --btn-bg: #dc2626;
    border-color: #dc2626;
  }

  &--ghost {
    --btn-bg: transparent;
    --btn-color: #2563eb;
  }
}
```

</details>

---

# 6. パーツ自身の幅でレイアウトを変える：コンテナクエリ（`@container`）

## 6-1. メディアクエリ（`@media`）の限界

これまで使ってきた `@media (width >= 768px)` は、**「ブラウザ画面全体の幅」** を見てレイアウトを切り替えます。
しかし実務では、**「同じカードコンポーネントを、広いメインエリアと狭いサイドバーの両方に配置したい」** というケースが頻発します。

画面幅は `1200px` あっても、サイドバーの中は `300px` しかありません。メディアクエリだけだと、狭いサイドバーの中でも「PC用の横並びカード」になってしまい、文字が潰れてレイアウトが崩れます。

この問題を解決するのが **コンテナクエリ（`@container`）** です。

---

## 6-2. コンテナクエリの基本構文

1. 親要素（外枠）に **`container-type: inline-size;`** を指定して「計測対象」にする。
2. 子要素のスタイルを **`@container (width >= 480px) { ... }`** の中に書く。

```html
<div class="card-wrapper">
  <article class="card">
    <img class="card__img" src="./thumb.webp" alt="">
    <div class="card__body">...</div>
  </article>
</div>
```

```scss
// 1. 親要素に「自分の横幅を子要素に教える」宣言をする
.card-wrapper {
  container-type: inline-size;
  container-name: card; // 名前を付けておくと複数のコンテナがあっても安全
}

// 2. 子要素は「親（.card-wrapper）の幅」を見てレイアウトを切り替える！
.card {
  display: grid;
  gap: rem(16);

  // 親の幅が 480px 以上あるときだけ横並び2カラムにする
  @container card (width >= 480px) {
    grid-template-columns: 200px 1fr;
    align-items: center;
  }
}
```

これで、**同じ `.card` をメインカラムに置けば横並び、狭いサイドバーに置けば自動で縦並び** になり、本当の意味で「どこに置いても壊れないコンポーネント」が作れます。

### コンテナ基準の相対単位：`cqw` / `cqi`

コンテナクエリを設定した要素の中では、`vw`（画面幅の1%）の代わりに **`cqw`（親コンテナ幅の1%）** や **`cqi`（インライン方向の1%）** が使えます。

```scss
.card__title {
  // 親コンテナの幅に応じて見出しサイズを滑らかに伸縮させる
  font-size: clamp(1rem, 4cqi, 1.5rem);
}
```

### 📝 練習問題 5（コンテナクエリ `@container`）
**`12-modern-css/starter/sass/style.scss`** の `TODO [練習5]` を実装しよう。
- **お題**：広い枠と狭い枠の両方に置かれたプロフィールカード `.ex-profile` について、親コンテナ `.ex-profile-wrap` の幅が **`360px` 以上のときだけ** 横並び（`grid-template-columns: 72px 1fr;`）になるよう `@container` で実装しよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-profile-wrap {
  container-type: inline-size;
  container-name: profile;
}

.ex-profile {
  display: grid;
  gap: 12px;

  @container profile (width >= 360px) {
    grid-template-columns: 72px 1fr;
    align-items: center;
  }
}
```

</details>

---

# 7. フォームUIのモダンCSS

お問い合わせフォームや検索バー、アンケート画面など、最終課題で必ず作る「フォーム部品」をスマートかつデザイン性高く実装するテクニックです。

## 7-1. フォーム操作・バリデーションをスマートにするテクニック

### ① 親要素ごとフォーカスを光らせる：`:focus-within`

検索ボックスやアイコン付き入力欄で、「中の `<input>` にフォーカスが当たったとき、外側の枠線全体を光らせたい」場合に使います。

```scss
.search-box {
  display: flex;
  align-items: center;
  border: 2px solid #cbd5e1;
  border-radius: rem(8);
  padding: rem(4) rem(12);

  // 中の input や button がフォーカスされたら親枠の色を変える！
  &:focus-within {
    border-color: #256be6;
    box-shadow: 0 0 0 3px rgb(37 107 230 / 0.2);
  }
}
```

### ② チェックボックス・ラジオボタンの色を1行で統一：`accent-color`

ブラウザ標準の青いチェックボックスやラジオボタンを、サイトの世界観に合わせたブランドカラーに1行で変更できます（アクセシビリティを保ったまま配色だけ統一できる安全な方法です）。

```css
:root {
  accent-color: #256be6;
}
```

> ⚠️ **`destyle.css` などのリセットCSSを使っている場合の注意点**
> `destyle.css` は `input` 要素に `appearance: none;` を当てるため、そのままだとチェックボックスやラジオボタンの丸・四角自体が消えて見えなくなります。
> ブラウザ標準のUIを復活させて `accent-color` を効かせるには、ベースCSSに以下の3行を追加してリセットを解除します（入力欄の枠線も消えているため、テキスト系 `<input>` には `border` を指定します）。
>
> ```css
> input[type="checkbox"],
> input[type="radio"] {
>   appearance: auto; /* destyle.css で消されたチェックボックス・ラジオボタンを復活 */
> }
> ```

### ③ 入力した「後」だけエラー表示する：`:user-invalid`

従来の `:invalid` は、ページを開いた直後（まだユーザーが何も入力していない必須項目）まで最初から赤枠になってしまい、ユーザー体験がよくありませんでした。
**`:user-invalid`** を使えば、**「ユーザーが入力・フォーカスを外した後に不備があるときだけ」** エラー枠を出せます。

```scss
.form__input {
  border: 1px solid #cbd5e1;

  // ユーザーが操作した後に不正な値だった場合だけ赤枠にする
  &:user-invalid {
    border-color: #dc2626;
    background-color: #fef2f2;
  }
}
```

---

## 7-2. ラジオボタン・チェックボックスを自作デザインにする

`accent-color` は1行で色を変えられて手軽ですが、「丸の大きさや線の太さを変えたい」「デザインカンプどおりのチェックマークにしたい」という場合は、**`appearance: none;` を使ってCSSで自作** します。

> ⚠️ **アクセシビリティ上の絶対ルール：`display: none;` で隠さない！**
> 昔よく見かけた「`<input>` を `display: none;` で消して `<span>` で見た目を作る」方法は、キーボード（`Tab` / 矢印 / `Space`）操作やスクリーンリーダーでの操作ができなくなるため **NG** です。
> 現在は **`<input>` 要素そのものに `appearance: none;` を指定して直接装飾する** ことで、HTMLを増やさず・キーボード操作も保ったままデザインできます。

### ① 自作ラジオボタン（擬似要素なし・CSSだけで完結）

`<input type="radio">` 本体にサイズ・枠線・角丸を付け、`:checked` のときだけ `background-color` と内側の白い余白（`box-shadow: inset`）を付けます。

```html
<label class="radio-item">
  <input class="custom-radio" type="radio" name="contact" value="email" checked>
  <span>メールで返信希望</span>
</label>
```

```scss
.radio-item {
  display: inline-flex;
  align-items: center;
  gap: rem(8);
  cursor: pointer;
}

.custom-radio {
  appearance: none; // ブラウザ標準の丸を消し、自作デザインに切り替える
  width: rem(20);
  height: rem(20);
  border: 2px solid #94a3b8;
  border-radius: 50%;
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  &:checked {
    border-color: #256be6;
    background-color: #256be6;
    // 内側に白い輪（4px）を作って二重丸を表現！
    box-shadow: inset 0 0 0 4px #fff;
  }

  &:focus-visible {
    outline: 3px solid #93c5fd;
    outline-offset: 2px;
  }
}
```

### ② 自作チェックボックス（`::after` でチェックマークを描く）

チェックボックスも同様に `appearance: none;` を使い、`:checked::after` で傾けたL字線（`border-right` + `border-bottom` + `rotate(45deg)`）を描画します。

```scss
.custom-check {
  appearance: none;
  position: relative;
  width: rem(20);
  height: rem(20);
  border: 2px solid #94a3b8;
  border-radius: rem(4);
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  &:checked {
    border-color: #256be6;
    background-color: #256be6;

    // チェックマーク（✔）をCSSだけで描画
    &::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 6px;
      width: 5px;
      height: 10px;
      border-right: 2px solid #fff;
      border-bottom: 2px solid #fff;
      transform: rotate(45deg);
    }
  }
}
```

---

## 7-3. フォーム制作で知っておくべきHTML・UXの必須知識

見た目のCSSだけでなく、HTML構造やスマホでの入力体験を押さえておくと、実務レベルのフォームになります（第7回「Webアクセシビリティ」で学んだ `<label>`・`autocomplete`・`aria-describedby` と合わせて使いましょう）。

### ① ラジオボタン・チェックボックスのグループには `<fieldset>` と `<legend>` を使う

複数のラジオボタンやチェックボックスを束ねるとき、質問タイトルをただの `<p>` や `<div>` にすると、スクリーンリーダーでは「どの質問に対する選択肢か」が紐づきません。
必ず **`<fieldset>`** でグループを囲み、質問タイトルに **`<legend>`** を使います。

```html
<fieldset class="contact-form__group">
  <legend class="contact-form__label">ご連絡方法</legend>
  <label class="control-item">
    <input class="custom-radio" type="radio" name="contact" value="email" checked>
    <span>メールで返信希望</span>
  </label>
  <label class="control-item">
    <input class="custom-radio" type="radio" name="contact" value="tel">
    <span>お電話で返信希望</span>
  </label>
</fieldset>
```

- **メリット**：`<fieldset disabled>` と書けば、グループ内のすべての入力欄を一括で無効化することもできます。

### ② スマホのキーボードを出し分ける：`type` と `inputmode`

- **`type="email"`** / **`type="tel"`**：`@` や数字キーが出やすい専用キーボードが表示されます。
- **`inputmode="numeric"`**：郵便番号や会員番号など「数字キーボードを出したいが、`type="number"` の上下矢印や先頭 `0` が消える問題（`0123` → `123`）を避けたい」ときに使います（`<input type="text" inputmode="numeric">`）。

### ③ iOS Safari の自動ズームを防ぐ：`font-size` は `16px` 以上にする

iPhone（iOS Safari）では、`<input>`・`<select>`・`<textarea>` の文字サイズが `16px` 未満だと、入力欄をタップした瞬間に **画面が勝手に拡大されて元に戻らない** 仕様があります。入力欄の文字サイズは最低 **`16px`（`1rem`）以上** にしましょう。

### ④ `<textarea>` の横崩れを防ぐ：`resize: vertical;`

`<textarea>` は標準で縦横にドラッグ伸縮できるため、横に伸ばされてレイアウトが崩れることがあります。CSSで **`resize: vertical;`** を指定し、縦方向だけに制限するのが定石です。

```css
input,
select,
textarea {
  font-size: 1rem; /* 16px未満によるiOSの自動ズームを防止 */
}

textarea {
  resize: vertical; /* 横方向へのリサイズによるレイアウト崩れを防止 */
}
```

### 📝 練習問題 6（フォームUI）
**`12-modern-css/starter/sass/style.scss`** の `TODO [練習6]` を実装しよう。
- **お題**：`.ex-form` 内の `<textarea>` を縦方向のみリサイズ可能（`resize: vertical;`）にし、同意チェックボックス `.ex-agree` を `appearance: none;` を使って **丸型・チェック時オレンジ（`#f97316`）の自作チェックボックス** に仕上げよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-form textarea {
  resize: vertical;
}

.ex-agree {
  appearance: none;
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid #94a3b8;
  border-radius: 50%;
  cursor: pointer;

  &:checked {
    border-color: #f97316;
    background-color: #f97316;

    &::after {
      content: "";
      position: absolute;
      top: 3px;
      left: 6px;
      width: 5px;
      height: 9px;
      border-right: 2px solid #fff;
      border-bottom: 2px solid #fff;
      transform: rotate(45deg);
    }
  }
}
```

</details>

---

# 8. モダンCSS 実装チェックリスト & 実践ワーク

これまでの復習や最終課題に向けて、自分のコードに以下のテクニックを取り入れられる箇所がないかチェックしてみましょう。

- [ ] **【`:has()`】** 親要素に余計な状態クラスをJSで付け足している箇所を、`:has()` に置き換えられないか？
- [ ] **【`:not()` / `:is()` / `:where()`】** 長いセレクタを `:is()` で整理し、上書きされるべき共通スタイルを `:where()` で詳細度 `0` にできているか？
- [ ] **【CSS変数】** ブレイクポイントやModifierごとに同じプロパティを何度も書かず、`--var` の値の差し替えだけで管理できているか？
- [ ] **【`@container`】** 狭いカラムやサイドバーでも使い回すパーツに、画面幅（`@media`）ではなく `@container` を使っているか？
- [ ] **【フォームUI】** `:focus-within`、`accent-color`、`:user-invalid` や `appearance: none;` を使ったアクセシブルな自作ラジオ・チェックボックスを取り入れているか？

### 実践ワーク（ミニ演習）
手元の過去課題（または最終課題のプロトタイプ）を1つ開き、以下の **3つ以上** を実際に導入して動作を確認してみよう。

1. カードまたはフォームの選択UIに **`:has()`** を使って、JSなしで親要素の見た目を切り替える。
2. 共通パーツのスタイルに **`:where()`** を使い、Modifierクラスで無理なく上書きできることを確認する。
3. コンポーネントに **CSSカスタムプロパティ（`--var`）** と **`@container`** を導入し、幅を変えてレイアウトが切り替わることを確認する。
4. フォームに **`:focus-within`** と **`accent-color`**（または **`appearance: none;` の自作ラジオボタン**）を適用する。
