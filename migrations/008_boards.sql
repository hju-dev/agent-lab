-- 008: the three Kanban boards (ADR-0021): the customer journey, the work queue and Forge builds.
-- Cards are private (RLS, lab_admin only). The public page sees counts per column, nothing else (S1).
-- The stage lists must match lib/boards.ts; tests/boards.test.ts checks that they do.

create table lab.board_cards (
  id text primary key,
  board text not null check (board in ('journey', 'work', 'forge')),
  stage text not null,
  title text not null check (char_length(title) between 1 and 120),
  site_id text references lab.sites (id),
  source text not null default 'henry' check (source in ('henry', 'med-bay', 'recon')),
  created_at timestamptz not null default now(),
  moved_at timestamptz not null default now(),
  constraint stage_fits_board check (
    (board = 'journey' and stage in ('lead', 'proposal', 'client', 'life_support')) or
    (board = 'work' and stage in ('new', 'airlock', 'approved', 'done', 'rejected')) or
    (board = 'forge' and stage in ('brief', 'gate_brief', 'design', 'gate_design', 'build', 'gate_preview', 'launched'))
  )
);
alter table lab.board_cards enable row level security;

-- Henry (through the dashboard) reads and moves every card.
grant select, insert, update, delete on lab.board_cards to lab_admin;
create policy board_cards_admin on lab.board_cards for all to lab_admin using (true) with check (true);

-- Agents only add new cards to the work queue's first column. They can't move or read cards.
grant insert on lab.board_cards to lab_agent;
create policy board_cards_agent_insert on lab.board_cards for insert to lab_agent
  with check (board = 'work' and stage = 'new' and source <> 'henry');

-- Counts per column. No titles, sites or ids (S1). Runs with its owner's rights, like the other public views.
create view lab.public_board as
select board, stage, count(*)::int as cards
from lab.board_cards
group by board, stage;
grant select on lab.public_board to lab_public, lab_agent, lab_admin;
