# Requirements checklist

Sources (client documents, kept outside the repo):
- **BRIEF** = Construction AI Project Brief (3 pages)
- **RES** = Construction AI Visual Research guide (7 pages)
- **PITCH** = Website Pitch Ideas (15 pages, numbered 58–72 in the footer; cited here as PITCH p.N = PDF page N)

Status column: PASS only where a named test (or screenshot) shows it; otherwise "pending final audit". Verified against a local run of typecheck, lint, test:unit (50), test:e2e (45 + 1 mobile-only skip), test:pages (45) and test:visual (26) — see README.

## A. Platform & shell
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| A1 | One launch page / centralized showcase landing ("Construction AI Command Center", "ATLAS CONSTRUCTION / DEMO MODE") with tiles for the 5 modules + ROI calculator, each with name + outcome tagline (Win more contracts / Protect profit margins / Deliver projects on time / Prevent costly mistakes / Reduce administrative work / Measure recovered time) | BRIEF p2; RES p1 mockup; PITCH p13 | PASS: e2e showcase.spec 'showcase hero, tiles, story, website cards, solutions, ROI CTA' |
| A2 | Launch tiles show a live metric + "Launch application" (e.g. 8 active projects, 3 risks identified, 4 new customer leads, View AI impact & ROI) | PITCH p1 | PASS: e2e showcase.spec (tile metrics 7 / $575,000 / 8 / 3 / 4 / View AI impact & ROI) |
| A3 | Five navigable module routes + ROI calculator route; navigation between applications fully functional; no broken links | BRIEF p2, p3; PITCH p11 | PASS: e2e shell.spec 'all internal links resolve' + route tests; `npm run test:pages` (45 passed) |
| A4 | Shared sidebar (dark navy) with Overview, Opportunities, Estimation, Projects, Documents, Assistant (+ ROI); active item highlighted | RES p2–6 mockups; BRIEF p2 | PASS: e2e shell.spec 'sidebar lists all items in order' + aria-current per route |
| A5 | Project selector; all screens share project ID AT-001 (Atlas Construction, 5,000 sq. ft. Midtown/Manhattan office renovation) | BRIEF p2; RES p1; PITCH p14 | PASS: e2e shell.spec 'project selector persists across routes and reload', 'active-project-label' AT-001 on every route |
| A6 | Each module page follows the mockup template: title + "ATLAS CONSTRUCTION / SAMPLE DATA" subtitle, 3 KPI cards, "Workspace" panel, "AI findings" panel, full-width teal primary action button | RES p2–6 | PASS: title/KPIs asserted in each module spec; Workspace/AI findings panels and button layout visual baselines `tests/visual/routes.spec.ts` (panels not asserted in e2e) |
| A7 | Visual system: dark navy nav, white work surfaces, teal actions, muted blue-gray text, amber/red only for real risk states; Lato or Inter; 8px spacing rhythm; compact readable tables; meaningful charts | RES p1; BRIEF p2 | pending final audit (visual baselines + Lighthouse a11y 100 support it; mockup match needs contact-sheet review) |
| A8 | Each module has a distinct functional workspace | BRIEF p2 | PASS: the five module e2e specs exercise distinct workspaces |
| A9 | Clear demo-mode / sample-data labels; simulated integrations labeled | BRIEF p2 | PASS (banner): e2e shell.spec 'route …: title, banner, sidebar active'; pending final audit for simulated-integration labels (not asserted in e2e) |
| A10 | Responsive enterprise UI (desktop 1440 + mobile 390) | BRIEF p2 | PASS: all e2e run at desktop + mobile (390) with the no-horizontal-overflow fixture (`tests/e2e/helpers.ts`); visual baselines for both |
| A11 | Reset-demo action restores the initial state | BRIEF p3 | PASS: e2e reset.spec 'reset restores every module to seeds'; unit reducer.spec 'RESET returns seeds' |
| A12 | Website showcase kept as a separate section; showcase organized as Website Showcase (5 sites) + AI Applications (5 solutions) + Business ROI Calculator | RES p1; PITCH p10 | PASS: e2e showcase.spec (5 website cards with hrefs/target, 5 AI cards, ROI CTA) |
| A13 | Demo narrative flow: discover → estimate → review contract → track construction → customer comms (continuous story, cross-links between modules) | RES p1; PITCH p14 | PASS: e2e story.spec 'full walkthrough via Next step links reaches 5/5' |
| A14 | Distinguish live AI inference from rules-based/scripted behavior; deterministic fallback outputs clearly marked | BRIEF p2, p3 | PASS (status matrix): e2e status.spec 'status matrix rows, statuses, legend'; pending final audit for per-output badge (not asserted in e2e) |
| A15 | Human review / approval step for bids, contract findings and actions | BRIEF p2; RES p2–6 agent workflows | PASS: approval status 'not sent' asserted in BD, Estimation, Docs and PM specs (outreach-status, proposal-status, notice-status, task T-3 'Assigned (demo)'); risk review in PM spec; Assistant follow-up approve in EA spec |
| A16 | No production telephony, external messages, live purchases or actual bookings; no exposed secrets | BRIEF p2, p3 | PASS: network guard in `tests/e2e/helpers.ts` fails any off-origin request; unit hygiene.spec 'tracked files are clean' (no secrets) |
| A17 | Fictional opportunities never represented as real | PITCH p3 | PASS (fictional data): unit data.spec 'fictional contact details'; pending final audit for the on-screen label (not asserted in e2e) |

