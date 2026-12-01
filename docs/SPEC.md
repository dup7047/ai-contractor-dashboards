# Construction AI Command Center: product and technical spec

A demo for **Atlas Construction**, a fictional general contractor. It contains five AI application modules and a Business ROI calculator in one Next.js app, and it can be exported as a static site for GitHub Pages.

Every company, person, project, document and number here is **fictional sample data**. The "AI" is **deterministic rules-based or scripted logic**. Each AI output is labeled **"Simulated AI · deterministic demo output"**. The app makes no network calls at runtime, uses no paid APIs, and needs no credentials.

---

## 1. Product overview

### 1.1 Story
Every screen uses the same project: **AT-001, Midtown office renovation**, 5,000 sq. ft. on floors 2–3 of an office building in Midtown Manhattan. The client is *Harborview Office Partners (fictional)*. The walkthrough follows one business story:

1. **Discover** the Midtown opportunity (Business Development).
2. **Estimate** a $575,000 bid (Estimation & Procurement).
3. **Review** the resulting contract obligations (Document & Risk).
4. **Track** construction and daily reports (Project Management).
5. **Handle** customer communications (Executive Assistant).

Each module ends with a **"Next step →"** link to the next module. The Overview shows a 5-step **Demo story** stepper that ticks off steps as the user completes them.

### 1.2 Fixed demo date
All dates are computed against the constant `DEMO_TODAY = 2026-12-01` in `src/lib/demoDate.ts`. Displayed content never calls `new Date()`. This keeps output and screenshots deterministic.

### 1.3 Labels and honesty
- A **demo-mode banner** appears on every page: "Demo mode · Fictional sample data for Atlas Construction · No messages, calls, bookings or purchases are made."
- Every generated output carries a `SimulatedBadge` with the text "Simulated AI · deterministic demo output".
- Integrations (supplier quotes, email, calendar, telephony) are labeled **"Simulated integration"**.
- Rates are labeled **"Illustrative rates, not a quote"**.
- Opportunities are labeled **"Fictional sample opportunity, not a real bid"**.
- **Human approval** is required before any outreach, proposal, contract action (notice reminder), task assignment or follow-up is marked "Approved". Approval only changes UI state, and the status text always says "(demo, not sent)".
- `/status` lists each feature as **Live**, **Simulated** or **Future** (see §9).

---

## 2. Routes

| Route | Page | Sidebar item |
|---|---|---|
| `/` | Showcase / Command Center | Overview |
| `/ai-solutions/business-development` | Opportunity pipeline | Opportunities |
| `/ai-solutions/estimation` | Estimate workspace | Estimation |
| `/ai-solutions/project-management` | Project command center | Projects |
| `/ai-solutions/document-intelligence` | Contract intelligence | Documents |
| `/ai-solutions/executive-assistant` | Receptionist workspace | Assistant |
| `/roi-calculator` | Business ROI calculator | ROI calculator |
| `/status` | Feature status matrix | Status |
| (any other) | `not-found.tsx` with a link back to Overview | none |

Every route is static, with no dynamic segments and no query-string state, so `output: 'export'` works unchanged. Internal links use `next/link`. Public asset URLs go through `asset()`.

### 2.1 `/` Showcase
1. **Hero card** (dark navy): "Construction AI Command Center", with the overline "ATLAS CONSTRUCTION / DEMO MODE". It holds a 2×3 grid of **launch tiles** (1 column at 390px). Each tile shows a name, an outcome tagline, a **live metric** read from demo state, and a "Launch application →" link.

| Tile | Tagline | Live metric (initial) | Route |
|---|---|---|---|
| Business Development | Win more contracts | 7 qualified opportunities | `/ai-solutions/business-development` |
| Estimation & Procurement | Protect profit margins | $575,000 draft bid | `/ai-solutions/estimation` |
| Project Management | Deliver projects on time | 8 active projects | `/ai-solutions/project-management` |
| Document & Risk | Prevent costly mistakes | 3 risks identified | `/ai-solutions/document-intelligence` |
| Executive Assistant | Reduce administrative work | 4 new customer leads | `/ai-solutions/executive-assistant` |
| ROI calculator | Measure recovered time | View AI impact & ROI | `/roi-calculator` |

2. **Demo story** stepper with 5 steps. Each step shows its state (Not started / Done) and a link:
   - Discover: Midtown opportunity approved.
   - Estimate: proposal generated.
   - Review contract: agreement analyzed.
   - Track construction: daily report generated.
   - Customer comms: lead created from a simulated call.
3. **Showcase organization**, in two columns on desktop and stacked on mobile:
   - **Website Showcase** ("Digital presence"): WEBSITE 01–05. These are external links to the existing live website demos. They open in a new tab with `rel="noopener noreferrer"`, and the accessible name includes "(opens in new tab)".

     | # | Concept | URL |
     |---|---|---|
     | 01 | Personal Portfolio | `https://dup7047.github.io/bmtech-contractor-demos/portfolio/` |
     | 02 | Commercial Contractor | `https://dup7047.github.io/bmtech-contractor-demos/commercial/` |
     | 03 | Luxury Residential | `https://dup7047.github.io/bmtech-contractor-demos/luxury/` |
     | 04 | AI-Powered Contractor | `https://dup7047.github.io/bmtech-contractor-demos/ai/` |
     | 05 | Construction Client Portal | `https://dup7047.github.io/bmtech-contractor-demos/portal/` |

     The base URL is defined once, in `src/data/websites.ts`. It is the only external URL in the codebase.
   - **AI Applications** ("Business automation"): AI SOLUTION 01–05. Each card has a name, a one-line problem statement and an internal link.
   - **Business ROI Calculator** band, full width: "Demonstrate the financial value of AI adoption", with a link to `/roi-calculator`.

### 2.2 `/status`
A semantic table with columns Feature, Module, Status, How it works. A legend explains the statuses: **Live** means it works fully in the browser. **Simulated** means deterministic rules or a script stand in for AI or an integration. **Future** means it is not built in this demo. The content is in §9.

---

## 3. App shell

### 3.1 Layout
- **Desktop (≥1024px):** a fixed **dark navy sidebar** (224px) next to a main area on a light blue-gray surface. The main area has a **top bar** (project selector on the left, "Reset demo" on the right), the demo banner, and then the page content (max width 1280px, padding 24–32px).
- **Mobile (<1024px):** a navy top bar with the "Construction AI" brand and a **"Menu" button** (`aria-expanded`, `aria-controls`). The button opens a **nav drawer** that overlays from the left. The drawer closes on Esc, on backdrop click and on route change, and focus returns to the toggle. The project selector and Reset sit in a row under the top bar. At 390px there is no horizontal page overflow.

