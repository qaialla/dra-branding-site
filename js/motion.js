// Camada de movimento: GSAP + ScrollTrigger + SplitText + Lenis.
// Princípio (Emil Kowalski): cada animação tem um propósito; entradas com ease-out forte,
// só transform/opacity/clip-path, e nada bloqueia a leitura. Sem bibliotecas ou com
// "reduzir movimento", a página aparece completa e estática.
const { gsap, ScrollTrigger, SplitText, Lenis } = window;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE_OUT = "expo.out";
const EASE_IN_OUT = "expo.inOut";

export function initMotion() {
  const hero = document.querySelector("[data-hero]");
  if (!gsap || !ScrollTrigger || !SplitText || reduceMotion) {
    hero.style.visibility = "visible";
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add("has-motion");

  initSmoothScroll();
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.querySelectorAll("img[loading=lazy]").forEach((img) => img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true }));
  initNavRoll();
  if (finePointer) initMagnetic();

  // Fontes primeiro, senão as quebras de linha do SplitText mudam depois.
  document.fonts.ready.then(() => {
    playIntro(hero);
    initMarquee();
    initManifesto();
    initFounder();
    initServices();
    initMethod();
    initContact();
    initHeadings();
    initFooter();
  });
}

function initSmoothScroll() {
  if (!Lenis) return;
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.2 });
    });
  });
}

// ---------- Abertura: sem tela de carregamento; o conteúdo já é a abertura ----------
function playIntro(hero) {
  const title = new SplitText("[data-hero-title]", { type: "chars", mask: "chars" });
  gsap.set(title.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
  gsap.set(hero, { visibility: "visible" });

  gsap.timeline({ defaults: { ease: EASE_OUT } })
    .fromTo("[data-hero-portrait] picture", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: EASE_IN_OUT }, 0)
    .from("[data-hero-img]", { scale: 1.2, duration: 1.8 }, 0)
    .from(title.chars, { yPercent: 105, duration: 1.1, stagger: 0.022 }, 0.15)
    .from("[data-hero-fade]", { y: 16, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.55)
    .from("[data-hero-portrait] figcaption, .orb", { opacity: 0, y: 12, duration: 0.8, stagger: 0.1 }, 0.9);

  // Parallax leve: a foto desce mais devagar que a página.
  gsap.to("[data-hero-img]", {
    yPercent: 8,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });
}

// ---------- Faixa infinita que segue a direção da rolagem ----------
function initMarquee() {
  const marquee = document.querySelector("[data-marquee]");
  const track = marquee.querySelector("[data-marquee-track]");
  track.innerHTML += track.innerHTML;
  const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    trigger: marquee,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => gsap.to(loop, { timeScale: self.direction, duration: 0.6, overwrite: true }),
  });
}

// ---------- Manifesto: as palavras acendem no ritmo da leitura ----------
function initManifesto() {
  const split = new SplitText("[data-manifesto]", { type: "words" });
  gsap.fromTo(split.words, { opacity: 0.14 }, {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: "[data-manifesto]", start: "top 75%", end: "bottom 45%", scrub: true },
  });
}

function initFounder() {
  gsap.fromTo("[data-founder-portrait]", { clipPath: "inset(100% 0 0 0)" }, {
    clipPath: "inset(0% 0 0 0)",
    duration: 1.4,
    ease: EASE_IN_OUT,
    scrollTrigger: { trigger: "[data-founder]", start: "top 70%" },
  });
  gsap.fromTo("[data-founder-img]", { scale: 1.15 }, {
    scale: 1,
    ease: "none",
    scrollTrigger: { trigger: "[data-founder]", start: "top bottom", end: "bottom top", scrub: true },
  });
  const lead = new SplitText("[data-founder-lead]", { type: "words" });
  gsap.fromTo(lead.words, { opacity: 0.14 }, {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: "[data-founder-lead]", start: "top 80%", end: "bottom 50%", scrub: true },
  });
}

// ---------- Serviços: linhas entram em cascata curta, uma única vez ----------
function initServices() {
  const rows = gsap.utils.toArray("[data-services] .service");
  gsap.from(rows, {
    y: 24,
    opacity: 0,
    duration: 0.9,
    stagger: 0.06,
    ease: EASE_OUT,
    scrollTrigger: { trigger: "[data-services]", start: "top 80%" },
  });
}

// ---------- Método: a linha dourada acompanha a rolagem e acende cada etapa ----------
function initMethod() {
  const steps = gsap.utils.toArray("[data-method-step]");
  gsap.fromTo("[data-method-line]", { scaleX: 0 }, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: "[data-method]", start: "top 60%", end: "bottom 80%", scrub: true },
  });
  gsap.from(steps, {
    y: 24,
    opacity: 0,
    duration: 0.9,
    stagger: 0.1,
    ease: EASE_OUT,
    scrollTrigger: { trigger: steps[0], start: "top 85%" },
  });
}

function initContact() {
  gsap.fromTo("[data-contact-portrait]", { clipPath: "inset(100% 0 0 0)" }, {
    clipPath: "inset(0% 0 0 0)",
    duration: 1.3,
    ease: EASE_IN_OUT,
    scrollTrigger: { trigger: "[data-contact-portrait]", start: "top 85%" },
  });
}

// ---------- Títulos chegam linha por linha ----------
function initHeadings() {
  gsap.utils.toArray(".display").forEach((heading) => {
    const split = new SplitText(heading, { type: "lines", linesClass: "split-line", mask: "lines" });
    gsap.set(split.masks, { paddingBottom: "0.12em", marginBottom: "-0.12em" });
    gsap.from(split.lines, {
      yPercent: 105,
      duration: 1.1,
      stagger: 0.08,
      ease: EASE_OUT,
      scrollTrigger: { trigger: heading, start: "top 85%" },
    });
  });
}

function initFooter() {
  gsap.from("[data-footer-wordmark]", {
    yPercent: 40,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: "[data-footer-wordmark]", start: "top bottom", end: "bottom bottom", scrub: true },
  });
}

// Selo magnético: decorativo, só com mouse.
function initMagnetic() {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.25);
    });
    el.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}

function initNavRoll() {
  document.querySelectorAll(".nav__list a").forEach((a) => {
    const text = a.textContent;
    a.innerHTML = `<span data-text="${text}">${text}</span>`;
  });
}
