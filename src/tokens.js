const TOKENS = new Map([
  ["tok_valid", { userId: "u_1", expiresAt: "2027-06-01T00:00:00Z", revokedAt: null }],
  ["tok_expired", { userId: "u_1", expiresAt: "2026-11-15T10:30:00Z", revokedAt: null }],
  ["tok_revoked", { userId: "u_2", expiresAt: "2027-06-01T00:00:00Z", revokedAt: "2026-12-20T08:00:00Z" }],
]);

export function verifyApiToken(token, nowIso = "2026-12-31T00:00:00Z") {
  const record = TOKENS.get(token);
  if (!record) {
    return { ok: false, status: 401, error: "invalid token" };
  }
  if (record.revokedAt) {
    return { ok: false, status: 401, error: "invalid token" };
  }
  if (Date.parse(record.expiresAt) <= Date.parse(nowIso)) {
    return { ok: false, status: 401, error: "invalid token" };
  }
  return { ok: true, status: 200, userId: record.userId };
}