### 3.2 Sidebar
The brand text is **"Construction AI"**. Items, in order: Overview, Opportunities, Estimation, Projects, Documents, Assistant, ROI calculator, Status. The active item uses a lighter navy pill and `aria-current="page"`. Below the nav, a small footer reads "Simulated AI · fictional data".

### 3.3 Project selector
A native `<select>` labeled "Active project", with these options:

| ID | Name | Scope seed (estimator) |
|---|---|---|
| **AT-001** (default) | Midtown office renovation | 5,000 sq. ft., Standard, 15% |
| AT-002 | Brooklyn brownstone renovation | 4,200 sq. ft., Premium, 18% |
| AT-003 | Long Island City showroom refresh | 3,000 sq. ft., Standard, 15% (matches the reference calculation) |

- The active project is persisted. The top bar always shows the chip "Project AT-00X · name".
- Estimation and Project Management read and write per-project state.
- Business Development, Document & Risk and Executive Assistant hold company-wide state and highlight records tied to the active project. Document & Risk always shows the AT-001 sample agreement. When another project is active, an info note says: "Only sample agreement on file is for AT-001."

### 3.4 Reset demo
"Reset demo" removes every `localStorage` key with the `acd:` prefix, restores all seeds (active project back to AT-001), stays on the current route, and announces "Demo reset to initial state" in a polite live region. It is a single click with no confirm dialog, so the walkthrough stays fast.

---

## 4. Visual system

Tokens are CSS variables in `src/app/globals.css` (`@theme`) and are used through Tailwind v4.

| Token | Value | Use |
|---|---|---|
| `--color-navy-900` | `#13233a` | sidebar, hero |
| `--color-navy-700` | `#24405e` | active nav pill, hero tiles |
| `--color-surface` | `#e9eef3` | app background |
| `--color-card` | `#ffffff` | panels, KPI cards |
| `--color-ink` | `#16263d` | headings |
| `--color-muted` | `#4a5b70` | secondary text (AA on white and surface) |
| `--color-border` | `#d5dde6` | dividers |
| `--color-teal-700` | `#0f766e` | primary buttons, KPI values, links (white text 5.4:1) |
| `--color-teal-800` | `#115e59` | button hover |
| `--color-amber-700` | `#b45309` | **real** warnings only (delay, important deadline) |
| `--color-red-700` | `#b91c1c` | **real** high risk only (delay damages, negative ROI net) |

- **Font:** Inter via `@fontsource/inter` (weights 400/500/600/700), loaded locally. No Google Fonts and no network fonts.
- **Spacing:** 8px rhythm (Tailwind 2/4/6/8). Cards use a 12px radius, 1px border and a soft shadow.
- **Tables:** compact (8px/12px cell padding), `<th scope>`, `<caption>` (can be visually hidden), tabular numbers.
- **Charts:** hand-built SVG or CSS. There is no chart library. Every chart has direct labels, a text or table equivalent, and does not use color as the only signal.
- **Focus:** a visible 2px teal outline with offset on every interactive element.
- **Motion:** minimal. `prefers-reduced-motion` disables transitions and the simulated "Analyzing…" delay.

---

## 5. Module page template (`ModuleTemplate`)

Every module page renders, in order:
1. `h1` title (for example "Opportunity pipeline").
2. Overline subtitle **"ATLAS CONSTRUCTION / SAMPLE DATA"**.
3. A row of **3 KPI cards**: a large teal value and a muted label. They are 3 columns on desktop and 1 column at 390px.
4. **Workspace** panel (about 2/3 width) and **AI findings** panel (about 1/3 width; stacked on mobile). The AI findings panel carries the `SimulatedBadge` and is an `aria-live="polite"` region.
5. A **full-width teal primary action** button with a trailing "›".
6. **Detail sections**, richer interactive cards specific to each module (§7).
7. A footer row with a "Next step →" link and the module's "Agent workflow" chain (for example "Discovery → qualification → proposal draft → approval").

Shared UI components live in `src/components/ui/`:
- `KpiCard`, `Panel`, `PrimaryAction`, `SimulatedBadge`, `StatusPill`, `ProgressBar`, `Stepper`
- `ApprovalBar` (Approve / Discard, plus a status line)
- `Field` (label, input, hint, error), `SegmentedControl`, `RangeField`
- `ScrollRegion` (focusable, labeled overflow container for wide tables and the Gantt), `Disclosure`, `EmptyState`, `NextStepLink`, `LiveRegion`

---

## 6. State

### 6.1 Shape
- `DemoStateProvider` (React context plus `useReducer`) lives in `src/state/`.
- Reducers are pure (`src/state/reducer.ts`) and unit-tested.
- Seeds live in `src/state/seeds.ts` and are built from `src/data/*`.

```ts
type ProjectId = 'AT-001' | 'AT-002' | 'AT-003';
interface DemoState {
  activeProjectId: ProjectId;
  global: {
    bd: { filters: OppFilters; query: string; selectedOppId: string;
          decisions: Record<string, 'approved' | 'rejected'>;
          outreach: { oppId: string; status: 'draft' | 'approved' | 'discarded' } | null };
    docs: { source: 'sample' | 'upload'; uploadName?: string; uploadText?: string;
            analyzed: boolean; activeClauseId: string | null;
            qa: { question: string; answer: QaAnswer }[];
            notice: { status: 'none' | 'draft' | 'approved' | 'discarded' } };
    assistant: { call: CallSession | null; leads: Lead[]; calls: CallRecord[];
                 bookings: string[];   // slot ids
                 followUps: FollowUp[] };
  };
  projects: Record<ProjectId, {
    estimate: { sqft: number; finish: Finish; markupPct: number;
                overrides: Partial<Record<CostLine, number>>; selectedQuoteId: string | null;
                proposal: 'none' | 'draft' | 'approved' };
    pm: { siteNote: string; report: SiteReport | null; reviewedRiskIds: string[];
          inspectedRiskId: string | null; tasks: Task[] };
  }>;
}
```

### 6.2 Persistence
- Storage keys: `acd:v1:active-project`, `acd:v1:global`, and one `acd:v1:project:<ProjectId>` per project.
- Writes go through `src/state/storage.ts` and are debounced, with `try/catch` so private mode still works.
- **Hydration:** server/export HTML always renders the seeds. Stored state loads in a `useEffect` after mount (`hydrated` flag), so there is no hydration mismatch.
- A stored payload with an unknown version is discarded and replaced with the seeds.

### 6.3 Story flags (derived, never stored)
| Flag | Condition |
|---|---|
| `discovered` | `decisions['OPP-001'] === 'approved'` |
| `estimated` | AT-001 `proposal !== 'none'` |
| `contractReviewed` | `docs.analyzed` |
| `tracked` | AT-001 `pm.report !== null` |
| `commsHandled` | at least one lead with `source === 'simulated-call'` |

---

## 7. Modules

