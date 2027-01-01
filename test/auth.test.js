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

for (const [label, email] of [
  ["trailing space", "alice@example.com "],
  ["leading space", " alice@example.com"],
  ["leading and trailing space", "  alice@example.com  "],
  ["mixed case with spaces", " Alice@Example.COM\t\n"],
]) {
  test(`signIn normalizes email with ${label}`, () => {
    const res = signIn({ email, password: "alice" });
    assert.equal(res.status, 200);
    assert.equal(res.user.email, "alice@example.com");
  });
}

test("signIn returns 401 without throwing for padded unknown email", () => {
  let res;
  assert.doesNotThrow(() => {
    res = signIn({ email: " nobody@example.com ", password: "x" });
  });
  assert.equal(res.status, 401);
});

test("signIn returns 400 for whitespace-only email", () => {
  const res = signIn({ email: "   ", password: "alice" });
  assert.equal(res.status, 400);
});

test("signIn returns 401 for wrong password with padded email", () => {
  const res = signIn({ email: " alice@example.com ", password: "wrong" });
  assert.equal(res.status, 401);
});

test("verifyApiToken reports unknown token code", () => {
  const res = verifyApiToken("tok_missing");
  assert.equal(res.code, "token_unknown");
});

test("verifyApiToken reports expired token with expiresAt", () => {
  const res = verifyApiToken("tok_expired");
  assert.equal(res.ok, false);
  assert.equal(res.status, 401);
  assert.equal(res.code, "token_expired");
  assert.equal(res.expiresAt, "2026-11-15T10:30:00Z");
  assert.ok(res.error.includes("2026-11-15T10:30:00Z"));
});

test("verifyApiToken reports revoked token with revokedAt", () => {
  const res = verifyApiToken("tok_revoked");
  assert.equal(res.ok, false);
  assert.equal(res.status, 401);
  assert.equal(res.code, "token_revoked");
  assert.equal(res.revokedAt, "2026-12-20T08:00:00Z");
  assert.ok(res.error.includes("2026-12-20T08:00:00Z"));
});

test("verifyApiToken treats nowIso equal to expiresAt as expired", () => {
  const res = verifyApiToken("tok_expired", "2026-11-15T10:30:00Z");
  assert.equal(res.code, "token_expired");
});

test("verifyApiToken accepts tok_expired before its expiry", () => {
  const res = verifyApiToken("tok_expired", "2026-11-15T10:29:59Z");
  assert.equal(res.ok, true);
});
