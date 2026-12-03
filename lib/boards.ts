// The three Kanban boards (ADR-0021). Stage ids match migrations/008_boards.sql's check constraint.
// The dashboard in hju-dev/portfolio keeps a copy of this table for its move rules and labels.

export const BOARDS = {
  journey: { label: 'Customer journey', stages: ['lead', 'proposal', 'client', 'life_support'] },
  work: { label: 'Work queue', stages: ['new', 'airlock', 'approved', 'done', 'rejected'] },
  forge: { label: 'Forge builds', stages: ['brief', 'gate_brief', 'design', 'gate_design', 'build', 'gate_preview', 'launched'] },
} as const

export type BoardId = keyof typeof BOARDS

export const STAGE_LABELS: Record<string, string> = {
  lead: 'Lead', proposal: 'Proposal', client: 'Client', life_support: 'Life Support',
  new: 'New', airlock: 'Airlock', approved: 'Approved', done: 'Done', rejected: 'Rejected',
  brief: 'Brief', gate_brief: 'Gate 1: brief', design: 'Design', gate_design: 'Gate 2: design',
  build: 'Build and audit', gate_preview: 'Gate 3: preview', launched: 'Launched',
}

export const isBoard = (value: unknown): value is BoardId => typeof value === 'string' && value in BOARDS

export const isStage = (board: BoardId, stage: unknown): boolean =>
  typeof stage === 'string' && (BOARDS[board].stages as readonly string[]).includes(stage)

// Whether a card may move from one stage to another. Forge never skips a gate (CLAUDE.md, "Never skip a
// gate"): forward is one step at a time, back is allowed to any earlier stage. The work queue's Airlock
// is only left by Henry's decision (approved or rejected), never straight to done. There is no
// "ready to send" stage anywhere while pitches are on hold.
export function canMove(board: BoardId, from: string, to: string): boolean {
  if (!isStage(board, from) || !isStage(board, to) || from === to) return false
  const stages = BOARDS[board].stages as readonly string[]
  const [i, j] = [stages.indexOf(from), stages.indexOf(to)]
  if (board === 'forge') return j === i + 1 || j < i
  if (board === 'work' && from === 'airlock') return to === 'approved' || to === 'rejected' || to === 'new'
  if (board === 'work' && to === 'done') return from === 'approved'
  return true
}