## B. Business Development (Module 01)
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| B1 | Header "Opportunity pipeline"; KPIs 7 qualified / 28 discovered / $12.4M pipeline (update with filters) | RES p2 | PASS: e2e business-development.spec 'BD: sample search, detail, outreach, approve' (7 / 28 / $12.4M; 4 / 8 / $4.5M after filter); unit opportunities.spec 'full set summary' |
| B2 | Search/filter (query "commercial renovations in Manhattan, $250k–$5M"; type, location, value range); filter changes visible results | BRIEF p1; RES p2, p7; PITCH p2 | PASS: e2e business-development.spec 'BD: sample search, detail, outreach, approve' (sample query, location filter); unit opportunities.spec 'sample search gives 8 / 4 / $4,485,000' |
| B3 | Ranked table / opportunity cards: Midtown office fit-out $575,000 96% fit; Brooklyn residential $420,000 91%; Queens hotel renovation $1.8M 88%; etc. | RES p2; BRIEF p1; PITCH p3 | PASS: unit opportunities.spec 'ranking'; pending final audit for on-screen top rows |
| B4 | Opportunity detail: est. value, potential customer info, relevance score + fit rationale, bid deadline | BRIEF p1; PITCH p2 | pending final audit (detail view not asserted; data.spec 'fit factors sum to score and respect maxima' covers the data) |
| B5 | Pipeline stages (discovery → qualification → proposal → approval) | RES p2 | PASS: e2e business-development.spec 'BD: sample search, detail, outreach, approve' (bd-stage-approval aria-current after approve); unit opportunities.spec 'outreach and stages' |
| B6 | AI findings: "Recommend Midtown: commercial fit-out experience" + bid/no-bid recommendation | RES p2; PITCH p3 | PASS (logic): unit opportunities.spec 'recommendBid boundaries'; pending final audit for on-screen findings text |
| B7 | "Draft outreach" preview references the selected project; no messages sent | RES p2, p7; BRIEF p1 | PASS: e2e business-development.spec 'BD: sample search, detail, outreach, approve' (draft mentions 'Midtown office fit-out', status 'not sent'); unit opportunities.spec 'outreach and stages' |
| B8 | Approve or reject | RES p2 | PASS: e2e business-development.spec 'BD: sample search, detail, outreach, approve' (approve status text, reject lowers qualified to 6); unit reducer.spec 'reject lowers qualified count' |

## C. Estimation & Procurement (Module 02)
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| C1 | Header "Estimate workspace"; KPIs $500,000 cost / 15% markup / $575,000 bid for 5,000 sq ft default | RES p3 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' ($500,000 / $575,000); unit estimator.spec 'C1 / C4 reference values' |
| C2 | Scope input: project type (Commercial office renovation), square footage, finish quality Standard/Premium/Luxury, profit markup slider | BRIEF p1; PITCH p3–4 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (sqft, finish Premium); pending final audit for project-type and markup slider |
| C3 | Editable cost table Materials / Labor / Subcontractors / Other; totals recalc and reconcile (sum of lines = cost; bid = cost × (1+markup)) | BRIEF p1, p3; RES p3, p7 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (edit materials → $505,000; reset → $500,000); unit estimator.spec 'override reconciliation and margin' |
| C4 | Reference calc: 3,000 sq ft Standard 15% → $105k/$120k/$60k/$15k, bid $345,000, profit $45,000 | PITCH p4 | PASS: unit estimator.spec 'C1 / C4 reference values'; e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (3,000 sf → $345,000) |
| C5 | Markup and margin distinguished (margin = profit / bid) | RES p7; BRIEF p1 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (margin 13.0%); unit estimator.spec 'override reconciliation and margin' |
| C6 | Rates labeled illustrative | RES p7; PITCH p4 | pending final audit (label not asserted in e2e) |
| C7 | Supplier quote comparison (sample quotes, e.g. Supplier C $17,100 / 3 days; verify equivalent scope); supplier integrations simulated | RES p3; BRIEF p1; PITCH p4, p11 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' ('Supplier C: $17,100 / 3 days'); unit quotes.spec 'normalizes and ranks' |
| C8 | Generate proposal → proposal preview/draft, downloadable | RES p3; BRIEF p1; PITCH p4 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (preview 'DRAFT: requires approval', download atlas-AT-001-proposal-draft.txt); unit proposal.spec 'proposal text' |
| C9 | Meaningful chart(s) (cost breakdown) | RES p1; PITCH p3 | pending final audit (chart covered only by visual baselines, `estimation-*` snapshots) |
| C10 | Optional: sample scope-of-work document extraction | PITCH p4 | PASS: e2e estimation.spec 'Estimation: defaults, edits, quotes, proposal, extraction' (extract → 5,000 → apply); unit scopeExtract.spec 'extracts sample' |