### 7.1 Business Development: `/ai-solutions/business-development`
**Header:** "Opportunity pipeline".

**KPIs** (computed by `summarizeOpportunities(results, decisions)` over the **current filtered results**):

| KPI | Definition | Initial value |
|---|---|---|
| **qualified** | count with fit ≥ 85 that are not rejected | 7 |
| **discovered** | count of results | 28 |
| **pipeline** | sum of result values, compact format | $12.4M |

**Search and filters:**
- A labeled text input, "Describe the opportunities you want". "Search" runs `parseOpportunityQuery(text)`, a rules parser that extracts:
  - sector group: "commercial" means Commercial office, Retail, Hospitality and Healthcare; "residential" means Residential
  - location (borough or region names)
  - value range ("$250k–$5M", "between $250,000 and $5 million")
  - leftover keywords
- The parsed values fill the visible structured filters: Type, Location, Min value, Max value.
- A **"Try sample search"** chip runs "Find commercial renovations in Manhattan, $250k–$5M". That gives 8 discovered, 4 qualified, $4.5M pipeline.
- "Clear filters" restores all 28.
- Results count text updates (`aria-live`).

**Ranked table:**
- Columns: Rank, Opportunity, Type, Location, Value, Fit, Bid deadline, Stage, Recommendation.
- Rows are sorted by fit (descending), then deadline (ascending), by `rankOpportunities`.
- Rows are selectable buttons.
- At 390px the table becomes a list of opportunity cards.

**Pipeline stages:** a stage strip with counts for Discovery, Qualification, Proposal and Approval. The selected opportunity's stage is highlighted.

**Opportunity detail** (selected; defaults to OPP-001):
- Estimated value, bid deadline and days remaining.
- Customer: organization, contact, role, `@example.com` email, 555-01xx phone.
- Relevance score with a **fit breakdown** (Sector experience /40, Location /25, Size fit /20, Timeline /15; the factors sum to the score) and rationale bullets.
- **Bid/no-bid recommendation** from `recommendBid(opp, DEMO_TODAY)`:
  - **Bid** if fit ≥ 85 and ≥ 10 days remain.
  - **Review** if fit ≥ 70, or if fit ≥ 85 with < 10 days remaining.
  - **No-bid** otherwise.
  - Each recommendation includes its reasons.

**AI findings:** "Recommend Midtown: commercial fit-out experience." The panel adds the selected opportunity's recommendation line.

**Primary action:** **Draft outreach ›** runs `draftOutreach(opp)`. It produces an email preview with the opportunity title, client contact, value, deadline and Atlas's relevant experience, labeled "Draft only, not sent". It also shows an `ApprovalBar` with "Approve draft (not sent)" and "Discard".

**Decision:** "Approve bid pursuit" or "Reject" on the detail. Approving moves the stage to Approval and shows "Approved for pursuit (demo)". Rejecting shows "Rejected (no-bid)" and removes the opportunity from the qualified count.

**Next step:** "Estimate this bid →" goes to `/ai-solutions/estimation`.

### 7.2 Estimation & Procurement: `/ai-solutions/estimation`
**Header:** "Estimate workspace".

**KPIs** for AT-001 by default: **$500,000 cost / 15% markup / $575,000 bid**.

**Scope input:**
- Project type select (Commercial office renovation default; also Retail fit-out, Residential renovation). The type changes only proposal wording; rates are per finish.
- Square footage: number field, 500–50,000, step 100.
- Finish quality: `SegmentedControl` with Standard, Premium, Luxury.
- Profit markup: range slider 0–40% plus a mirrored number field.

**Rates** (`src/data/rates.ts`, labeled "Illustrative rates, not a quote"). Standard base rates per sq. ft. are multiplied by per-line finish multipliers:

| Line | Standard $/sf | Premium × | Luxury × |
|---|---|---|---|
| Materials | 35 | 1.40 (49) | 2.00 (70) |
| Labor | 40 | 1.15 (46) | 1.40 (56) |
| Subcontractors | 20 | 1.25 (25) | 1.60 (32) |
| Other | 5 | 1.20 (6) | 1.40 (7) |

**Calculation** (`src/lib/estimator.ts`):
- `line = round(sqft × rate)`, unless the line is manually overridden.
- `cost = Σ lines`
- `bid = round(cost × (100 + markupPct) / 100)`
- `profit = bid − cost`
- `margin = profit / bid`

Reference values:
- 3,000 sf, Standard, 15%: **105,000 / 120,000 / 60,000 / 15,000**, cost **300,000**, bid **345,000**, profit **45,000**.
- 5,000 sf, Standard, 15%: **175,000 / 200,000 / 100,000 / 25,000**, cost **500,000**, bid **575,000**, profit **75,000**, margin **13.0%**.

**Editable cost table:**
- Columns: Line, Rate, Amount (editable number input), Share.
- An edited line shows an "Edited" pill and a "Reset line" button.
- Totals always reconcile: the table footer shows Total cost = Σ lines.
- Changing square footage or finish recalculates all lines and clears overrides, with a note: "Scope changed: lines recalculated".

**Markup vs margin:** a callout says "15% markup on cost = 13.0% margin on bid price", with both definitions.

**Chart:** a cost-breakdown horizontal stacked bar with direct labels, plus a bid bar (cost + profit), both in SVG. The table is the text equivalent.

**Supplier quote comparison** for the "Drywall package (Level 4 finish, AT-001)", labeled "Simulated integration · sample quotes":

| Quote | Supplier (fictional) | Price | Lead time | Scope notes |
|---|---|---|---|---|
| A | Harbor Gypsum Supply | $18,450 | 5 days | delivery + stocking included |
| B | Eastside Building Materials | $16,200 | 9 days | **excludes delivery and stocking** |
| C | Metro Wallboard Co. | $17,100 | 3 days | delivery + stocking included |

`compareQuotes()` normalizes for missing scope items (B gets +$1,450 for delivery and stocking, giving $17,650 normalized). It ranks by normalized price, then lead time, and flags scope mismatches. **AI findings:** "Supplier C: $17,100 / 3 days; verify equivalent scope." Each quote has a "Select quote" control, and the choice is stored.

**Primary action:** **Generate proposal ›** runs `buildProposal(project, estimate, quote)`. It renders a proposal preview with these parts:
- Cover: Atlas Construction for Harborview Office Partners, AT-001.
- Scope summary.
- Cost summary by line.
- Bid price, then exclusions and assumptions, then "Illustrative rates".
- The status line "DRAFT: requires approval".

It offers **Download draft (.txt)** (client-side Blob, filename `atlas-AT-001-proposal-draft.txt`) and an `ApprovalBar` with "Approve for submission (demo, not sent)".

**Optional, sample scope extraction:** "Load sample scope of work" shows a short fictional SOW. "Extract scope" runs `extractScope(text)`, which finds square footage, project type and finish. It shows the extracted fields, then "Apply to estimate".

