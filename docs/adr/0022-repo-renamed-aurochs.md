# 22. The repo and local folder are named aurochs

Date: 2026-12-03

## Status

Accepted (Henry, Dec 3, 2026). Supersedes the "repo name" part of ADR-0019's "Unchanged" list. Everything else in that list keeps its old name.

## Decision

The GitHub repo is `hju-dev/aurochs` (renamed from `hju-dev/agent-lab`), and Henry's local clone is `C:\Users\h\aurochs`. GitHub redirects the old repo URLs, so links in the journal, ADRs and past PRs keep working and are left as written. The npm package name is `aurochs`. The `/api/lab` route, the `lab:*` Upstash keys, the `lab` schema and roles, workflow file names and the internal ids (`site-doctor`, `lead-scout`) keep their old names, so nothing in production changes.
