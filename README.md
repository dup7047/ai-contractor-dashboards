# Construction AI Command Center (demo)

A fictional, front-end-only demo for **Atlas Construction** (a made-up company). It shows five AI application modules plus an ROI calculator in one Next.js app:

1. **Business Development**: opportunity pipeline, filters, fit scoring, bid/no-bid, outreach draft
2. **Estimation & Procurement**: estimator, markup vs margin, supplier quotes, proposal draft
3. **Project Management**: portfolio, schedule, site notes to daily report, risks, tasks
4. **Document & Risk**: contract clause extraction with citations, Q&A, obligations
5. **Executive Assistant**: simulated receptionist call, lead, booking, follow-ups, briefing
6. **ROI calculator**

## Read this first: everything is simulated

- All people, companies, opportunities, contracts and figures are **fictional**. Phone numbers use 555-01xx and emails use `example.com`.
- The "AI" is **deterministic, rules-based or scripted logic** that runs in the browser. Outputs are labeled "Simulated AI · deterministic demo output". No LLM is called.
- There are **no network calls at runtime**, no paid APIs, no secrets, no telephony, and nothing is sent, booked or purchased. Approvals only change on-screen state ("demo, not sent").
- The demo date is fixed at **Dec 1, 2026** so output is repeatable.
- The in-app `/status` page lists every feature as Live, Simulated or Future.

Photo credits for the self-hosted hero, site, and avatar images are in [`docs/PHOTO-CREDITS.md`](docs/PHOTO-CREDITS.md).

## Setup

Requires Node 22.

```bash
npm ci
npm run dev                 # http://localhost:3000
npm run build && npm run start -- -p 3100
npm run build:pages         # static export to out/ (GitHub Pages base path)
```

## Tests

```bash
npm run typecheck
npm run lint
npm run test:unit           # rules engines, data, hygiene scan
npm run build && npm run test:e2e   # Playwright, desktop + 390px mobile (serves the build on :3100)
npm run build:pages && npm run test:pages   # same e2e against the static export
npm run test:visual         # screenshot baselines
npm run lh                  # Lighthouse across all routes
npm run shots && npm run sheets             # screenshots and contact sheets (local only)
```

`docs/REQUIREMENTS.md` maps each requirement to the test that covers it.

## Deploy

The app is published by the Pages workflow (`.github/workflows/pages.yml`) at:

**https://dup7047.github.io/ai-contractor-dashboards/**

Source: `github.com/dup7047/ai-contractor-dashboards`. The workflow runs `npm ci` and `npm run build:pages` (which sets `GITHUB_PAGES=1`: static export, base path `/ai-contractor-dashboards`, trailing slashes, unoptimized images) and deploys `out/` on every push to `main`.

## Demo walkthrough (about 5 minutes)

Start from the Overview (`/`) and click **Reset demo** so the story panel shows 0/5. The same path is automated in `tests/e2e/story.spec.ts`.

1. **Discover.** Open **Launch application** on *Opportunities*. KPIs read 7 qualified / 28 discovered / $12.4M. Click the sample search ("commercial renovations in Manhattan, $250k–$5M"): KPIs become 8 / 4 / $4.5M. Clear the filters, then click **Draft outreach** (draft names the Midtown office fit-out; approving says "not sent"). Click **Approve bid pursuit**: "Approved for pursuit (demo)" and the pipeline moves to Approval. Follow **Estimate this bid**.
2. **Estimate.** Defaults: $500,000 cost, 15% markup, $575,000 bid, 13.0% margin. Try 3,000 sq ft: $345,000 bid. Set it back to 5,000. Compare supplier quotes (recommendation: Supplier C, $17,100 / 3 days). Click **Generate proposal**, download the `.txt` draft, and approve it. Follow **Review the contract**.
3. **Review.** Click **Analyze agreement**: 180 days, $2,500/day delay damages, 5-day change notice. Click a finding's source link to jump to the clause. Ask a suggested question and see the cited answer. Draft and approve the notice reminder (not sent). Follow **Track construction**.
4. **Track.** KPIs: 8 active jobs, 3 risks, 12 deadlines. Click **Generate daily report** for the six report fields (12 workers, second-floor electrical complete, plumbing 80%, drywall delayed 3 days, interior finishing risk, recommended action). Inspect and mark a risk reviewed. Follow **Handle customer communications**.
5. **Communicate.** Click **Start simulated call** and pick the first option at each prompt (7 times). A lead (L-105) is created and a consultation is booked (mock). KPIs go from 4/8/3 to 5/9/4. Follow **Back to Overview**: the Demo story panel reads 5/5.

Finish with **ROI calculator** (defaults: $108,000 annual value, $18,000 fees, $90,000 net) and `/status`.

## Status & limitations

- Live LLM inference, real feeds, email/calendar/telephony, microphone transcription, PDF parsing and authentication are **Future** and not built. See `/status` and `docs/DECISIONS.md`.
- Uploads accept `.txt` only and are read locally.
- Rates are illustrative, not a quote. The ROI figure excludes setup costs and is not guaranteed savings.
- Saved state lives in this browser's `localStorage` (keys `acd:v1:*`). **Reset demo** (top bar on the hub and module pages) clears it; or clear site data for the page in browser settings, or run `localStorage.clear()` in the console, then reload.
- A few requirement rows are still "pending final audit" in `docs/REQUIREMENTS.md`. Task progress is in `docs/TASKS.md`.
