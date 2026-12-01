# Definition of done (production-ready)

**Rule:** a line is done only when it is a passing check or a written waiver. A waiver lives in `intake/ASSUMPTIONS.md` and is referenced in the last column. A blank "Waiver ref" is only valid for Status `check`.

Status values: `check` (a named, passing automated check) or `waiver` (written waiver, fill in the ID).

| ID | DoD line | Enforced by | Status | Waiver ref |
|----|----------|-------------|--------|------------|
| DOD-01 | Backend and persistence: real datastore with migrations in the repo | manual | waiver | A-___ (fill in) |
| DOD-02 | Backend and persistence: edits survive reload and a second session | manual | waiver | A-___ (fill in) |
| DOD-03 | Backend and persistence: seed and reset scripts | manual | waiver | A-___ (fill in) |
| DOD-04 | Backend and persistence: no figures hard-coded outside the store | gate.sh step oracle | check | |
| DOD-05 | Auth: every non-public route and API handler rejects unauthenticated and wrong-role requests (one spec per role) | manual | waiver | A-___ (fill in) |
| DOD-06 | Auth: sessions expire | manual | waiver | A-___ (fill in) |
| DOD-07 | Auth: logout works | manual | waiver | A-___ (fill in) |
| DOD-08 | States: every data view has loading, empty and error states, each with a spec that forces it | gate.sh step acceptance | check | |
| DOD-09 | Validation: every editable field is validated on client and server | gate.sh step acceptance | check | |
| DOD-10 | Validation: each acceptance scenario has a failure twin | gate.sh step acceptance | check | |
| DOD-11 | Accessibility: axe has zero serious or critical findings on every route | manual | waiver | A-___ (fill in) |
| DOD-12 | Accessibility: full keyboard path through each core task | manual | waiver | A-___ (fill in) |
| DOD-13 | Accessibility: visible focus | templates/tests/polish/hover-focus.spec.ts | check | |
| DOD-14 | Accessibility: labels on all inputs | manual | waiver | A-___ (fill in) |
| DOD-15 | Accessibility: contrast AA | manual | waiver | A-___ (fill in) |
| DOD-16 | Security: dependency audit has no high or critical findings | .github/workflows/ci.yml | waiver | A-___ (fill in) |
| DOD-17 | Security: no secrets in the repo or client bundle (scan in CI) | .github/workflows/ci.yml | waiver | A-___ (fill in) |
| DOD-18 | Security: authorization is checked server-side | manual | waiver | A-___ (fill in) |
| DOD-19 | Security: security headers set | scripts/smoke.sh | waiver | A-___ (fill in) |
| DOD-20 | Security: a rate limit on auth and write endpoints | manual | waiver | A-___ (fill in) |
| DOD-21 | Env and secrets: `.env.example` lists every variable with no values | manual | waiver | A-___ (fill in) |
| DOD-22 | Env and secrets: the app refuses to boot with a missing variable | gate.sh step server | waiver | A-___ (fill in) |
| DOD-23 | Env and secrets: secrets live only in the host's secret store | manual | waiver | A-___ (fill in) |
| DOD-24 | Env and secrets: no env file is ever printed to logs | manual | waiver | A-___ (fill in) |
| DOD-25 | CI independent of agents: `gate.sh main` runs on every push from a clean clone with no Claude credentials | .github/workflows/ci.yml | check | |
| DOD-26 | CI independent of agents: main is protected on it | manual | waiver | A-___ (fill in) |
| DOD-27 | Deploy: one command, repeatable, from CI or `scripts/deploy.sh` | scripts/deploy.sh | check | |
| DOD-28 | Deploy: the release is tagged with the commit | scripts/deploy.sh | check | |
| DOD-29 | Post-deploy smoke: `scripts/smoke.sh <url>` checks health, login, one read, one write and one core flow against the live URL | scripts/smoke.sh | check | |
| DOD-30 | Rollback: `scripts/rollback.sh` restores the previous release | scripts/rollback.sh | check | |
| DOD-31 | Rollback: drilled once per project | manual | waiver | A-___ (fill in) |
| DOD-32 | Rollback: migrations are reversible or forward-only with a stated plan | manual | waiver | A-___ (fill in) |
| DOD-33 | Polish: no console errors or failed requests on any route | templates/tests/polish/console-network.spec.ts | check | |
| DOD-34 | Polish: no lorem, "TODO" or placeholder text | templates/tests/polish/placeholder-text.spec.ts | check | |
| DOD-35 | Polish: title and favicon on every route; a real 404 page | templates/tests/polish/meta-404.spec.ts | check | |
| DOD-36 | Polish: hover and focus styles on every control in the inventory | templates/tests/polish/hover-focus.spec.ts | check | |
| DOD-37 | Polish: no horizontal overflow at 390 | templates/tests/polish/overflow-390.spec.ts; tests/sweep/layout-390.spec.ts | check | |
| DOD-38 | Polish: no dead links; images have dimensions and alt text | templates/tests/polish/links-images.spec.ts | check | |
| DOD-39 | Sign-off: one walkthrough with expected outcomes first (`walkthrough/SCRIPT.md`) | manual | waiver | A-___ (fill in) |
| DOD-40 | Sign-off: a contact sheet (`scripts/contact-sheet-rc.py`) | manual | waiver | A-___ (fill in) |
| DOD-41 | Sign-off: the human reviewer's 10-minute pass | manual | waiver | A-___ (fill in) |
| DOD-42 | Sign-off: each find is locked as a regression spec | gate.sh step acceptance | check | |

Build integrity (not a DoD line, always required): gate.sh steps `tsc` and `build` pass, and `gate.sh sweep` passes.