**Next step:** "Review the contract →".

### 7.3 Project Management: `/ai-solutions/project-management`
**Header:** "Project command center".

**KPIs** (portfolio-wide): **8 active jobs / 3 risks / 12 deadlines** (deadlines falling within 14 days of `DEMO_TODAY`). The risks card subtext reads "N awaiting review".

**Workspace progress** (AT-001) uses `ProgressBar` with text labels:

| Item | Progress | Label |
|---|---|---|
| Demolition | 100% | Complete |
| Electrical | 50% | Floor 2 complete |
| Plumbing | 80% | 80% |
| Drywall | 0% | Delayed 3 days (amber) |

Below these: HVAC ductwork 60%, Interior finishing (blocked by drywall), Flooring, Punch list.

**AI findings:** "Confirm revised drywall delivery; review finishing dependency."

**Detail sections:**
1. **Portfolio table:** 8 active jobs (AT-001 to AT-008), with columns Name, Phase, % complete, Next deadline and Risk.
2. **Schedule (Gantt)** for the active project:
   - A CSS grid of week columns from Dec 2026 to Feb 2027, with a today marker.
   - The drywall bar is shifted +3 days and amber, and an "Interior finishing depends on Drywall" link is highlighted.
   - The chart sits in a labeled, focusable `ScrollRegion`.
   - A "List view" toggle shows the same tasks as a table.
3. **Subcontractor assignments** table: trade, company (fictional), crew size, assigned tasks, status.
4. **Site photos:** 4 generated SVG illustrations (`SitePhoto` component) with captions and dates, labeled "Illustration: placeholder for site photo".
5. **Daily Site Reporting Assistant:**
   - A labeled textarea prefilled with: "Electrical team completed the second floor today. Plumbing is 80 percent complete. We have 12 workers on site. Drywall delivery has been delayed by three days."
   - Sample chips: "Supervisor update (default)" and "Quiet day" (the latter: "We had 9 workers on site. Plumbing is 95 percent complete. Flooring delivery arrived this morning.").
   - **Primary action: Generate daily report ›** runs `parseSiteNote(text)`.
6. **Report output** (`aria-live`): a Category | Status table.
   - For the default note: Workforce: 12 workers / Electrical: Second floor complete / Plumbing: 80% complete / Material delivery: Drywall delayed 3 days / Schedule risk: Interior finishing / Recommended action: "Contact drywall supplier to confirm revised delivery date and evaluate schedule impact."
   - **Fields not stated in the note display "Unknown"** (muted, with an "Unknown" pill). For the quiet-day note, Electrical is Unknown, Material delivery is "Flooring delivered", and Schedule risk is "None identified in this note".
   - Every input sentence that is not mapped to a field appears **verbatim** under "Additional notes", so input facts are preserved.
   - Actions: **Download report (.txt)** and **Print / Save as PDF** (`window.print()` with a print stylesheet).
7. **AI alerts / risks:**
   - The 3 risks are: drywall delay AT-001 (high), HVAC submittal pending AT-004 (medium), and inspection reschedule AT-006 (medium).
   - Each risk shows "Needs review". "Inspect" opens the detail: evidence, affected tasks, suggested action.
   - "Mark reviewed" requires the user to click it. Nothing is auto-resolved.
8. **Task queue:** existing tasks plus **"Assign draft follow-up"**. This creates a draft task from the report's recommended action, with an assignee select (subcontractors and the PM) and a due date (2 days after `DEMO_TODAY`). The task stays "Draft, awaiting approval" until "Approve" sets it to "Assigned (demo)".

**Next step:** "Handle customer communications →".

### 7.4 Document & Risk: `/ai-solutions/document-intelligence`
**Header:** "Contract intelligence".

**KPIs:** **180 days / $2,500/day / 5-day notice**. They are derived by `extractFindings` from the open sample.

**Workspace rows:**
- Section 8 | Completion within 180 days
- Section 8 | Potential delay damages
- Section 12 | Written change notice

**AI findings:** "Review delay exposure and create draft notice reminder."

**Source panel:**
- "Open sample: Construction_Agreement.pdf (fictional)". The sample is opened by default.
- "Upload .txt agreement". The file is read locally with FileReader and never uploaded, and the same rules run on it. PDF files show "PDF parsing is a future feature; open the sample or upload a .txt."

**Primary action:** **Analyze agreement ›** shows a progress line (Ingest → Extract → Cite, about 500 ms in total, skipped under reduced motion). It then reveals the full analysis below. Before analysis, those sections show an empty state.

**Split screen** (desktop: document left, analysis right; mobile: stacked, document in a scroll region of at most 60vh):
- **Document viewer:** styled as a PDF page. Each clause is an element with `id="clause-8-2"` and a visible "§8.2" label.
- **Analysis:** each finding card shows severity (High financial risk in red, Important deadline in amber, Medium or Info), the value, the **exact quote** and a **"View source §8.2"** button. Clicking the button scrolls the viewer to the clause, highlights it with `<mark>`, sets `aria-current`, and moves focus to the clause.

**Sample agreement** (`src/data/agreement.ts`). This is plain text with `SECTION n — TITLE` headings and numbered clauses `n.m`. Key clauses, worded exactly:

| Clause | Text |
|---|---|
| 1.1 | Parties: Atlas Construction LLC (fictional), "Contractor", and Harborview Office Partners (fictional), "Owner". |
| 2.1 | Interior renovation of approximately 5,000 square feet of office space on floors 2–3 of the Premises in Midtown Manhattan. |
| 3.1 | "The Commencement Date is January 4, 2027." |
| 4.1 | "The Contract Sum is $575,000." |
| 5.1 | "The Contractor shall submit monthly applications for payment by the 25th day of each month." |
| 5.2 | "The Owner shall pay each approved application within thirty (30) days of receipt." |
| 5.3 | "Retainage of ten percent (10%) shall be withheld from each progress payment until Substantial Completion." |
| 8.1 | "The Contractor shall achieve Substantial Completion of the Work within one hundred eighty (180) calendar days after the Commencement Date." |
| 8.2 | "Liquidated damages of $2,500 per day may apply for each calendar day of delay beyond the contractual completion date." |
| 9.1 | "Warranty terms are set out in Exhibit C." (Exhibit C is **not included**.) |
| 10.1 | Commercial general liability of at least $2,000,000 per occurrence. |
| 10.3 | "The certificates of insurance currently on file expire on March 31, 2027." |
| 12.1 | "Written notice of any claimed change in the Work shall be provided within five (5) business days after the Contractor becomes aware of the change." |
| 12.2 | No change shall proceed without a written Change Order signed by both parties. |

Sections 6, 7, 11, 13 and 14 (Owner duties, Contractor duties, Termination, Dispute resolution, Notices) contain plausible filler clauses.

