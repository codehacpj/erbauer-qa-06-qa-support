import test from "node:test";
import assert from "node:assert/strict";
import { signIn } from "../src/auth.js";
import { verifyApiToken } from "../src/tokens.js";

test("signIn succeeds for valid credentials", () => {
  const res = signIn({ email: "alice@example.com", password: "alice" });
  assert.equal(res.status, 200);
  assert.equal(res.user.id, "u_1");
});

test("verifyApiToken accepts valid token", () => {
  const res = verifyApiToken("tok_valid");
  assert.equal(res.ok, true);
  assert.equal(res.userId, "u_1");
});

test("verifyApiToken rejects unknown token with 401", () => {
  const res = verifyApiToken("tok_missing");
  assert.equal(res.ok, false);
  assert.equal(res.status, 401);
});
