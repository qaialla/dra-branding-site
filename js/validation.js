// Regras de validação puras (sem DOM), para poder testar com `node --test`.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SERVICES = ["branding", "redes", "trafego", "site", "ia"];

export function validateLead({ name = "", email = "", service = "", message = "" }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Informe seu nome.";
  if (!EMAIL_RE.test(email.trim())) errors.email = "Informe um e-mail válido.";
  if (!SERVICES.includes(service)) errors.service = "Escolha um serviço.";
  if (message.length > 1000) errors.message = "A mensagem pode ter até 1000 caracteres.";
  return { valid: Object.keys(errors).length === 0, errors };
}
