# 21. Three Kanban boards, and the dashboard's own sign-in guards the admin

Date: 2026-12-03

## Status

Accepted (Henry, Dec 3, 2026). Supersedes CLAUDE.md's "Admin routes verify the Clerk session and `ADMIN_USER_ID`": the dashboard no longer uses Clerk (hju-dev/portfolio, Nov 17, 2026). ADR-0016 (the admin lives in the dashboard) still holds.

## Decision

**Three boards, one table** (`lab.board_cards`, migration 008, rules in `lib/boards.ts`):

| Board | Columns |
| --- | --- |
| Customer journey | Lead → Proposal → Client → Life Support |
| Work queue | New → Airlock → Approved → Done, plus Rejected |
| Forge builds | Brief → Gate 1: brief → Design → Gate 2: design → Build and audit → Gate 3: preview → Launched |

- **Private:** cards (titles, sites) are readable by `lab_admin` only. The dashboard shows them and Henry moves them.
- **Public:** `lab.public_board` gives counts per column, nothing else. It goes into the Upstash snapshot, and /aurochs shows it. Visitors never touch Neon, and the counts update at the next agent run (several times a day).
- **Rules, enforced in code and tested:** Forge moves forward one step at a time, so a gate is never skipped. The Airlock is left only by approving, rejecting or sending back. No column means "ready to send" while pitches are on hold. Agents may only add a card to the work queue's first column (Med Bay adds one per finding); they can't read or move cards.
- **Admin sign-in:** dashboard pages and server actions call the dashboard's `requireOwner()` (Google sign-in, the `OWNER_EMAILS` lock, checked on the server on every request). That replaces the Clerk and `ADMIN_USER_ID` check.
- **Neon:** the dashboard reads the Aurochs database as `lab_admin` (`LAB_ADMIN_DATABASE_URL`, a Sensitive Vercel variable) only when Henry opens or changes a board. No polling, so it wakes Neon only while he's using it.

## Consequences

- Recon's leads and Forge's builds start as cards Henry adds by hand, until those agents write them.
- The dashboard keeps a copy of the board table and rules; `tests/boards.test.ts` here and the dashboard's own test keep both honest.
