# 20. The public page moves from /lab to /aurochs

Date: 2026-12-03

## Status

Accepted (Henry, Dec 3, 2026). Supersedes ADR-0019's line "the /lab address stays"; the rest of ADR-0019 still applies.

## Decision

- The public page is **hju-dev.vercel.app/aurochs**. `/lab` and `/lab/*` redirect there permanently (308), so old links keep working; a browser test checks the redirect.
- Living docs say /aurochs. `/aurochs/admin` and `/aurochs/how-it-works` are labels as before: the admin is still built in the dashboard (ADR-0016).
- **Unchanged, because they're internal and renaming them would only risk breakage:** the `/api/lab/state` route, the `lab:*` Upstash keys and the `lab_api` user limited to them, the `lab` database schema and the `lab_public`, `lab_agent` and `lab_admin` roles, and the `src/components/lab/` folder.
- `fetch_page`'s honest user agent (Phase 6) links to /aurochs.

## Consequences

- One extra redirect hop for old links, which costs nothing and doesn't touch Neon.
