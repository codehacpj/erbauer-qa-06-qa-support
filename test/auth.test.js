import test from "node:test";
import assert from "node:assert/strict";
import { signIn } from "../src/auth.js";
import { verifyApiToken } from "../src/tokens.js";

test("signIn succeeds for valid credentials", () => {
  const res = signIn({ email: "alice@example.com", password: "alice" });
  assert.equal(res.status, 200);
  assert.equal(res.user.id, "u_1");
});

test("signIn trims trailing space from email", () => {
  const res = signIn({ email: "alice@example.com ", password: "alice" });
  assert.equal(res.status, 200);
  assert.equal(res.user.email, "alice@example.com");
});

test("signIn trims leading space, tabs and newlines from email", () => {
  for (const email of [" alice@example.com", "\talice@example.com\n"]) {
    const res = signIn({ email, password: "alice" });
    assert.equal(res.status, 200);
    assert.equal(res.user.email, "alice@example.com");
  }
});

test("signIn normalizes padded mixed-case email", () => {
  const res = signIn({ email: "  Bob@Example.COM ", password: "bob" });
  assert.equal(res.status, 200);
  assert.equal(res.user.email, "bob@example.com");
  assert.equal(res.user.id, "u_2");
});

test("signIn returns 401 for padded email with wrong password", () => {
  const res = signIn({ email: "alice@example.com ", password: "wrong" });
  assert.equal(res.status, 401);
});

test("signIn returns 401 for whitespace-only email", () => {
  const res = signIn({ email: "   ", password: "alice" });
  assert.equal(res.status, 401);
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
  assert.equal(res.code, "token_unknown");
  assert.equal(res.error, "API token not recognized");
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

test("verifyApiToken reports revoked when token is also expired", () => {
  const res = verifyApiToken("tok_revoked", "2028-01-01T00:00:00Z");
  assert.equal(res.status, 401);
  assert.equal(res.code, "token_revoked");
  assert.equal(res.revokedAt, "2026-12-20T08:00:00Z");
});

test("verifyApiToken treats non-string token as unknown", () => {
  assert.equal(verifyApiToken(undefined).code, "token_unknown");
});
