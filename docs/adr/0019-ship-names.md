# 19. The project is a spaceship called Aurochs

Date: 2026-12-03

## Status

Accepted (Henry, Dec 3, 2026). Renames display names only; ADR-0016 to ADR-0018 still apply under the new names.

## Context

Henry wanted names that match his site's science animations and a sci-fi, space-exploration feel, with each part named as a part of one ship. Plain role names (Site Doctor, Lead Scout) explain themselves but don't give the project a character.

## Decision

| Was | Now | What it is |
| --- | --- | --- |
| Agent Lab | **Aurochs** | The ship: the whole project and the /lab page |
| Site Doctor | **Med Bay** | Uptime checks and daily audits |
| Lead Scout | **Recon** | Audits sites a buyer shared and drafts a proposal |
| Approval Desk | **Airlock** | The approval queue: nothing leaves without Henry |
| Studio | **Forge** | The five-agent site-building team (Henry's tool) |
| Digital Home foundation | **Reactor** | The tested foundation every build starts from |

- **Digital Home** stays as the client-facing product, in three tiers: **Pod**, **Hab** and **Station**, plus **Life Support** monthly care (`docs/OFFERS.md`, scopes are guesses until the business conversations).
- Public pages show each name with a plain subtitle (e.g. "Med Bay · uptime and audits"), so visitors and recruiters can tell what it does.
- **Unchanged, so nothing breaks:** the repo name, the /lab address, the internal ids (`site-doctor`, `lead-scout`), file and workflow paths, the `hju-studio` plugin name, and the Studio subagents' role names (Strategist, Copywriter, Designer, Builder, Auditor).
- The database names change through migration 007. Living docs use the new names; ADRs 0001–0018, the build journal, the spikes and the evidence ledger keep the names used at the time.

## Consequences

- The names need a subtitle to make sense; /lab always shows one.
- "Aurochs" (the extinct wild ox) is spelled with the final "s" in singular and plural.
- Franchise names were avoided on anything client-facing (Forge, Reactor and the tiers are general words).
