// Camada cinematográfica: GSAP + ScrollTrigger + SplitText + Lenis.
// Tudo aqui é aprimoramento: sem essas bibliotecas (ou com movimento reduzido),
// a página continua completa e legível.
const { gsap, ScrollTrigger, SplitText, Lenis } = window;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function initMotion() {
  const loader = document.querySelector("[data-loader]");
  if (!gsap || !ScrollTrigger || !SplitText || reduceMotion) {
    loader?.remove();
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add("has-motion");

  const lenis = initSmoothScroll();
  // Imagens que carregam depois mudam a altura da página: recalcula os gatilhos.
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.querySelectorAll("img[loading=lazy]").forEach((img) => img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true }));
  initNavRoll();
  if (finePointer) {
    initCursor();
    initMagnetic();
  }

  // Fontes carregadas antes de dividir o texto, senão as quebras de linha mudam.
  document.fonts.ready.then(() => {
    playIntro(loader, lenis);
    initMarquees();
    initManifesto();
    initFounder();
    initServices();
    initMethodStack();
    initProject();
    initHeadings();
    initFooter();
  });
}

function initSmoothScroll() {
  if (!Lenis) return null;
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Links internos usam a rolagem suave em vez do salto nativo.
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    });
  });
  return lenis;
}

// ---------- Abertura: contador, cortina e título letra por letra ----------
function playIntro(loader, lenis) {
  // Dividir o h1 inteiro mantém o aria-label no título (leitores de tela leem a frase normal).
  const title = new SplitText("[data-hero-title]", { type: "chars", charsClass: "char", mask: "chars" });
  // A máscara corta descendentes (g, ç, q): folga embaixo compensada na margem.
  gsap.set(title.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
  const counter = loader?.querySelector("[data-loader-count]");
  const count = { value: 0 };

  lenis?.stop();
  const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => lenis?.start() });

  if (loader) {
    // O monograma se desenha traço a traço enquanto o contador sobe.
    const strokes = loader.querySelectorAll("[data-loader-mono] path:not(.mono-star)");
    strokes.forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });
    tl.to(strokes, { strokeDashoffset: 0, duration: 1.5, stagger: 0.08, ease: "power2.inOut" }, 0)
      .from(loader.querySelector(".mono-star"), { scale: 0, rotate: -180, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2)" }, 1.1);
    tl.to(count, {
      value: 100,
      duration: 1.9,
      ease: "power2.inOut",
      onUpdate: () => { counter.textContent = Math.round(count.value); },
    }, 0)
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" })
      .add(() => loader.remove());
  }

  tl.from(title.chars, { yPercent: 110, rotate: 6, duration: 1.3, stagger: 0.035 }, loader ? "-=0.55" : 0)
    .from("[data-seal]", { scale: 0.6, opacity: 0, duration: 1.8 }, "<")
    .from("[data-hero-fade]", { y: 30, opacity: 0, duration: 1, stagger: 0.12 }, "-=1")
    .from("[data-header]", { yPercent: -100, opacity: 0, duration: 1 }, "<");

  // O selo gira sozinho e acelera conforme a rolagem.
  // Só o anel de texto gira; o monograma DB fica sempre em pé.
  const spin = gsap.to("[data-seal-ring]", { rotation: "+=360", svgOrigin: "200 200", duration: 40, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      gsap.to(spin, { timeScale: 1 + Math.abs(self.getVelocity()) / 300, duration: 0.3, overwrite: true });
      gsap.to(spin, { timeScale: 1, duration: 1.2, delay: 0.3 });
    },
  });

  // Título se afasta devagar ao rolar (parallax).
  gsap.to("[data-hero-title]", {
    yPercent: -18,
    ease: "none",
    scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true },
  });
}

// ---------- Faixas infinitas que reagem à direção da rolagem ----------
function initMarquees() {
  document.querySelectorAll("[data-marquee]").forEach((marquee) => {
    const track = marquee.querySelector("[data-marquee-track]");
    // Duplica o conteúdo para o loop não ter emenda.
    track.innerHTML += track.innerHTML;
    const reverse = marquee.hasAttribute("data-marquee-reverse");
    const loop = gsap.fromTo(track,
      { xPercent: reverse ? -50 : 0 },
      { xPercent: reverse ? 0 : -50, duration: 28, ease: "none", repeat: -1 });

    ScrollTrigger.create({
      trigger: marquee,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4);
        gsap.to(loop, { timeScale: self.direction * boost, duration: 0.25, overwrite: true });
        gsap.to(loop, { timeScale: self.direction, duration: 1, delay: 0.25 });
      },
    });
  });
}

