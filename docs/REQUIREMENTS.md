# Requirements checklist

Sources (client documents, kept outside the repo):
- **BRIEF** = Construction AI Project Brief (3 pages)
- **RES** = Construction AI Visual Research guide (7 pages)
- **PITCH** = Website Pitch Ideas (15 pages, numbered 58–72 in the footer; cited here as PITCH p.N = PDF page N)

Status is filled in by the final audit (PASS / FAIL / N/A with evidence).

## A. Platform & shell
| ID | Requirement | Source |
|---|---|---|
| A1 | One launch page / centralized showcase landing ("Construction AI Command Center", "ATLAS CONSTRUCTION / DEMO MODE") with tiles for the 5 modules + ROI calculator, each with name + outcome tagline (Win more contracts / Protect profit margins / Deliver projects on time / Prevent costly mistakes / Reduce administrative work / Measure recovered time) | BRIEF p2; RES p1 mockup; PITCH p13 |
| A2 | Launch tiles show a live metric + "Launch application" (e.g. 8 active projects, 3 risks identified, 4 new customer leads, View AI impact & ROI) | PITCH p1 |
| A3 | Five navigable module routes + ROI calculator route; navigation between applications fully functional; no broken links | BRIEF p2, p3; PITCH p11 |
| A4 | Shared sidebar (dark navy) with Overview, Opportunities, Estimation, Projects, Documents, Assistant (+ ROI); active item highlighted | RES p2–6 mockups; BRIEF p2 |
| A5 | Project selector; all screens share project ID AT-001 (Atlas Construction, 5,000 sq. ft. Midtown/Manhattan office renovation) | BRIEF p2; RES p1; PITCH p14 |
| A6 | Each module page follows the mockup template: title + "ATLAS CONSTRUCTION / SAMPLE DATA" subtitle, 3 KPI cards, "Workspace" panel, "AI findings" panel, full-width teal primary action button | RES p2–6 |
| A7 | Visual system: dark navy nav, white work surfaces, teal actions, muted blue-gray text, amber/red only for real risk states; Lato or Inter; 8px spacing rhythm; compact readable tables; meaningful charts | RES p1; BRIEF p2 |
| A8 | Each module has a distinct functional workspace | BRIEF p2 |
| A9 | Clear demo-mode / sample-data labels; simulated integrations labeled | BRIEF p2 |
| A10 | Responsive enterprise UI (desktop 1440 + mobile 390) | BRIEF p2 |
| A11 | Reset-demo action restores the initial state | BRIEF p3 |
| A12 | Website showcase kept as a separate section; showcase organized as Website Showcase (5 sites) + AI Applications (5 solutions) + Business ROI Calculator | RES p1; PITCH p10 |
| A13 | Demo narrative flow: discover → estimate → review contract → track construction → customer comms (continuous story, cross-links between modules) | RES p1; PITCH p14 |
| A14 | Distinguish live AI inference from rules-based/scripted behavior; deterministic fallback outputs clearly marked | BRIEF p2, p3 |
| A15 | Human review / approval step for bids, contract findings and actions | BRIEF p2; RES p2–6 agent workflows |
| A16 | No production telephony, external messages, live purchases or actual bookings; no exposed secrets | BRIEF p2, p3 |
| A17 | Fictional opportunities never represented as real | PITCH p3 |

## B. Business Development (Module 01)
| ID | Requirement | Source |
|---|---|---|
| B1 | Header "Opportunity pipeline"; KPIs 7 qualified / 28 discovered / $12.4M pipeline (update with filters) | RES p2 |
| B2 | Search/filter (query "commercial renovations in Manhattan, $250k–$5M"; type, location, value range); filter changes visible results | BRIEF p1; RES p2, p7; PITCH p2 |
| B3 | Ranked table / opportunity cards: Midtown office fit-out $575,000 96% fit; Brooklyn residential $420,000 91%; Queens hotel renovation $1.8M 88%; etc. | RES p2; BRIEF p1; PITCH p3 |
| B4 | Opportunity detail: est. value, potential customer info, relevance score + fit rationale, bid deadline | BRIEF p1; PITCH p2 |
| B5 | Pipeline stages (discovery → qualification → proposal → approval) | RES p2 |
| B6 | AI findings: "Recommend Midtown: commercial fit-out experience" + bid/no-bid recommendation | RES p2; PITCH p3 |
| B7 | "Draft outreach" preview references the selected project; no messages sent | RES p2, p7; BRIEF p1 |
| B8 | Approve or reject | RES p2 |

## C. Estimation & Procurement (Module 02)
| ID | Requirement | Source |
|---|---|---|
| C1 | Header "Estimate workspace"; KPIs $500,000 cost / 15% markup / $575,000 bid for 5,000 sq ft default | RES p3 |
| C2 | Scope input: project type (Commercial office renovation), square footage, finish quality Standard/Premium/Luxury, profit markup slider | BRIEF p1; PITCH p3–4 |
| C3 | Editable cost table Materials / Labor / Subcontractors / Other; totals recalc and reconcile (sum of lines = cost; bid = cost × (1+markup)) | BRIEF p1, p3; RES p3, p7 |
| C4 | Reference calc: 3,000 sq ft Standard 15% → $105k/$120k/$60k/$15k, bid $345,000, profit $45,000 | PITCH p4 |
| C5 | Markup and margin distinguished (margin = profit / bid) | RES p7; BRIEF p1 |
| C6 | Rates labeled illustrative | RES p7; PITCH p4 |
| C7 | Supplier quote comparison (sample quotes, e.g. Supplier C $17,100 / 3 days; verify equivalent scope); supplier integrations simulated | RES p3; BRIEF p1; PITCH p4, p11 |
| C8 | Generate proposal → proposal preview/draft, downloadable | RES p3; BRIEF p1; PITCH p4 |
| C9 | Meaningful chart(s) (cost breakdown) | RES p1; PITCH p3 |
| C10 | Optional: sample scope-of-work document extraction | PITCH p4 |