## D. Project Management (Module 03)
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| D1 | Header "Project command center"; KPIs 8 active jobs / 3 risks / 12 deadlines | RES p4 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (8 / '3 awaiting review' / 12) |
| D2 | Portfolio KPIs + progress bars (Demolition 100%, Electrical floor 2 complete, Plumbing 80%, Drywall delayed 3 days) | RES p4; BRIEF p1 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (progress-drywall 'Delayed 3 days'); pending final audit for the other three progress rows |
| D3 | Schedule (Gantt/calendar view) | BRIEF p1; RES p4; PITCH p5 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (Gantt bar, schedule list toggle) |
| D4 | Subcontractor assignments and construction photographs | PITCH p5 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (subcontractor table, site-photo-4) |
| D5 | Site notes input (Daily Site Reporting Assistant, sample supervisor update) | BRIEF p1; PITCH p5–6 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (sample chip swaps note, custom note input) |
| D6 | Generate daily report: Workforce 12 workers / Electrical Second floor complete / Plumbing 80% complete / Material delivery Drywall delayed 3 days / Schedule risk Interior finishing + Recommended action | PITCH p6; RES p4 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (12 workers, Second floor complete, Drywall delayed 3 days, Interior finishing); unit siteReport.spec 'default note yields the six exact fields' |
| D7 | New input produces matching report; unknown fields remain unknown | RES p7; BRIEF p3 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (quiet note → Unknown); unit siteReport.spec 'quiet-day note leaves Electrical Unknown', 'every input sentence is preserved' |
| D8 | AI alerts; risks require review; inspect risk | RES p4, p7; BRIEF p1 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (inspect shows evidence; review lowers count to '2 awaiting review') |
| D9 | Task queue; assign draft follow-up | BRIEF p1; RES p4 | PASS: e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (assign → approve → 'Assigned (demo)') |
| D10 | Optional: microphone transcription; report PDF export | PITCH p6; BRIEF p2 | PASS (report download): e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (daily-report download); mic is Future per `/status` |

## E. Document & Risk (Module 04)
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| E1 | Header "Contract intelligence"; KPIs 180 days / $2,500/day / 5-day notice | RES p5 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (180 days, $2,500/day); unit contract.spec |
| E2 | Split screen: original document (PDF preview) left, AI analysis right; Construction_Agreement.pdf sample | PITCH p7–8; BRIEF p1 | pending final audit (split view only covered by visual baselines `document-intelligence-*`) |
| E3 | Findings: Section 8 completion 180 days; Section 8 $2,500/day delay damages (High financial risk); Section 12 written change notice 5 business days (Important deadline); Recommended actions | RES p5; PITCH p7–8 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (F-LD, F-COMPLETION 'July 3, 2027'); unit contract.spec 'six findings; every quote is a substring of its clause' |
| E4 | Every extracted claim links to actual sample clause (click source highlights clause); findings match sample source | RES p5, p7; BRIEF p3 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (source click → clause-8-2 aria-current + focused); unit contract.spec 'six findings; every quote is a substring of its clause' |
| E5 | Risk register | BRIEF p1 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (risk-register shows $2,500); unit contract.spec 'missing facts and risk register' |
| E6 | Q&A about the contract | BRIEF p1; RES p5; PITCH p8 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (cited answer §8.1; out-of-scope → 'Not found in the agreement.'); unit contract.spec 'Q&A cites clauses; out-of-scope is not found' |
| E7 | Obligation calendar | BRIEF p1 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (obligation-completion 'Jul 3, 2027'); unit contract.spec 'obligations' |
| E8 | Draft reminder / notice (human approval) | RES p5 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (draft cites §12.1; status 'not sent') |
| E9 | Missing facts flagged; no legal advice; human verification notice | RES p7; PITCH p8 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (legal-disclaimer visible; missing-facts 'Exhibit C'); unit contract.spec 'missing facts and risk register' |
| E10 | Upload or open sample | RES p5; PITCH p13–14 | PASS: e2e document-intelligence.spec 'Docs: analyze, source highlight, Q&A, notice, upload' (.txt upload recomputes to $900/day; .pdf shows future-feature message) |
| E11 | Optional: payment terms, insurance expirations, draft RFIs | PITCH p8 | pending final audit (payment/insurance findings only covered indirectly by unit contract.spec) |

