import { WHATSAPP } from "./config.js?v=7";
import { validateLead } from "./validation.js?v=7";
import { initMotion } from "./motion.js?v=7";

initMotion();

// Cabeçalho ganha fundo depois que a página rola.
const header = document.querySelector("[data-header]");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 60);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menu mobile acessível: aria-expanded, Esc fecha, clique no link fecha.
const menuButton = document.querySelector("[data-menu-button]");
const menuLabel = document.querySelector("[data-menu-label]");
const nav = document.querySelector("[data-nav]");
const setMenu = (open) => {
  menuButton.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open ? "Fechar" : "Menu";
  nav.classList.toggle("is-open", open);
};
menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// "Quero este": já deixa o serviço escolhido no formulário.
document.querySelectorAll("[data-service]").forEach((a) => a.addEventListener("click", () => {
  document.querySelector("#servico").value = a.dataset.service;
}));

// CTA fixo no celular: visível entre o fim do hero e o início do contato.
const stickyCta = document.querySelector("[data-sticky-cta]");
const seen = new Map();
const ctaObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
  stickyCta.classList.toggle("is-visible", seen.has("inicio") && !seen.get("inicio") && !seen.get("contato"));
});
["#inicio", "#contato"].forEach((id) => ctaObserver.observe(document.querySelector(id)));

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

  // Leva o lead para o WhatsApp com a mensagem já escrita: funciona sem servidor.
  const service = form.querySelector("#servico").selectedOptions[0].text;
  const text = [
    `Olá, Qaialla! Sou ${data.name.trim()} e quero ${service.toLowerCase()}.`,
    data.message.trim() && `Sobre o projeto: ${data.message.trim()}`,
    `E-mail: ${data.email.trim()}`,
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  setStatus("Abrimos o WhatsApp com a sua mensagem. É só tocar em enviar.", "success");
});
