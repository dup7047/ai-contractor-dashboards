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
