# AGENTS.md

## Commands
- `npm test` runs the tests with `node --test`.
- `npm run lint` runs `node --check` on each file in `src/`. The list is hardcoded in the `lint` script in `package.json`, so add any new `src` file to it.

## Notes
- The project uses ESM (`"type": "module"` in `package.json`).
- There are no dependencies to install.
- `verifyApiToken` in `src/tokens.js` takes an injectable `nowIso` argument. It defaults to the fixed value `2026-12-31T00:00:00Z`, so tests are deterministic. Pass a custom `nowIso` to test other times.
