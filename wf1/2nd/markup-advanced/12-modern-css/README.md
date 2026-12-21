# 授業演習12：モダンCSSテクニック・パターン集（12-modern-css）

授業資料『`09_モダンCSSテクニック.md`』に掲載している **モダンCSSテクニック（3章〜7章）** を1ページに収録したサンプル・リファレンスサイトです。

- **`completed/`**：すべてのパターンが実装された完成見本
- **`starter/`**：主要パターンの実装演習用スターター（`TODO` コメント付き）

---

## 収録パターン一覧

### 3章：条件分岐するセレクタ（`:has()` / `:not()`）
- **3-1 ①**：画像の有無でレイアウトが変わるカード（`.feature-card:has(.feature-card__thumb)` / `:not(:has(...))`）
- **3-1 ②**：チェックしたプランカード全体がハイライトする選択UI（`.plan-card:has(input:checked)`）
- **3-1 ③**：モーダル（`<dialog>`）やメニューが開いたとき背面スクロールを止める（`body:has(dialog[open])`）
- **3-1 ④**：サブメニューを持つナビ項目にだけ矢印アイコンを付ける（`.demo-nav__item:has(> .demo-nav__sub)`）
- **3-3**：ホバーしたカード以外を薄くして目立たせる（`:has()` ＋ `:not()`：`.hover-gallery`）
- **3-2**：最後の要素以外の境界線（`.news-list__item:not(:last-child)`）＋ 無効状態を除外したホバー（`.action-btn:not(:disabled, .is-disabled):hover`）

### 4章：セレクタ整理と詳細度制御（`:is()` / `:where()`）
- **4-1**：見出しや `:hover, :focus-visible` をまとめる `:is()`
- **4-2**：詳細度 `0` で上書きしやすい `:where()` 設計

### 5章：動的に変わるCSS変数（CSSカスタムプロパティ `--var`）
- **5-2 ①**：ライトモードとダークモードの切り替え（CSS変数の差し替え：`.theme-demo`）
- **5-2 ②**：`@media` 内で `--space-sec` を切り替えるレスポンシブ余白
- **5-2 ③**：親の変数差し替えで見出し色まで一括切り替えする（`.theme-card--dark`）

### 6章：最終課題で差がつく！フォームUIのモダンCSS
- **6-1 フォーム操作・バリデーション**：`:focus-within`、`accent-color`（＋ `destyle.css` の `appearance: auto;` 解除）、`:user-invalid`
- **6-2 自作ラジオボタン＆チェックボックス**：`appearance: none;` を使ったアクセシブルな自作デザイン（`.custom-radio`, `.custom-check`）

### 練習問題（`#practice`）
- **練習1（`:has()`）**：`required` が付いた項目のラベルに `※必須` を自動表示する（`.ex-has-group`）
- **練習2（`:not()`）**：最後以外のパンくずリストに `" > "` を付ける（`.ex-breadcrumb`）
- **練習3（CSS変数）**：`--btn-bg` / `--btn-color` の差し替えでボタン分岐（`.ex-btn`）
- **練習4（フォームUI）**：`resize: vertical;` と丸型オレンジの自作チェックボックス（`.ex-agree`）
