import { API_URL } from "./config.js?v=4";
import { validateLead } from "./validation.js?v=4";
import { initMotion } from "./motion.js?v=4";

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
    setStatus("Mensagem enviada. Respondemos em até um dia útil.", "success");
  } catch {
    setStatus("A mensagem não foi enviada. Tente de novo ou fale conosco pelo Instagram.", "error");
  } finally {
    button.disabled = false;
  }
});