## D. Project Management (Module 03)
| ID | Requirement | Source |
|---|---|---|
| D1 | Header "Project command center"; KPIs 8 active jobs / 3 risks / 12 deadlines | RES p4 |
| D2 | Portfolio KPIs + progress bars (Demolition 100%, Electrical floor 2 complete, Plumbing 80%, Drywall delayed 3 days) | RES p4; BRIEF p1 |
| D3 | Schedule (Gantt/calendar view) | BRIEF p1; RES p4; PITCH p5 |
| D4 | Subcontractor assignments and construction photographs | PITCH p5 |
| D5 | Site notes input (Daily Site Reporting Assistant, sample supervisor update) | BRIEF p1; PITCH p5–6 |
| D6 | Generate daily report: Workforce 12 workers / Electrical Second floor complete / Plumbing 80% complete / Material delivery Drywall delayed 3 days / Schedule risk Interior finishing + Recommended action | PITCH p6; RES p4 |
| D7 | New input produces matching report; unknown fields remain unknown | RES p7; BRIEF p3 |
| D8 | AI alerts; risks require review; inspect risk | RES p4, p7; BRIEF p1 |
| D9 | Task queue; assign draft follow-up | BRIEF p1; RES p4 |
| D10 | Optional: microphone transcription; report PDF export | PITCH p6; BRIEF p2 |

## E. Document & Risk (Module 04)
| ID | Requirement | Source |
|---|---|---|
| E1 | Header "Contract intelligence"; KPIs 180 days / $2,500/day / 5-day notice | RES p5 |
| E2 | Split screen: original document (PDF preview) left, AI analysis right; Construction_Agreement.pdf sample | PITCH p7–8; BRIEF p1 |
| E3 | Findings: Section 8 completion 180 days; Section 8 $2,500/day delay damages (High financial risk); Section 12 written change notice 5 business days (Important deadline); Recommended actions | RES p5; PITCH p7–8 |
| E4 | Every extracted claim links to actual sample clause (click source highlights clause); findings match sample source | RES p5, p7; BRIEF p3 |
| E5 | Risk register | BRIEF p1 |
| E6 | Q&A about the contract | BRIEF p1; RES p5; PITCH p8 |
| E7 | Obligation calendar | BRIEF p1 |
| E8 | Draft reminder / notice (human approval) | RES p5 |
| E9 | Missing facts flagged; no legal advice; human verification notice | RES p7; PITCH p8 |
| E10 | Upload or open sample | RES p5; PITCH p13–14 |
| E11 | Optional: payment terms, insurance expirations, draft RFIs | PITCH p8 |

## F. Executive Assistant (Module 05)
| ID | Requirement | Source |
|---|---|---|
| F1 | Header "Receptionist workspace"; KPIs 4 new leads / 8 sample calls / 3 follow-ups | RES p6 |
| F2 | Start simulated call/chat; conversation + transcript; AI asks qualifying questions | RES p6; BRIEF p1; PITCH p9–10 |
| F3 | Structured lead (Caller / Scope / Location / Next step) reflects the conversation; creates a mock lead | RES p6, p7; BRIEF p3 |
| F4 | Appointment calendar: select mock slot; mock booking updates UI; no real calendar writes | RES p6, p7; PITCH p9 |
| F5 | Call history and transcripts | BRIEF p1; PITCH p9 |
| F6 | Follow-up tasks; approve draft follow-up | RES p6; PITCH p9 |
| F7 | Daily executive summary / briefing | BRIEF p1; PITCH p9 |
| F8 | Standalone simulated demo; no real calls | BRIEF p2; RES p7 |

## G. ROI calculator
| ID | Requirement | Source |
|---|---|---|
| G1 | Inputs staff count, hours saved weekly, hourly labor cost, monthly fee | RES p7 |
| G2 | Annual value = staff × hours × 48 × rate; Annual net = annual value − 12 × monthly fee | RES p7 |
| G3 | Disclaimer: excludes setup costs, not guaranteed cash savings | RES p7 |

## H. Deliverables & quality
| ID | Requirement | Source |
|---|---|---|
| H1 | Deployed shareable showcase URL | BRIEF p3 |
| H2 | Source repository; README with setup + demo walkthrough instructions | BRIEF p3 |
| H3 | Feature status matrix (live / simulated / future) | BRIEF p3; PITCH p11 |
| H4 | Tested fallback for each flagship workflow | BRIEF p3 |
| H5 | Fictional sample contract and project data; sample documents and reports | BRIEF p2, p3 |
| H6 | Report output preserves input facts | BRIEF p3 |
| H7 | Document decisions, blockers, remaining work | BRIEF p3 |
| H8 | Reusable UI components, predictable calculations | BRIEF p3 |
