# 13-gsap（GSAPによるアニメーション ハンズオン）

授業資料 `_lectures/10_GSAPによるアニメーション.md` に対応したハンズオン用サンプルデータです。

## フォルダ構成

- `starter/`：ハンズオン作業用（`index.html`・`sass/style.scss`・`js/main.js` に `TODO` コメント付き）
- `completed/`：完成見本

## ハンズオン手順の概要

1. **3章（CSS復習）**：`starter/sass/style.scss` の `TODO [3-1]`（`.btn` の `transition`）と `TODO [3-2]`（`@keyframes floatDown`）を実装する。
2. **4-2（CDN導入）**：`starter/index.html` の `<head>` に GSAP 本体と ScrollTrigger の CDN を追加し、`starter/js/main.js` の先頭で `gsap.registerPlugin(ScrollTrigger)` を記述する。
3. **4-3（基本3メソッド）**：`starter/js/main.js` の `TODO [4-3]` に `gsap.to()` / `gsap.from()` / `gsap.fromTo()` を実装する。
4. **5章（ease / stagger）**：`TODO [5-1]`（イージング比較）と `TODO [5-2 ①][5-2 ②]`（`stagger`）を実装する。
5. **6章（Timeline）**：`TODO [6-2]` にファーストビューの連続登場演出を `gsap.timeline()` で実装する。
6. **7章（ScrollTrigger基礎）**：`TODO [7-1]`（単一発火）、`TODO [7-3]`（`toggleClass`）、`TODO [7-4]`（`gsap.utils.toArray()` 一括適用）を実装する。
7. **8〜9章（ScrollTrigger応用 & a11y）**：`TODO [8-1]`（`scrub` 進捗バー）、`TODO [8-2]`（パララックス）、`TODO [8-3 & 8-4]`（`gsap.matchMedia()` ＋ `pin: true` ＋ `prefers-reduced-motion` 配慮）を実装する。