// ---------- Manifesto: palavras acendem conforme a leitura ----------
function initManifesto() {
  const split = new SplitText("[data-manifesto]", { type: "words" });
  gsap.fromTo(split.words, { opacity: 0.15 }, {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: "[data-manifesto]", start: "top 75%", end: "bottom 40%", scrub: true },
  });
}

// ---------- A fundadora: retrato revelado de baixo para cima, com parallax ----------
function initFounder() {
  gsap.fromTo("[data-founder-portrait]", { clipPath: "inset(100% 0% 0% 0%)" }, {
    clipPath: "inset(0% 0% 0% 0%)",
    duration: 1.6,
    ease: "expo.inOut",
    scrollTrigger: { trigger: "[data-founder]", start: "top 70%" },
  });
  gsap.fromTo("[data-founder-img]", { scale: 1.25 }, {
    scale: 1,
    ease: "none",
    scrollTrigger: { trigger: "[data-founder]", start: "top bottom", end: "bottom top", scrub: true },
  });
  const lead = new SplitText("[data-founder-lead]", { type: "words" });
  gsap.fromTo(lead.words, { opacity: 0.12 }, {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: "[data-founder-lead]", start: "top 80%", end: "bottom 45%", scrub: true },
  });
}

// ---------- Serviços: seção fixa com rolagem horizontal (só desktop) ----------
function initServices() {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 64rem)", () => {
    const track = document.querySelector("[data-services-track]");
    const distance = () => track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track.parentElement).paddingLeft) * 2;
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: "[data-services]",
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
    // As letras gigantes deslizam em velocidade diferente: profundidade.
    gsap.utils.toArray(".service__glyph").forEach((glyph) => {
      gsap.fromTo(glyph, { xPercent: 30 }, {
        xPercent: -30,
        ease: "none",
        scrollTrigger: { trigger: glyph.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
      });
    });
  });
}

// ---------- Método: cada carta encolhe quando a próxima chega ----------
function initMethodStack() {
  const cards = gsap.utils.toArray("[data-stack-card]");
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.92,
      filter: "brightness(0.55)",
      ease: "none",
      scrollTrigger: { trigger: next, start: "top bottom", end: "top 20%", scrub: true },
    });
  });
}

// ---------- Projeto: a moldura abre como uma cortina de cinema ----------
function initProject() {
  gsap.fromTo("[data-project-frame]", { clipPath: "inset(18% 22% 18% 22%)" }, {
    clipPath: "inset(0% 0% 0% 0%)",
    ease: "none",
    scrollTrigger: { trigger: "[data-project]", start: "top 85%", end: "top 10%", scrub: true },
  });
  gsap.fromTo("[data-project-visual]", { scale: 1.35 }, {
    scale: 1,
    ease: "none",
    scrollTrigger: { trigger: "[data-project]", start: "top bottom", end: "bottom top", scrub: true },
  });
}

// ---------- Títulos chegam linha por linha ----------
function initHeadings() {
  gsap.utils.toArray(".display").forEach((heading) => {
    const split = new SplitText(heading, { type: "lines", linesClass: "split-line", mask: "lines" });
    gsap.set(split.masks, { paddingBottom: "0.12em", marginBottom: "-0.12em" });
    gsap.from(split.lines, {
      yPercent: 110,
      duration: 1.2,
      stagger: 0.1,
      ease: "expo.out",
      scrollTrigger: { trigger: heading, start: "top 85%" },
    });
  });
}

function initFooter() {
  gsap.from("[data-footer-wordmark]", {
    xPercent: -12,
    ease: "none",
    scrollTrigger: { trigger: "[data-footer-wordmark]", start: "top bottom", end: "bottom bottom", scrub: true },
  });
}

// ---------- Interações de mouse ----------
function initCursor() {
  const cursor = document.querySelector("[data-cursor]");
  const label = cursor.querySelector("[data-cursor-label]");
  const x = gsap.quickTo(cursor, "x", { duration: 0.5, ease: "power3" });
  const y = gsap.quickTo(cursor, "y", { duration: 0.5, ease: "power3" });
  window.addEventListener("pointermove", (e) => { x(e.clientX); y(e.clientY); });

  document.querySelectorAll("[data-cursor-text]").forEach((el) => {
    el.addEventListener("pointerenter", () => { label.textContent = el.dataset.cursorText; cursor.classList.add("is-big"); });
    el.addEventListener("pointerleave", () => cursor.classList.remove("is-big"));
  });
}

function initMagnetic() {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const y = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.4);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}

// Texto do menu "rola" no hover: duplica a palavra num span.
function initNavRoll() {
  document.querySelectorAll(".nav__list a").forEach((a) => {
    const text = a.textContent;
    a.innerHTML = `<span data-text="${text}">${text}</span>`;
  });
}