**Findings** (`extractFindings`; each has an `id`, `clauseId` and `quote`; the quote must be a verbatim substring of the clause):

| ID | Finding | Severity | Clause |
|---|---|---|---|
| F-COMPLETION | Completion within 180 calendar days (computed: **July 3, 2027**) | Important deadline | 8.1 (+3.1) |
| F-LD | $2,500/day in potential delay damages | High financial risk | 8.2 |
| F-CHANGE | Written change notice within 5 business days | Important deadline | 12.1 |
| F-PAYMENT | Monthly pay applications by the 25th; paid within 30 days | Info | 5.1, 5.2 |
| F-RETAINAGE | 10% retainage until Substantial Completion | Info | 5.3 |
| F-INSURANCE | Insurance certificates expire Mar 31, 2027 | Medium | 10.3 |

**Recommended actions:** "Review schedule contingency against the 180-day completion date" and "Establish change-order notice reminders (5 business days)".

**Risk register** is a table of F-LD, F-CHANGE and F-INSURANCE, with columns Risk, Severity, Exposure, Clause and Owner action. These are the **3 risks identified**.

**Missing facts flagged** (`findMissingFacts`):
- "Exhibit C (warranty) is referenced in §9.1 but not included."
- "No cap on liquidated damages found."
- "No weather or force-majeure time extension clause found."

**Obligation calendar** (`buildObligations`) is a month-grouped list:
- Commencement: Jan 4, 2027.
- Pay applications: the 25th of each month, Jan–Jun 2027.
- Insurance renewal reminder: Mar 1, 2027. Expiry: Mar 31, 2027.
- Substantial Completion: Jul 3, 2027.
- A rolling "change notice: 5 business days after awareness".

**Q&A** (`answerQuestion(q, clauses)`):
- Keyword intents map to clause IDs. Answers are built only from clause text, with the citation(s) and quote.
- Unknown intents, or intents whose clause is absent, return **"Not found in the agreement."** For warranty, the answer adds "Exhibit C is referenced in §9.1 but not included."
- Suggested chips:
  - "When must the work be completed?"
  - "What are the delay damages?"
  - "How long do we have to give change notice?"
  - "When do we get paid?"
  - "When does insurance expire?"
  - "Is there a warranty period?"
  - "Who pays for parking?"

**Draft notice reminder:** "Draft change-notice reminder" creates a reminder text that cites §12.1 and the five-business-day window. It shows an `ApprovalBar` ("Approve reminder (demo, not sent)").

**Disclaimer**, always visible: "Not legal advice. Findings are generated by deterministic rules from a fictional sample and require human verification against the full agreement."

**Next step:** "Track construction →".

### 7.5 Executive Assistant: `/ai-solutions/executive-assistant`
**Header:** "Receptionist workspace".

**KPIs:** **4 new leads / 8 sample calls / 3 follow-ups**. Follow-ups count those awaiting approval. After one simulated call the values are 5 / 9 / 4.

**Workspace lead card** shows the latest lead (seed L-104 initially):

| Field | Value |
|---|---|
| Caller | Commercial property manager |
| Scope | 5,000 sq. ft. office |
| Location | Manhattan |
| Next step | Consultation requested |

**AI findings:** "Capture contact and timing; confirm mock appointment."

**Primary action:** **Start simulated call ›** opens a chat-style "call" panel labeled "Simulated call · text only · no telephony".

**Script** (`src/lib/receptionist.ts`): a pure state machine `step(session, input) → session`. Each step offers quick-reply chips and also accepts free text through per-step extractors:

| Step | AI asks | Default chip | Extracted field(s) |
|---|---|---|---|
| greet | Who am I speaking with, and what's your role? | "Jordan Lee, commercial property manager" | name, caller role |
| scope | What kind of project are you planning? | "About a 5,000 sq. ft. office renovation" | scope (sq. ft. + type) |
| location | Where is the property? | "Midtown Manhattan" | location |
| timeline | When would you like to start? | "February, ideally" | timeline |
| budget | Do you have a budget range in mind? | "Around $550k to $600k" (alt chip: "Not sure yet") | budget |
| contact | Best phone or email for follow-up? | "212-555-0142" | contact |
| slots | I can offer a site consultation; which time works? | mock slot chips | booking |
| done | Summary + "Lead L-105 created (mock)" | none | none |

- An answer the extractor cannot parse sets the field to **"Unknown"** and the dialog continues. The lead never contains facts the caller did not give.
- The **transcript** shows speaker labels and `mm:ss` offsets. The **structured lead** panel fills live as fields are extracted (`aria-live`).
- **Appointment calendar:** week of Dec 7–11, 2026, with fixed slots, some marked "Busy". Selecting a free slot (from the dialog or the calendar) marks it "Booked (mock)" and sets the lead's Next step to "Consultation booked (mock): Tue, Dec 8 · 10:00 AM". No real calendar writes happen.
- **Call history:** 8 seed calls (plus new ones) in a table, each with a disclosure that shows its transcript.
- **Follow-up tasks:** 3 seed drafts plus one generated per new lead. Each shows a draft message and "Approve draft follow-up (demo, not sent)".
- **Daily executive briefing** (`buildBriefing(state)`, "Tue, Dec 1, 2026"): deterministic bullets drawn from **all modules' state**:
  - qualified opportunities and the top fit
  - AT-001 bid and proposal status
  - project risks, with the drywall delay highlighted
  - contract deadlines (§8.1, §12.1)
  - new leads and bookings
  - follow-ups awaiting approval

**Next step:** "Back to Overview →" (story complete).

---

## 8. ROI calculator: `/roi-calculator`
Inputs (labeled number fields with range sliders; values are clamped to ≥ 0, and empty input is treated as 0):

| Input | Default |
|---|---|
| Staff using AI | 10 |
| Hours saved per person per week | 5 |
| Hourly labor cost ($) | 45 |
| Monthly fee ($) | 1,500 |

Formulas (`src/lib/roi.ts`):
- **Hours recovered per year** = staff × hours × 48 (default **2,400**)
- **Annual productivity value** = staff × hours × 48 × rate (default **$108,000**)
- **Annual fee** = 12 × monthly fee (default **$18,000**)
- **Annual net productivity value** = annual value − 12 × monthly fee (default **$90,000**). A negative value is shown in red with the label "Net negative".

A simple bar comparison (value vs fee) with labels. **Disclaimer:** "Estimate excludes setup costs and is not guaranteed cash savings. Recovered time is productivity value, not reduced payroll."

---

## 9. Feature status matrix (`src/data/featureStatus.ts`)

