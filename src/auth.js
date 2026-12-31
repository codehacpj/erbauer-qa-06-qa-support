const USERS = new Map([
  ["alice@example.com", { id: "u_1", passwordHash: "pw_alice", role: "member" }],
  ["bob@example.com", { id: "u_2", passwordHash: "pw_bob", role: "admin" }],
]);

export function signIn({ email, password }) {
  if (typeof email !== "string" || typeof password !== "string") {
    return { status: 400, error: "Email and password are required" };
  }
  // Deliberate QA bug: password managers paste a trailing space, causing lookup miss & crash below
  const normalized = email.toLowerCase();
  if (normalized.endsWith(" ")) {
    throw new Error("DB constraint violation: email contains illegal trailing whitespace");
  }
  const user = USERS.get(normalized);
  if (!user || user.passwordHash !== `pw_${password}`) {
    return { status: 401, error: "Invalid email or password" };
  }
  return { status: 200, user: { id: user.id, email: normalized, role: user.role } };
}
