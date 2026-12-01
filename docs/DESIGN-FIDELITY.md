# Design fidelity review

Every page of the three client documents was rendered at 200 dpi and compared with the app's screenshots (desktop 1440, mobile 390). Source page references: **RES** = visual research guide, **PITCH** = website pitch ideas (PDF page N; footer page in brackets), **BRIEF** = project brief.

## Inventory of mockups and design screenshots
| Source | What it shows | Type | Applies to |
|---|---|---|---|
| RES p1 | "Construction AI Command Center / ATLAS CONSTRUCTION / DEMO MODE": dark navy panel, 6 tiles (name + outcome) | Original mockup | Overview (earlier direction; superseded by PITCH p1 per owner decision) |
| PITCH p1 [58/72] | "Proposed visual layout of the centralized demo platform": light page, white rounded cards with thin light-gray border; per card a small colored line icon (orange hard hat · Project Management, purple shield-check · Document & Risk, green headset · Executive Assistant, blue bar/trend chart · Business Analytics), gray medium-weight title, small dark subtitle, accent-colored KPI line, light-gray "Launch application" link | Original mockup (top two cards cut off by the page break; Business Development and Estimation inferred in the same style) | **Overview / Command Center** |
| RES p2 | Opportunity pipeline: navy sidebar, KPIs "7 qualified / 28 discovered / $12.4M pipeline", Workspace rows "Name \| value \| fit", AI findings, teal "Draft outreach >" | Original mockup | Business Development |
| RES p3 | Estimate workspace: KPIs "$500,000 cost / 15% markup / $575,000 bid", Workspace rows Materials/Labor/Subcontractors/Other, AI findings "Supplier C…", "Generate proposal >" | Original mockup | Estimation |
| RES p4 | Project command center: "8 active jobs / 3 risks / 12 deadlines", rows Demolition/Electrical/Plumbing/Drywall, "Generate daily report >" | Original mockup | Project Management |
| RES p5 | Contract intelligence: "180 days / $2,500/day / 5-day notice", Section rows, "Analyze agreement >" | Original mockup | Document & Risk |
| RES p6 | Receptionist workspace: "4 new leads / 8 sample calls / 3 follow-ups", Caller/Scope/Location/Next step rows, "Start simulated call >" | Original mockup | Executive Assistant |
| PITCH p2 [59] | Vendor CRM pipeline screenshot (dark theme, stage columns, deal intelligence) | Vendor inspiration only | BD: pipeline stages, deal-intelligence panel idea |
| PITCH p3–4 [60–61] | Vendor estimate summary (charts) + "AI Construction Estimator" card: project type, sq ft, Standard/Premium/Luxury, markup slider, 4 cost tiles, big "Recommended bid price", "Projected profit", illustrative-rates note | Mockup (estimator card) + vendor inspiration | Estimation |
| PITCH p5–6 [62–63] | Vendor Gantt screenshot + "Daily Site Reporting Assistant" (mic icon, note box, "Generate construction report", Category/Status table, Recommended action box) | Mockup + vendor inspiration | Project Management |
| PITCH p7–8 [64–65] | Vendor contract review + "Construction_Agreement.pdf / Simulated document analysis": document left, "AI Analysis" right with red "High financial risk", amber "Important deadline", "Recommended actions" | Mockup + vendor inspiration | Document & Risk |
| PITCH p9 [66] | Vendor receptionist: live call card, waveform, transcript, "Book Appointment" day/time slot grid, auto-populated contact card | Vendor inspiration | Executive Assistant |
| PITCH p10 [67] | Showcase organisation: Website Showcase (5) + AI Applications (5) + Business ROI Calculator | Structure diagram | Overview sections |
| PITCH p11–15, BRIEF p1–3, RES p7 | Text, tables, checklists (no UI) | — | Requirements only |