| Feature | Status |
|---|---|
| Centralized showcase, navigation, project selector, reset | Live |
| Opportunity filters, ranking, KPIs | Live (sample data) |
| Fit scoring, bid/no-bid, outreach draft | Simulated (rules-based) |
| Estimator, markup/margin, editable table, chart | Live (illustrative rates) |
| Supplier quote comparison | Simulated integration (sample quotes) |
| Proposal draft + .txt download | Simulated (template) + Live download |
| Scope-of-work extraction | Simulated (rules-based) |
| Portfolio KPIs, schedule, subcontractors, photos | Sample data (photos are illustrations) |
| Site note → daily report | Simulated (rules-based parser) |
| Report print / save as PDF | Live (browser print) |
| Contract clause extraction, citations, risk register, obligations | Simulated (rules-based on fictional sample) |
| Contract Q&A | Simulated (clause keyword matching) |
| .txt agreement upload (local only) | Live (rules-based) |
| PDF upload parsing | Future |
| Receptionist conversation + lead creation | Simulated (scripted state machine) |
| Appointment booking | Simulated (mock calendar) |
| Email / calendar / telephony integrations | Future (not connected) |
| Live LLM inference | Future (not used in this build) |
| Microphone transcription | Future |
| Real opportunity feeds | Future |
| Autonomous background agents | Future |
| Production authentication | Future |
| ROI calculator | Live |

---

## 10. Pure logic modules (`src/lib/`, all unit-tested)

| File | Exports |
|---|---|
| `asset.ts` | `asset(path)`: prefixes `NEXT_PUBLIC_BASE_PATH` |
| `demoDate.ts` | `DEMO_TODAY`, `addDays`, `addBusinessDays`, `daysBetween`, `formatDate` |
| `format.ts` | `formatCurrency`, `formatCompactCurrency` ($12.4M), `formatPercent` |
| `numberWords.ts` | `parseNumberWord("three") → 3` (zero–twenty, tens, "percent") |
| `opportunities.ts` | `parseOpportunityQuery`, `filterOpportunities`, `rankOpportunities`, `summarizeOpportunities`, `recommendBid`, `draftOutreach`, `stageCounts` |
| `estimator.ts` | `computeLines`, `computeEstimate` (cost, bid, profit, margin), `markupToMargin` |
| `quotes.ts` | `compareQuotes` |
| `proposal.ts` | `buildProposal` (structured + plain text) |
| `scopeExtract.ts` | `extractScope` |
| `siteReport.ts` | `parseSiteNote` → `SiteReport` (fields with `value` or `'Unknown'` and `source` sentence; `additionalNotes`), `reportToText` |
| `contract.ts` | `parseAgreement` → sections/clauses, `extractFindings`, `findMissingFacts`, `buildRiskRegister` |
| `contractQa.ts` | `answerQuestion` |
| `obligations.ts` | `buildObligations` |
| `receptionist.ts` | `startSession`, `step`, `sessionToLead`, `availableSlots` |
| `briefing.ts` | `buildBriefing` |
| `roi.ts` | `computeRoi` |
| `download.ts` | `downloadText(filename, text)` (Blob + object URL; browser only) |

**Site-note rules:**
- workforce: `(\d+|number-word) workers` → "N workers"
- electrical: a sentence with "electrical" plus completed/complete plus an ordinal floor → "<Ordinal> floor complete"; a percent → "N% complete"
- plumbing: the same pattern
- material delivery: `(\w+) delivery … delayed by N days` → "<Material> delayed N days"; arrived or delivered → "<Material> delivered"
- schedule risk: the dependency map (drywall → Interior finishing; flooring → Final finishes; HVAC equipment → Mechanical rough-in; glass/windows → Envelope closeout)
- recommended action: a template keyed by the delayed material

Any field with no match is `'Unknown'`. The exception is schedule risk, which is "None identified in this note" only when a delivery was explicitly on time or delivered.

---

## 11. Sample data (`src/data/`)

| File | Contents |
|---|---|
| `company.ts` | Atlas Construction profile (fictional): sectors, service area, typical size range |
| `projects.ts` | AT-001..AT-003 (selector) + AT-004..AT-008 (portfolio only): name, location, sq. ft., phase, % complete, next deadline, client |
| `opportunities.ts` | **28 records**, total **$12,400,000**, exactly **7 with fit ≥ 85**. Includes OPP-001 Midtown office fit-out $575,000 96%, OPP-002 Brooklyn residential $420,000 91%, OPP-003 Queens hotel renovation $1,800,000 88%. Fields: id, title, type, region, neighborhood, value, fitScore, fitFactors, rationale[], deadline, stage, customer{org, contact, role, email@example.com, phone 555-01xx}, linkedProjectId? |
| `rates.ts` | base rates + finish multipliers (§7.2) |
| `quotes.ts` | 3 drywall quotes (§7.2) |
| `sampleScope.ts` | sample SOW text |
| `schedule.ts` | per-project progress items, Gantt tasks with dependencies, 12 portfolio deadlines within 14 days |
| `risks.ts` | 3 PM risks with evidence |
| `subcontractors.ts` | 6 fictional subcontractors |
| `photos.ts` | 4 photo descriptors (caption, date, scene key for `SitePhoto` SVG) |
| `siteNotes.ts` | default + quiet-day notes, per-project seeds |
| `agreement.ts` | sample agreement text (§7.4) |
| `calls.ts` | 8 call records with transcripts |
| `leads.ts` | 4 seed leads (L-101..L-104; L-104 matches the mockup lead card) |
| `slots.ts` | mock appointment slots, Dec 7–11, 2026 |
| `followUps.ts` | 3 draft follow-ups |
| `websites.ts` | 5 website concepts + base URL |
| `modules.ts` | module metadata: name, tagline, route, nav label, agent workflow, next step |
| `featureStatus.ts` | §9 |

The 28 opportunities, as id, title, type, region, value and fit:

