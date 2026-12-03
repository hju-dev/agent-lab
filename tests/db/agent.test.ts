// lab_agent's rights, and that a repeated save adds no rows (S10). Runs on CI's throwaway Postgres only:
// it needs a superuser (CI_OWNER_URL) to switch roles, and it rolls everything back, so it leaves no rows.
import { spawnSync } from 'node:child_process'
import { describe, expect, test } from 'vitest'

const url = process.env.CI_OWNER_URL
if (process.env.CI && !url) throw new Error('CI_OWNER_URL is not set, so the lab_agent tests cannot run in CI')

// Runs the statements as lab_agent inside a transaction that is always rolled back.
// Returns psql's output, which includes command tags such as "INSERT 0 1".
function asAgent(sql: string) {
  const script = `begin;
insert into lab.sites (id, name, url) values ('test-site', 'Test Site', 'https://test.example/');
set local role lab_agent;
${sql}
rollback;`
  const r = spawnSync('psql', [url!, '-X', '-t', '-A', '-v', 'ON_ERROR_STOP=1'], { input: script, encoding: 'utf8' })
  if (r.error) throw new Error(`Couldn't start psql: ${r.error.message}`)
  return { ok: r.status === 0, out: r.stdout, err: r.stderr }
}

describe.skipIf(!url)('lab_agent (Phase 2)', () => {
  // Same statements as agents/site-doctor/index.ts. "on conflict do nothing" names no columns on purpose:
  // naming them makes Postgres demand read access, which lab_agent doesn't have.
  test('saving the same run, check and event twice adds each once (S10)', () => {
    const save = `insert into lab.runs (id, agent_id, status, started_at) values ('gh-1-1', 'site-doctor', 'succeeded', now()) on conflict do nothing;
insert into lab.site_checks (site_id, checked_at, is_up, response_ms) values ('test-site', '2026-11-05T04:37:00Z', true, 120) on conflict do nothing;
insert into lab.events (id, agent_id, run_id, kind) values ('gh-1-1:1', 'site-doctor', 'gh-1-1', 'uptime') on conflict do nothing;`
    const r = asAgent(`${save}\n${save}`)
    expect(r.ok, r.err).toBe(true)
    // The first INSERT is the test's own site, added as the owner.
    expect(r.out.match(/INSERT 0 \d/g)).toEqual(['INSERT 0 1', 'INSERT 0 1', 'INSERT 0 1', 'INSERT 0 1', 'INSERT 0 0', 'INSERT 0 0', 'INSERT 0 0'])
  })

  test('can read the sites it checks', () => {
    const r = asAgent('select count(*) from lab.sites;')
    expect(r.ok, r.err).toBe(true)
  })

  // Migration 004: the agent reads its past checks to spot "down twice" and score drops.
  test('can read past checks', () => {
    const r = asAgent('select count(*) from lab.site_checks;')
    expect(r.ok, r.err).toBe(true)
  })

  test('cannot read events or change sites', () => {
    expect(asAgent('select 1 from lab.events limit 1;').err).toMatch(/permission denied/)
    expect(asAgent("update lab.sites set name = 'x';").err).toMatch(/permission denied/)
  })

  // ADR-0021: a finding becomes a card in the work queue's first column, and that's all an agent may do.
  test('adds a work queue card for a finding, once, and nothing else on the boards', () => {
    const card = `insert into lab.board_cards (id, board, stage, title, site_id, source) values ('gh-1-1:finding:down_twice:test-site', 'work', 'new', 'Down at two checks in a row', 'test-site', 'med-bay') on conflict do nothing;`
    const r = asAgent(`${card}\n${card}`)
    expect(r.ok, r.err).toBe(true)
    expect(r.out.match(/INSERT 0 \d/g)).toEqual(['INSERT 0 1', 'INSERT 0 1', 'INSERT 0 0'])
  })

  test.each([
    ['a card past the first column', `insert into lab.board_cards (id, board, stage, title, source) values ('x', 'work', 'approved', 't', 'med-bay');`],
    ['a Forge card', `insert into lab.board_cards (id, board, stage, title, source) values ('x', 'forge', 'brief', 't', 'med-bay');`],
    ['a card that claims to be Henry\'s', `insert into lab.board_cards (id, board, stage, title, source) values ('x', 'work', 'new', 't', 'henry');`],
    ['moving a card', `update lab.board_cards set stage = 'approved';`],
    ['reading the cards', `select title from lab.board_cards;`],
  ])('is refused %s', (_, sql) => {
    expect(asAgent(sql).ok).toBe(false)
  })
})