## F. Executive Assistant (Module 05)
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| F1 | Header "Receptionist workspace"; KPIs 4 new leads / 8 sample calls / 3 follow-ups | RES p6 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (4 / 8 / 3 → 5 / 9 / 4) |
| F2 | Start simulated call/chat; conversation + transcript; AI asks qualifying questions | RES p6; BRIEF p1; PITCH p9–10 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (call options advance the dialog); unit receptionist.spec 'default chip path creates L-105' |
| F3 | Structured lead (Caller / Scope / Location / Next step) reflects the conversation; creates a mock lead | RES p6, p7; BRIEF p3 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (lead fields, 'Lead L-105 created'); unit receptionist.spec 'unparseable free text becomes Unknown and the dialog continues' |
| F4 | Appointment calendar: select mock slot; mock booking updates UI; no real calendar writes | RES p6, p7; PITCH p9 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (slot S1 'Booked (mock)', S4 booking status); unit receptionist.spec 'busy slot is refused' |
| F5 | Call history and transcripts | BRIEF p1; PITCH p9 | pending final audit (transcript disclosure is clicked in EA spec but its content is not asserted) |
| F6 | Follow-up tasks; approve draft follow-up | RES p6; PITCH p9 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (approve follow-up, KPI 4 → 3) |
| F7 | Daily executive summary / briefing | BRIEF p1; PITCH p9 | PASS: e2e executive-assistant.spec 'Assistant: default call, free text, booking, follow-up' (exec-briefing mentions 5 leads); unit receptionist.spec 'briefing reflects state' |
| F8 | Standalone simulated demo; no real calls | BRIEF p2; RES p7 | PASS (no network): off-origin guard in `tests/e2e/helpers.ts`; pending final audit for the 'no telephony' label |

## G. ROI calculator
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| G1 | Inputs staff count, hours saved weekly, hourly labor cost, monthly fee | RES p7 | pending final audit (inputs are filled by label test ids in e2e roi.spec; label text not asserted) |
| G2 | Annual value = staff × hours × 48 × rate; Annual net = annual value − 12 × monthly fee | RES p7 | PASS: unit roi.spec 'defaults' (108,000 / 18,000 / 90,000 / 2,400), 'negative net and clamping'; e2e roi.spec 'ROI defaults, edits, negative net, disclaimer' |
| G3 | Disclaimer: excludes setup costs, not guaranteed cash savings | RES p7 | PASS: e2e roi.spec (roi-disclaimer contains 'setup' and 'not guaranteed') |

## H. Deliverables & quality
| ID | Requirement | Source | Status / evidence |
|---|---|---|---|
| H1 | Deployed shareable showcase URL | BRIEF p3 | pending final audit (workflow is in `.github/workflows/pages.yml`; `npm run build:pages` + `npm run test:pages` pass locally; live URL not verified from this environment) |
| H2 | Source repository; README with setup + demo walkthrough instructions | BRIEF p3 | PASS: `README.md` setup and walkthrough; walkthrough mirrors e2e story.spec; pending final audit for a manual rehearsal |
| H3 | Feature status matrix (live / simulated / future) | BRIEF p3; PITCH p11 | PASS: e2e status.spec 'status matrix rows, statuses, legend' |
| H4 | Tested fallback for each flagship workflow | BRIEF p3 | PASS: unit specs for each rules engine + e2e per module + story.spec |
| H5 | Fictional sample contract and project data; sample documents and reports | BRIEF p2, p3 | PASS: unit data.spec (28 opportunities, agreement, quotes, projects, slots) |
| H6 | Report output preserves input facts | BRIEF p3 | PASS: unit siteReport.spec 'every input sentence is preserved'; e2e project-management.spec 'PM: KPIs, report, unknowns, risks, tasks' (custom note shown under additional notes) |
| H7 | Document decisions, blockers, remaining work | BRIEF p3 | PASS: `docs/DECISIONS.md`, README 'Status & limitations' |
| H8 | Reusable UI components, predictable calculations | BRIEF p3 | PASS: `npm run typecheck` + `npm run lint` clean; pure `src/lib/*` covered by unit specs |