| ID | Title | Type | Region | Value | Fit |
|---|---|---|---|---|---|
| 001 | Midtown office fit-out | Commercial office | Manhattan | 575,000 | 96 |
| 002 | Brooklyn residential renovation | Residential | Brooklyn | 420,000 | 91 |
| 003 | Queens hotel renovation | Hospitality | Queens | 1,800,000 | 88 |
| 004 | Chelsea gallery retail build-out | Retail | Manhattan | 640,000 | 87 |
| 005 | Financial District law office refresh | Commercial office | Manhattan | 1,150,000 | 86 |
| 006 | Upper West Side medical suite | Healthcare | Manhattan | 780,000 | 85 |
| 007 | Long Island City coworking floor | Commercial office | Queens | 935,000 | 85 |
| 008 | Harlem community center classrooms | Education | Manhattan | 480,000 | 82 |
| 009 | SoHo boutique storefront | Retail | Manhattan | 210,000 | 80 |
| 010 | Bronx warehouse office mezzanine | Industrial | Bronx | 365,000 | 78 |
| 011 | Tribeca restaurant renovation | Hospitality | Manhattan | 455,000 | 77 |
| 012 | Jersey City dental clinic | Healthcare | New Jersey | 290,000 | 76 |
| 013 | Staten Island bank branch refresh | Commercial office | Staten Island | 240,000 | 74 |
| 014 | Murray Hill tenant improvement | Commercial office | Manhattan | 330,000 | 73 |
| 015 | Astoria townhouse renovation | Residential | Queens | 385,000 | 71 |
| 016 | Williamsburg cafe fit-out | Hospitality | Brooklyn | 175,000 | 70 |
| 017 | Flatiron startup office | Commercial office | Manhattan | 260,000 | 69 |
| 018 | Yonkers retail pharmacy | Retail | Westchester | 220,000 | 67 |
| 019 | Bushwick loft conversion | Residential | Brooklyn | 785,000 | 66 |
| 020 | Midtown East lobby upgrade | Commercial office | Manhattan | 295,000 | 64 |
| 021 | Flushing grocery remodel | Retail | Queens | 340,000 | 62 |
| 022 | Hoboken fitness studio | Retail | New Jersey | 185,000 | 60 |
| 023 | Bronx charter school restrooms | Education | Bronx | 150,000 | 58 |
| 024 | Upper East Side apartment combination | Residential | Manhattan | 205,000 | 55 |
| 025 | Red Hook warehouse roof | Industrial | Brooklyn | 260,000 | 52 |
| 026 | Newark office relocation | Commercial office | New Jersey | 190,000 | 49 |
| 027 | Garden City medical imaging suite | Healthcare | Long Island | 160,000 | 45 |
| 028 | Brooklyn Heights co-op lobby | Residential | Brooklyn | 120,000 | 41 |

Sample search check (Commercial group, Manhattan, $250k–$5M): 001, 004, 005, 006, 011, 014, 017, 020 are 8 discovered. Of those, 4 are qualified (001, 004, 005, 006). Pipeline is $4,485,000, shown as $4.5M.

OPP-001 bid deadline: 2026-12-18 (17 days left) → **Bid**.

---

## 12. Technical setup

- **Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind v4 (`@tailwindcss/turbopack` loader rule), `@fontsource/inter`, Playwright, Lighthouse CLI, ESLint (`eslint-config-next`). No UI or chart libraries.
- **`next.config.ts`:** when `GITHUB_PAGES=1` it sets `output: 'export'`, `basePath`/`assetPrefix` `/ai-contractor-dashboards`, `trailingSlash: true` and `images.unoptimized`. `env.NEXT_PUBLIC_BASE_PATH` carries the base path. `public/.nojekyll` is included.
- **Rendering:**
  - Pages are server components that export `metadata` (title "<Page> · Construction AI") and render one client component per module.
  - The app does not use `useSearchParams` or dynamic routes.
  - There are no runtime `fetch` calls.
- **Scripts:**

| Command | Does |
|---|---|
| `dev` | start the dev server |
| `build` | production build |
| `start` | serve the production build |
| `build:pages` | static export to `out/` |
| `test:e2e` | e2e tests |
| `test:pages` | e2e tests against the static export via `scripts/serve-pages.mjs` (port 3200) |
| `test:unit` | unit tests (`playwright.unit.config.ts`) |
| `test:visual` | visual tests (`playwright.visual.config.ts`) |
| `typecheck` | type-check |
| `lint` | lint |
| `shots` | `scripts/screenshots.mjs` |
| `sheets` | `scripts/contact-sheet.py` |
| `lh` | `scripts/lighthouse.mjs` |

- **CI:** `.github/workflows/pages.yml` builds with `npm run build:pages` and deploys `out/` to GitHub Pages.

---

## 13. Data-testid contract

Tests use these IDs, and they must stay stable. `{id}` placeholders use the record ID. Clause IDs replace "." with "-" (so `8.2` becomes `8-2`).

**Shell**
- `app-shell`, `sidebar`
- `nav-link-{overview|opportunities|estimation|projects|documents|assistant|roi|status}`
- `mobile-nav-toggle`, `mobile-nav-drawer`
- `project-selector`, `active-project-label`
- `demo-banner`, `reset-demo`, `reset-status`

**Template**
- `module-title`, `module-subtitle`
- `kpi-{key}`
- `panel-workspace`, `panel-findings`
- `primary-action`, `simulated-badge`, `next-step-link`, `agent-workflow`

**Showcase**
- `hero-command-center`
- `launch-tile-{bd|estimation|pm|documents|assistant|roi}`, `launch-metric-{same}`
- `story-stepper`, `story-step-{discover|estimate|contract|track|comms}`
- `website-card-{01..05}`, `ai-solution-card-{01..05}`, `roi-cta`

**Business Development**
- KPIs: `kpi-qualified`, `kpi-discovered`, `kpi-pipeline`
- Search: `bd-query-input`, `bd-query-submit`, `bd-sample-query`
- Filters: `bd-filter-type`, `bd-filter-location`, `bd-filter-min`, `bd-filter-max`, `bd-filter-clear`
- Results: `bd-results-count`, `opp-row-{id}`
- Detail: `opp-detail`, `opp-fit-score`, `opp-fit-rationale`, `opp-deadline`, `opp-customer`, `opp-recommendation`
- Stages: `bd-stage-{discovery|qualification|proposal|approval}`
- Decision: `opp-approve`, `opp-reject`, `opp-decision-status`
- Outreach: `outreach-draft`, `outreach-approve`, `outreach-discard`, `outreach-status`

**Estimation**
- KPIs: `kpi-cost`, `kpi-markup`, `kpi-bid`
- Scope inputs: `est-project-type`, `est-sqft`, `est-finish-{standard|premium|luxury}`, `est-markup`
- Cost lines: `est-line-{materials|labor|subcontractors|other}`, `est-line-reset-{line}`
- Totals: `est-total-cost`, `est-bid`, `est-profit`, `est-margin`
- `est-rates-note`, `est-chart`
- Quotes: `quote-row-{A|B|C}`, `quote-select-{A|B|C}`, `quote-recommendation`
- Proposal: `proposal-preview`, `proposal-download`, `proposal-approve`, `proposal-status`
- Scope extraction: `scope-sample-load`, `scope-extract`, `scope-extracted`, `scope-apply`

**Project Management**
- KPIs: `kpi-active-jobs`, `kpi-risks`, `kpi-deadlines`
- `progress-{demolition|electrical|plumbing|drywall}`, `portfolio-table`
- Schedule: `gantt`, `gantt-bar-{taskId}`, `gantt-list-toggle`
- `subcontractor-table`, `site-photo-{1..4}`
- Site note: `site-note-input`, `site-note-sample-{default|quiet}`
- Report: `report-output`, `report-field-{workforce|electrical|plumbing|materialDelivery|scheduleRisk|recommendedAction}`, `report-additional-notes`, `report-download`, `report-print`
- Risks: `risk-item-{id}`, `risk-inspect-{id}`, `risk-detail`, `risk-review-{id}`
- Tasks: `task-queue`, `followup-assign`, `followup-assignee`, `task-{id}`, `task-approve-{id}`

