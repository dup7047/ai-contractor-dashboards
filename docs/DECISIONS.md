# Decisions, blockers and remaining work

## Decisions
- **Rules-based AI instead of live LLM.** The demo must run offline with no secrets or paid APIs, and its output must be repeatable in a meeting. Every generated output is labeled as simulated and deterministic.
- **No chart library.** Charts are SVG/CSS with a table equivalent, which keeps the bundle small and Lighthouse high.
- **Static export.** `GITHUB_PAGES=1` builds a static site with base path `/ai-contractor-dashboards`, so the same code serves locally and on Pages. All asset URLs go through `asset()`.
- **Fixed demo date** (`DEMO_TODAY = 2026-12-01`). Displayed content never reads the clock, and there is no `Math.random`.
- **State.** Business Development, Documents and Assistant are global; Estimation and Project Management are per project. Seeds render on the server and `localStorage` loads in an effect to avoid hydration mismatches.
- **Downloads** are `.txt` files; PDF comes from the browser print dialog.
- **Approvals** change UI state only and always say "not sent".
- **Local fonts** (`@fontsource/inter`), no network fonts or hotlinked images.

- **Business Development follows PITCH p2 (dark navy CRM), not the older RES p2 white ModuleTemplate.** Owner decision (2026-11-30): the design source of truth for DF2 is the dark navy CRM in Website_Pitch_Ideas p2 — pipeline KPI strip, stage columns with deal cards, Deal Intelligence, fit gauge, and revenue forecast — under the fictional Atlas Construction / Atlas CRM brand. Do not copy vendor product names. The earlier RES p2 white workspace is superseded for this module.
- **Executive Assistant keeps the PITCH p9 purple palette.** Owner decision (2026-11-30): the purple workspace chrome matches p9 and must not be recolored to the navy/teal system. AI findings sit beside the workspace, with the primary action under both columns.
- **First-load panels are pre-populated.** No module may open a panel empty or with “run X first” copy. Analyze / Generate / Start call remain re-runs. Seeded sample analysis, daily report, proposal preview, and a sample past-call transcript are visible on first load. Story-stepper flags still change only after the user takes the corresponding action (so Reset returns 0/5).

## Blockers
- No live inference: the environment forbids network calls and secrets, so live AI is Future.
- Deployment is performed by the Pages workflow from the GitHub repository; it was not verified from the build environment, so H1 is "pending final audit".

## Remaining work
- Complete the final audit rows marked "pending final audit" in `docs/REQUIREMENTS.md`. Several lack an e2e assertion for on-screen labels (simulated-integration labels, rates note, fictional-opportunity label, per-output badge); adding them would close those rows.
- Review contact sheets against the design mockups (A7) and rehearse the walkthrough.
- Future features (see `/status`): live LLM inference, real opportunity feeds, email/calendar/telephony integrations, microphone transcription, PDF upload parsing, autonomous agents, production authentication.

- The exact title "BMTech Client Showcase" is owner-approved for the showcase section and page title; the hygiene test allows only that string.
