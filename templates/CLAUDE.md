# {{project_name}}

{{one_line_description}}

## Commands
- Build: `npm run build`
- Start (dev): `npm run dev` (port below)
- Type check: `npm run typecheck`
- Test (your module): `npx playwright test tests/acceptance/<module>.spec.ts`
- Gate (authoritative): `bash /workspace/harness/scripts/gate.sh worker <module>`

## Definition of done
Done = the harness gate passes. Green local tests alone do not count.
If the gate blocks you, fix your code, never the spec.

## Locked paths (read only)
- `oracle/`
- `tests/acceptance/`
- `tests/sweep/`
- `scripts/`

If a locked file looks wrong, write one line to `NOTES-<task id>.md` and stop.

## Git
- Work only on your task branch. Never push to `main`.
- Commit small, with a clear message.

## Where things live
- Tasks: `tasks/` (one file per task). Ledger: `ledger/`.
- Status is written by the harness. Do not write status reports.
- Assumptions: `intake/ASSUMPTIONS.md` (append only).

## Ports
- Dev server for your task is already running on the port named in your prompt.
- Do not start servers on other ports.

## Style
- UI work: follow `.claude/rules/frontend.md`.
- Keep changes inside the globs you own.