**Document & Risk**
- KPIs: `kpi-completion`, `kpi-damages`, `kpi-notice`
- Source: `doc-open-sample`, `doc-upload`, `doc-upload-status`
- Viewer: `doc-viewer`, `clause-{n-m}`
- Analysis: `analysis-progress`, `finding-{id}`, `finding-source-{id}`
- `risk-register`, `missing-facts`, `obligation-calendar`, `obligation-{id}`
- Q&A: `qa-input`, `qa-submit`, `qa-suggestion-{n}`, `qa-answer`, `qa-citation`
- `legal-disclaimer`
- Notice: `notice-draft-button`, `notice-draft`, `notice-approve`, `notice-status`

**Executive Assistant**
- KPIs: `kpi-leads`, `kpi-calls`, `kpi-followups`
- Lead: `lead-card`, `lead-field-{caller|scope|location|timeline|budget|contact|nextStep}`
- Call: `call-panel`, `call-transcript`, `call-message-{n}`, `call-option-{n}`, `call-input`, `call-send`, `call-status`
- Calendar: `slot-{id}`, `booking-status`
- History: `call-history`, `call-history-row-{id}`
- Follow-ups: `followup-{id}`, `followup-approve-{id}`
- `exec-briefing`, `leads-table`

**ROI**
- Inputs: `roi-staff`, `roi-hours`, `roi-rate`, `roi-fee`
- Outputs: `roi-hours-year`, `roi-annual-value`, `roi-annual-fee`, `roi-annual-net`
- `roi-disclaimer`

**Status:** `status-table`, `status-row-{key}`

---

## 14. Test plan

**Unit** (`tests/unit/*.spec.ts`, Playwright runner, no browser): one spec per `src/lib` module, plus:
- `reducer.spec.ts`: actions, reset → seeds, project isolation.
- `data.spec.ts`: 28 opportunities, sum $12.4M, 7 qualified, fit factors sum to score, all emails `@example.com`, all phones 555-01xx, every finding quote is a substring of its clause.
- `hygiene.spec.ts`: scans `git ls-files` for disallowed words, local filesystem paths, non-fictional emails and non-555 phone numbers. The patterns are assembled at runtime, so the spec does not trip its own check.

Key assertions:
- **Estimator:** the C4 and C1 reference values, override reconciliation, margin 13.04% at 15%.
- **ROI:** defaults and a negative-net case.
- **Site report:** the default note produces the exact 6 fields; the quiet-day note leaves Electrical "Unknown"; every input sentence is present in the output.
- **Q&A:** every answer has citations; out-of-scope questions return "Not found in the agreement".
- **Receptionist:** the default path produces lead L-105 with the expected fields; unparseable input produces "Unknown".

**E2E** (`tests/e2e/*.spec.ts`; projects `desktop` 1440×900 and `mobile` 390×844; run against `npm run start -- -p 3100` and, via `test:pages`, the static export). Each test starts with cleared `localStorage`. A shared fixture fails the test on:
- any console error,
- any request outside the app origin,
- horizontal overflow (`scrollWidth > innerWidth`).

| Spec | Covers |
|---|---|
| `shell.spec.ts` | every route loads with title; sidebar items and active state; mobile drawer open/close and Esc; project selector persists across routes and reload; demo banner on every page; all internal links resolve (no 404) |
| `showcase.spec.ts` | hero, 6 tiles with metrics and links, story stepper, 5 website cards with exact external hrefs and `target=_blank`, 5 AI solution cards, ROI CTA |
| `business-development.spec.ts` | KPI defaults; sample search → 8/4/$4.5M; filter change alters rows; select row → detail fields; outreach draft mentions the selected title; approve/reject updates status and KPI |
| `estimation.spec.ts` | defaults 500k/15%/575k; set 3,000 sq. ft. → C4 values; Premium changes totals; edit a line → totals reconcile; markup slider updates bid and margin; quote compare + recommendation; proposal preview + download event; approval |
| `project-management.spec.ts` | KPIs, progress items, Gantt + list toggle, subcontractors, photos; generate report from default note (exact fields); quiet note → Unknowns; custom text echoed; inspect + review risk; assign + approve follow-up |
| `document-intelligence.spec.ts` | KPIs; analyze → findings; click source highlights the clause and it is in view; risk register; missing facts; obligation calendar dates; Q&A in-scope and "Not found"; notice draft + approval; .txt upload parsed; disclaimer visible |
| `executive-assistant.spec.ts` | KPIs; run the default call via chips → lead fields + KPIs 5/9/4; free-text unknown path; book slot → calendar + next step; history transcript disclosure; approve follow-up; briefing reflects state |
| `roi.spec.ts` | defaults; input changes → exact outputs; disclaimer |
| `status.spec.ts` | matrix rows and statuses |
| `story.spec.ts` | full walkthrough across modules via "Next step" links; stepper reaches 5/5 |
| `reset.spec.ts` | mutate every module → Reset → all KPIs and outputs back to seeds, live-region message |

**Visual** (`tests/visual/routes.spec.ts`, `playwright.visual.config.ts`):
- `toHaveScreenshot` for each of the 8 routes × desktop/mobile, full page.
- Settings: `animations: 'disabled'`, `caret: 'hide'`, reduced motion, cleared storage, fonts awaited (`document.fonts.ready`), `maxDiffPixelRatio: 0.01`.
- One extra state shot per module after its primary action.

**Lighthouse** (`npm run lh`): all 8 routes, mobile and desktop. Targets: accessibility **100**, performance **≥ 90**, best practices ≥ 95. Results go to `reports/lighthouse/` (not tracked).

**Screenshots** (`npm run shots`, then `npm run sheets`): full-page PNGs per route × viewport, plus per-module contact sheets, written to `screenshots/` (not tracked).

---

## 15. Accessibility checklist
- One `h1` per page and a logical heading order.
- A landmark structure (`nav`, `header`, `main`) and a skip link.
- Every input has a `<label>`. Hints are linked with `aria-describedby`.
- Semantic tables with `caption` and `th scope`.
- Wide content sits in a focusable `ScrollRegion` with an `aria-label`.
- Generated outputs, results counts and reset status use `aria-live="polite"`.
- Status is never conveyed by color alone (text pills alongside color).
- AA contrast for all text, including teal KPI values on white and muted text on the surface color.
- Visible focus rings. Esc closes the drawer. Focus moves to the highlighted clause when a source is clicked.
- External links state "(opens in new tab)".
