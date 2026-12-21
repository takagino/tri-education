// =================================================================
//  10_GSAPによるアニメーション（完成見本）
// =================================================================

// 4-2. ScrollTrigger プラグインを GSAP に登録（最初に1回だけ書く）
gsap.registerPlugin(ScrollTrigger);

// =================================================================
//  6章: Timeline によるファーストビュー（Hero）登場演出
// =================================================================
const playHeroIntro = () => {
  const heroTl = gsap.timeline({
    defaults: { duration: 0.8, ease: "power3.out" },
  });

  heroTl
    .from(".hero__bg", { scale: 1.12, opacity: 0, duration: 1.2 })
    .from(".hero__label", { y: 20, opacity: 0 }, "-=0.7")
    .from(".hero__title", { y: 30, opacity: 0 }, "-=0.6")
    .from(".hero__lead", { y: 20, opacity: 0 }, "-=0.5")
    .from(".hero__actions", { y: 15, opacity: 0 }, "<0.15");
};

// OSの「視差効果を減らす」がオフのユーザーのみ自動再生（9-1 アクセシビリティ配慮）
const motionMedia = gsap.matchMedia();
motionMedia.add("(prefers-reduced-motion: no-preference)", () => {
  playHeroIntro();
});

document.querySelector("#js-replay-hero").addEventListener("click", () => {
  playHeroIntro();
});

// =================================================================
//  4章: 基本の3メソッド（to / from / fromTo）
// =================================================================
document.querySelector("#js-play-basic").addEventListener("click", () => {
  // 念のため初期状態にリセットしてから再生
  gsap.set([".box-to", ".box-from", ".box-fromto"], { clearProps: "all" });

  // ① gsap.to()：現在地 → 右へ140px・半透明へ
  gsap.to(".box-to", {
    x: 140,
    opacity: 0.5,
    duration: 0.8,
    ease: "power2.out",
  });

  // ② gsap.from()：下30px・透明 → 本来の位置へ
  gsap.from(".box-from", {
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out",
  });

  // ③ gsap.fromTo()：縮小＆透明 → 等倍＆不透明へ
  gsap.fromTo(
    ".box-fromto",
    { scale: 0.4, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" }
  );
});

document.querySelector("#js-reset-basic").addEventListener("click", () => {
  gsap.set([".box-to", ".box-from", ".box-fromto"], { clearProps: "all" });
});

// =================================================================
//  5章: イージング（ease）と時間差演出（stagger）
// =================================================================
// 5-1. ease 比較
document.querySelector("#js-play-ease").addEventListener("click", () => {
  const lane = document.querySelector(".ease-track__lane");
  const moveX = lane.clientWidth - 48;

  gsap.set(".ease-ball", { x: 0 });
  gsap.to(".ease-ball--power", { x: moveX, duration: 1.2, ease: "power3.out" });
  gsap.to(".ease-ball--back", { x: moveX, duration: 1.2, ease: "back.out(1.7)" });
  gsap.to(".ease-ball--none", { x: moveX, duration: 1.2, ease: "none" });
});

// 5-2 ① stagger（先頭から順番に 0.12秒ずつズラす）
document.querySelector("#js-play-stagger").addEventListener("click", () => {
  gsap.from(".stagger-card", {
    y: 24,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    stagger: 0.12,
  });
});

// 5-2 ② stagger オブジェクト指定（中央から外側へ）
document.querySelector("#js-play-center").addEventListener("click", () => {
  gsap.from(".gallery__item", {
    scale: 0.6,
    opacity: 0,
    duration: 0.5,
    ease: "back.out(1.7)",
    stagger: {
      each: 0.08,
      from: "center",
    },
  });
});

// =================================================================
//  7章: ScrollTrigger の基礎（スクロール発火）
// =================================================================
// 7-1 & 7-2. 単一要素のスクロール発火
gsap.from(".about__body", {
  y: 40,
  opacity: 0,
  duration: 0.8,
  ease: "power2.out",
  scrollTrigger: {
    trigger: ".about__body",
    start: "top 80%",
    toggleActions: "play none none reverse",
    // markers: true, // デバッグ時のみ有効化する
  },
});

// 7-3. toggleClass：Hero を抜けたらヘッダーに .is-scrolled を付与
ScrollTrigger.create({
  trigger: ".hero",
  start: "bottom top+=64",
  toggleClass: { targets: ".header", className: "is-scrolled" },
});

// 7-4. 同じクラスを持つ複数要素への一括適用（toArray + forEach）
gsap.utils.toArray(".js-fade-in").forEach((el) => {
  gsap.from(el, {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: "power2.out",
    scrollTrigger: {
      trigger: el,
      start: "top 85%",
    },
  });
});

// =================================================================
//  8章: ScrollTrigger の応用（scrub / パララックス / pin / matchMedia）
// =================================================================
// 8-1. scrub: true でページ最上部のプログレスバーを伸ばす
gsap.to(".progress-bar", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: {
    trigger: "body",
    start: "top top",
    end: "bottom bottom",
    scrub: true,
  },
});

// 8-2. 多重レイヤー・パララックス（視差効果）
const parallaxTl = gsap.timeline({
  defaults: { ease: "none" },
  scrollTrigger: {
    trigger: ".parallax",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});

parallaxTl
  // ① 背景の夜空：ごくわずかに動かす
  .fromTo(".parallax__sky", { yPercent: -6 }, { yPercent: 6 })
  // ② 月：下方向へ移動し、奥の山の向こうへ沈んでいく（"<" で同時進行）
  .fromTo(".parallax__moon", { yPercent: -22 }, { yPercent: 38 }, "<")
  // ③ 奥の山：ゆっくり上方向へせり上がる
  .fromTo(".parallax__back", { yPercent: 12 }, { yPercent: -14 }, "<")
  // ④ 手前の山：一番速く大きくせり上がる（手前ほど速く動くことで奥行きが出る）
  .fromTo(".parallax__front", { yPercent: 28 }, { yPercent: -22 }, "<");

// 8-3 & 8-4. gsap.matchMedia() による PC / SP 分岐と pin 固定演出
const mm = gsap.matchMedia();

// PC幅（700px以上）かつ「視差効果を減らす」がオフのときだけ pin と横スライドを実行
mm.add("(min-width: 700px) and (prefers-reduced-motion: no-preference)", () => {
  // 8-3. pin: true で画面を固定しながら STEP 01 → 02 → 03 を順番に登場させる
  const storyTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".story",
      start: "top top",
      end: "+=1200",
      pin: true,
      scrub: 1,
    },
  });

  storyTl
    .from(".story__step1", { y: 40, opacity: 0 })
    .from(".story__step2", { y: 40, opacity: 0 })
    .from(".story__step3", { y: 40, opacity: 0 });

  // 8-4. PC用の横スライド登場
  gsap.from(".responsive-card", {
    x: -50,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".responsive-card",
      start: "top 80%",
    },
  });
});

// スマホ幅（699px以下）では pin を使わず、控えめな縦フェードインにする
mm.add("(max-width: 699px) and (prefers-reduced-motion: no-preference)", () => {
  gsap.from(".responsive-card", {
    y: 20,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".responsive-card",
      start: "top 85%",
    },
  });
});