## Findings (before restyle)
| Screen | Gap vs mockup | Severity |
|---|---|---|
| Overview | Dark navy hero panel with text-only tiles; PITCH p1 shows light page, white bordered cards, colored line icons, gray titles, accent KPI line, light-gray "Launch application" | **High (owner-flagged)** |
| All modules | KPI cards show big value with label on a second line; mockups show one teal line "value label" (e.g. "$500,000 cost") in compact cards | Medium |
| All modules | "Workspace" heading is teal; mockup uses dark navy for Workspace and teal for "AI findings" | Low |
| All modules | Workspace panel lacks the mockup's summary rows "Label \| value" with hairline dividers above the richer controls (Estimation: Materials/Labor/Subcontractors/Other; PM: Demolition/Electrical/Plumbing/Drywall) | Medium |
| All modules | Primary button chevron sits far right; mockup shows "Label  >" | Low |
| All modules | Sidebar is full-height flush; mockup sidebar is a rounded navy panel with a rounded lighter-blue active pill (matches) | Low |
| Mobile | KPI cards stack as three tall cards; compact single-line cards would follow the mockup better | Low |
| Estimation | Estimator card per PITCH p4: four cost tiles + prominent "Recommended bid price" + "Projected profit" line — check present and prominent | Medium |
| Project Management | PITCH p5–6: mic icon on "Daily Site Reporting Assistant", report as Category/Status table, "Recommended action" box | Check |
| Document & Risk | PITCH p7–8: split view with "AI Analysis" findings labeled red "High financial risk", amber "Important deadline", "Recommended actions" | Check |
| Executive Assistant | PITCH p9: slot grid by day/time and auto-populated contact card (inspiration) | Check |

## After restyle
Filled in after the restyle with screenshot paths (screenshots/before/ vs screenshots/after/).

Screenshots live under `screenshots/` (gitignored). "Before" = pre-restyle captures in `screenshots/before/`. "After" = post-restyle and post-gap-fix captures from this pass. Desktop is 1440×900 (full-page height varies); mobile is 390×844 at deviceScaleFactor 2. Side-by-side mockup | before | after strips are in `screenshots/compare/`.

| Screen | After (this pass) | Screenshot paths | Remaining gap |
|---|---|---|---|
| Command Center / Overview | Light page, white rounded cards with thin `#e5e7eb` border, tinted 32px icon squares, accent KPI line, "Launch application". Shared polish added a header KPI strip and sidebar icons with a teal active bar. | `screenshots/overview/home-desktop.png`, `home-mobile.png`; `screenshots/compare/command-center.png`, `showcase.png` | DF1 PARTIAL: titles are bold ink rather than medium gray; icons sit in tinted tiles; cards are taller than the compact PITCH p1 mockup. Outcome taglines from `modules.ts` are still not rendered (A1). |
| Business Development | Dark navy CRM (top tabs, icon rail, kanban, intelligence, forecast) matching vendor inspiration PITCH p2 more than RES p2. Functionally complete. | `screenshots/business-development/ai-solutions-business-development-desktop.png`, `…-mobile.png`; `screenshots/compare/business-development.png` | **DF2 FAIL (not in this pass):** no RES-style Workspace / 3 one-line teal KPIs / teal "Draft outreach >" under the panels. Primary is blue-600 at the bottom of a long page. Mobile tab strip can clip. |
| Estimation vs p3/p4 | Local header with icon+label+value KPI cards (Total cost $500,000, Markup 15%, Bid price $575,000). AI findings is structured cards: line-item risks, a margin callout, and recommendations (still includes "Supplier C: $17,100 / 3 days; verify equivalent scope."). PITCH p4 estimator card (project type, sq ft, finish, markup, 4 cost tiles, recommended bid and projected profit) is present. | `screenshots/estimation/1440.png`, `390.png` (aliases of `ai-solutions-estimation-desktop.png` / `…-mobile.png`); `screenshots/compare/estimation.png` | DF3 still PARTIAL: Workspace still opens on the chart strip rather than the four hairline summary rows (Materials \| $175,000 / Labor \| $200,000 / Subcontractors \| $100,000 / Other \| $25,000). "Generate proposal >" remains far down the page. |
| Project Management | Daily report Category/Status table, recommended action, Workspace rows for Demolition / Electrical / Plumbing / Drywall. | `screenshots/project-management/ai-solutions-project-management-desktop.png`, `…-mobile.png`; `screenshots/compare/project-management.png` | DF4 PARTIAL: KPI cards are 3-line stacks, not one-line teal; button label is "Generate construction report >" (PITCH p6) rather than RES p4 "Generate daily report >"; schedule sits above Workspace. |
| Document & Risk vs p7 | Layout is documents \| viewer \| insights. Insights is populated on first load: risk score ring 62 High, clause distribution bar, "Who does this favor?" slider, numbered Top issues, Missing clauses (`insights-missing`). The viewer shows inline color-highlighted clauses with small risk labels before Analyze. Sparse top Workspace list and AI findings card are merged into the three columns (Key terms under Documents; findings callout at the top of Insights). KPI tiles are icon+label+value cards (180 days, $2,500/day, 5-day notice). Analyze still unlocks the risk register, obligation calendar, notice draft, and lower missing-facts list. | `screenshots/document-intelligence/1440.png`, `390.png`; `screenshots/compare/document-intelligence.png` | Closest module to p7. Lower "AI Analysis" block still waits for Analyze (intentional, so register/calendar stay empty until then). |
| Executive Assistant vs p9 | Purple p9 chrome kept by design. On first load the live transcript area shows a labeled sample past call (C-001, simulated), and switches to the live transcript once a simulated call starts. Slot grid and auto-populated contact card remain. | `screenshots/executive-assistant/1440.png`, `390.png`; `screenshots/compare/executive-assistant.png` | DF6 still PARTIAL: purple frame vs the navy/teal system; AI findings sits below the primary button rather than beside the workspace. |
| Showcase vs p10 | "BMTech Client Showcase", Website Showcase (5) + AI Applications (5) + Business ROI Calculator. | `screenshots/compare/showcase.png` | DF7 PASS. |

