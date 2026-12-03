# Handoff: where the last session stopped

**Read this first in every new session**, before the rest of the "Read these first" list in `CLAUDE.md`. At the end of a session, Claude rewrites this file: what's done, what's next, and what the next session must not forget. Keep it to one screen; detail belongs in the build journal and the other docs.

Last updated: Dec 3, 2026, about 17:50 ICT (local session). Sessions run **locally** on Henry's machine (Claude Code in `C:\Users\h\aurochs`, renamed from `agent-lab` on Dec 3, or `C:\Users\h\HJU.dev`).

## State

- **Ship names (ADR-0019), live:** Aurochs (formerly Agent Lab), Med Bay (Site Doctor), Recon (Lead Scout), Airlock (Approval Desk), Forge (Studio), Reactor (the Digital Home foundation). Digital Home stays the client product, in Pod, Hab and Station tiers plus Life Support. Internal ids, the `lab` schema and roles, `lab:*` keys and `/api/lab` keep their old names. Migration 007 is on production.
- **/aurochs, live (ADR-0020):** the public page moved from /lab, which now redirects with a 308 ([hju-dev/portfolio#35](https://github.com/hju-dev/portfolio/pull/35)).
- **Kanban boards, live (ADR-0021):** customer journey, work queue and Forge builds in `lab.board_cards` (migration 008, on production). Henry confirmed `/dashboard/boards` works (`LAB_ADMIN_DATABASE_URL`, Sensitive, Production). Med Bay adds findings to the work queue as `new`. /aurochs shows counts only, after the next agent run publishes a snapshot ([hju-dev/agent-lab#23](https://github.com/hju-dev/agent-lab/pull/23)).
- **Portfolio `vercel.json` has no build-skip rule any more**, so a Redeploy always rebuilds (needed after an env var change). A test guards it.
- **Contact Flow docs tracked** ([hju-dev/agent-lab#25](https://github.com/hju-dev/agent-lab/pull/25)): `docs/CONTACT_FORM_STANDARD.md` and `docs/playbooks/CONTACT_FLOW.md` (the HJU.dev copy, prose in American English; its code's British table and file names are allow-listed in the spelling test).
- **Snapshot refreshed Dec 3, 10:41 UTC** by a manual Med Bay run; /aurochs now shows the ship names. Scheduled runs still fire only once or twice a day (ADR-0017, best effort).
- **npm audit on the portfolio: 0 vulnerabilities** ([hju-dev/portfolio#37](https://github.com/hju-dev/portfolio/pull/37); `cross-spawn` was critical). `npm run ingest` was re-run on Dec 3 with the new names.

## Next, in order

1. **Waiting on Henry:** his Digital Home workflow text, for a Digital Home section in the dashboard. It never arrived; ask once.
2. **Check:** Healthchecks `agent-lab heartbeat` at period 1 hour, grace 11 hours (needs Henry's login; unverified since Nov 11). Verified Dec 3: the `node_modules` URL is a 404, and ADR-0017's site half (12 h stale badge, "several times a day" copy) is in `LabApp.tsx` with tests.
3. **Phase 3/4 leftovers:**
   - the one-hour `/api/lab/state` no-wake test
   - Lighthouse CI on /aurochs
   - the DONE_CHECKS `MISS`→`HIT` header test (dated note)
   - the safeguards register (S1, S31, S41, P3)
4. **Batched paperwork** before interview prep: journal entries and diagrams for phases 2–4, plus the renames and boards.
5. **Flagged:** the about page's Bill Gates quote is an unconfirmed attribution. Henry decides whether to keep it.
6. If Dependabot alert #5 on the portfolio is still open, look at it (the cloud session couldn't read it).

## Decisions in force

- **Speed overrides (Henry, Nov 5):** see `CLAUDE.md`. Claude merges its own agent-lab PRs once CI passes; every portfolio merge or push to main needs Henry's explicit go-ahead.
- **ADR-0019–0021** above; **ADR-0017:** "several times a day, best effort", stale after 12 h.
- **American English everywhere** (a CI test enforces it). `docs/` is the only source of truth.

## Gotchas

- **Production migrations:** `node --env-file=.env.prod scripts/migrate.ts DATABASE_URL_OWNER_PROD` in `C:\Users\h\aurochs`, after a `pg_dump` into `private/` (S21). `.env` holds dev URLs only.
- **Never set `ANTHROPIC_API_KEY`** on the local machine, or Claude Code bills the API instead of Henry's plan.
- **Henry's portfolio clone** is `C:\Users\h\HJU.dev`. It has a stash, "local bts recording", from the `feat/bts-recording` branch, holding changed Big T's recording files. Ask before dropping it.
- **Vercel tokens:** two short-lived tokens were made on Dec 3 for the cloud session. Delete them in Vercel if they still exist.
- **Vercel serves real files before rewrites.** Never put a source folder at a path you want to rewrite.
- **Upstash ACL:** `ACL GENTOKEN <user>` takes a user name on this database.
- Role passwords are letters and digits only; psql on Windows ends lines with `\r\n`; `lab_agent` inserts use `on conflict do nothing` with no named columns.
