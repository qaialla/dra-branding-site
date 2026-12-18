import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLead } from "./validation.js";

const ok = { name: "Ana", email: "ana@exemplo.com", service: "branding", message: "Olá" };

test("lead completo é válido", () => {
  assert.equal(validateLead(ok).valid, true);
});

test("rejeita e-mail inválido e serviço desconhecido", () => {
  const { valid, errors } = validateLead({ ...ok, email: "ana@", service: "outro" });
  assert.equal(valid, false);
  assert.ok(errors.email);
  assert.ok(errors.service);
});

test("rejeita nome curto e mensagem longa", () => {
  const { errors } = validateLead({ ...ok, name: " A ", message: "x".repeat(1001) });
  assert.ok(errors.name);
  assert.ok(errors.message);
});