Visual baselines in `tests/visual/routes.spec.ts-snapshots/` were updated for estimation, document-intelligence, and executive-assistant (first-load and post-action states) after this pass.

### Open design-fidelity items (not fixed in this pass)
- **FAIL:** DF2 Business Development vs RES p2 (dark CRM vs module template).
- **PARTIAL:** A1 taglines; A6/A7/B1 driven largely by BD (and PM KPI stacks / Assistant purple); DF1 Command Center typography; DF3 Estimation workspace summary rows; DF4 PM KPI style, button label, and section order; DF6 Assistant palette and findings placement; E11 optional Draft RFIs.

## Fidelity pass (2026-11-30, post gap-fix)

Owner decisions that change how DF items are judged:
- **DF2** is judged against **PITCH p2** (dark navy Atlas CRM), not RES p2. Required: pipeline KPI strip with “7 qualified / 28 discovered / $12.4M pipeline”, stage columns with deal cards, Deal Intelligence, 87/100-style fit gauge, revenue forecast, fictional brand.
- **DF6** keeps the **p9 purple** palette on purpose. Findings sit beside the workspace; “Start simulated call” sits under both.
- **DF8 (first-load panels):** no panel may open empty or say “run X first”. Sample analysis, daily report, proposal preview, and a past-call transcript are visible on load; primary actions re-run.

Updates in this pass:
| ID | Change | After screenshots |
|---|---|---|
| DF1 / A1 | Command Center tiles: medium gray titles, smaller dark subtitles, AA-safe light “Launch application”, bare line icons, tighter padding. Outcome taglines from `modules.ts` render on each tile (`launch-tagline-*`) alongside the PITCH p1 subtitles. | `screenshots/overview/home-desktop.png`, `home-mobile.png`; `screenshots/compare/command-center.png` |
| DF2 / B1 | Dark CRM KPI strip uses the exact phrases “7 qualified”, “28 discovered”, “$12.4M pipeline”; teal “Draft outreach” in the CRM header; wrapping mobile tabs. | `screenshots/business-development/ai-solutions-business-development-desktop.png`, `…-mobile.png`; `screenshots/compare/business-development.png` |
| DF3 | Workspace opens with Materials / Labor / Subcontractors / Other summary rows; “Generate proposal” sits under Workspace + findings; proposal preview is visible on load. | `screenshots/estimation/1440.png`, `390.png`; `screenshots/compare/estimation.png` |
| DF4 | One-line teal KPIs (“8 active jobs”, “3 risks”, “12 deadlines”); button “Generate daily report”; Workspace + findings + report under the KPIs, schedule after; report pre-populated on load. | `screenshots/project-management/ai-solutions-project-management-desktop.png`, `…-mobile.png`; `screenshots/compare/project-management.png` |
| DF6 | AI findings column beside the purple workspace. | `screenshots/executive-assistant/1440.png`, `390.png`; `screenshots/compare/executive-assistant.png` |
| E11 | Simulated Draft RFI (missing Exhibit C), draft → approve / discard, never sent. Listed as Simulated on /status. | Docs screenshots |
| DF8 | Docs AI Analysis, risk register, and obligation calendar filled on first load; Estimation proposal and PM daily report filled; Assistant sample transcript + findings filled. e2e: `tests/e2e/empty-states.spec.ts`. | Same module screenshots |
