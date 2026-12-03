// The board rules (ADR-0021), and that lib/boards.ts and migration 008 list the same stages.
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { BOARDS, canMove, STAGE_LABELS, type BoardId } from '../lib/boards.ts'

describe('move rules', () => {
  test('Forge never skips a gate: forward one step at a time', () => {
    expect(canMove('forge', 'brief', 'gate_brief')).toBe(true)
    expect(canMove('forge', 'brief', 'design')).toBe(false)
    expect(canMove('forge', 'build', 'launched')).toBe(false)
    expect(canMove('forge', 'gate_preview', 'launched')).toBe(true)
  })

  test('Forge cards can go back to any earlier stage', () => {
    expect(canMove('forge', 'gate_design', 'brief')).toBe(true)
  })

  test('the Airlock is left only by approving, rejecting or sending back to new', () => {
    expect(canMove('work', 'airlock', 'done')).toBe(false)
    expect(canMove('work', 'airlock', 'approved')).toBe(true)
    expect(canMove('work', 'airlock', 'rejected')).toBe(true)
    expect(canMove('work', 'new', 'done')).toBe(false)
    expect(canMove('work', 'approved', 'done')).toBe(true)
  })

  test('unknown stages and staying put are refused', () => {
    expect(canMove('journey', 'lead', 'ready_to_send')).toBe(false)
    expect(canMove('journey', 'lead', 'lead')).toBe(false)
  })

  test('no stage means "ready to send" while pitches are on hold', () => {
    const all = Object.values(BOARDS).flatMap((b) => b.stages as readonly string[])
    expect(all.join()).not.toMatch(/ready|send/)
  })
})

test('every stage has a label', () => {
  for (const b of Object.values(BOARDS)) for (const s of b.stages) expect(STAGE_LABELS[s], s).toBeTruthy()
})

test('migration 008 allows exactly the stages in lib/boards.ts', () => {
  const sql = readFileSync(new URL('../migrations/008_boards.sql', import.meta.url), 'utf8')
  for (const [board, def] of Object.entries(BOARDS) as [BoardId, (typeof BOARDS)[BoardId]][]) {
    const m = sql.match(new RegExp(`board = '${board}' and stage in \\(([^)]*)\\)`))
    expect(m, board).not.toBeNull()
    expect(m![1].match(/'([a-z_]+)'/g)!.map((s) => s.slice(1, -1))).toEqual([...def.stages])
  }
})
