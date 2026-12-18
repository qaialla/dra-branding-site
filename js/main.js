import { API_URL } from "./config.js";
import { validateLead } from "./validation.js";

document.documentElement.classList.remove("no-js");

// Cabeçalho ganha fundo ao rolar.
const header = document.querySelector("[data-header]");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menu mobile acessível: aria-expanded, Esc fecha, clique no link fecha.
const toggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".visually-hidden").textContent = open ? "Fechar menu" : "Abrir menu";
  nav.classList.toggle("is-open", open);
};
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Animação de entrada com IntersectionObserver (sem biblioteca).
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  }
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

document.querySelector("[data-year]").textContent = new Date().getFullYear();

// Formulário de contato: valida no navegador e envia para a API Python.
const form = document.querySelector("[data-lead-form]");
const status = document.querySelector("[data-form-status]");

function showErrors(errors) {
  for (const field of form.querySelectorAll("input, select, textarea")) {
    const msg = errors[field.name] ?? "";
    field.setAttribute("aria-invalid", String(Boolean(msg)));
    const slot = field.parentElement.querySelector(".form__error");
    if (slot) slot.textContent = msg;
  }
}

function setStatus(text, kind) {
  status.textContent = text;
  status.className = `form__status ${kind ? `is-${kind}` : ""}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const { valid, errors } = validateLead(data);
  showErrors(errors);
  if (!valid) {
    form.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  setStatus("Enviando...");
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    form.reset();
    setStatus("Mensagem enviada! Em breve entraremos em contato.", "success");
  } catch {
    setStatus("Não foi possível enviar agora. Tente de novo ou fale conosco pelo Instagram.", "error");
  } finally {
    button.disabled = false;
  }
});
