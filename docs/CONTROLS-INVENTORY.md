# Controls inventory (no dead controls)

Every visible, enabled `button`, `a[href]` and `role=tab` on every route reacts to a click at 1440 and 390 px: a view switch, drawer/disclosure, filter, toggle, navigation, download, or a visible status message. Enforced by `tests/e2e/no-dead-controls.spec.ts` (desktop + mobile projects). All data stays labelled demo/simulated.

Legend: **view** switches a populated panel, **toggle** flips `aria-pressed`/`aria-expanded`, **filter** changes results, **nav** changes URL/hash, **msg** shows a visible status line.

## Executive Assistant `/ai-solutions/executive-assistant`
| Control | Behavior |
|---|---|
| Inner nav: Dashboard / Calls / Calendar / Contacts / Analytics / Settings (`ea-nav-*`) | **view**. Calls is the default and keeps the call card, booking card and lead card. Dashboard = counts and recent calls. Calendar = full-width booking card. Contacts = expandable lead list. Analytics = bars from sample calls/leads. Settings = demo toggles. `aria-current` marks the active item. |
| Contacts rows | **toggle** (`aria-expanded`) shows scope, location, contact, next step. |
| Settings switches (`ea-setting-*`) | **toggle** (`aria-pressed`, On/Off). Demo only, nothing is stored. |
| Calendar prev / next arrows (`ea-cal-prev`, `ea-cal-next`) | **view**. Move one week (Nov 30 to Dec 18). The month label, week label and day numbers change. Only the seeded week Dec 7–11 has bookable slots; neighbouring weeks are read-only previews. Arrows disable at the ends. |
| Day chips | **toggle** (`aria-pressed`), highlights the day. |
| Slots (`slot-S*`) | Books the slot (mock) or answers the live call. Busy/booked slots are disabled by design. |
| Mute / Hold | **toggle** (`aria-pressed`) and the status line reads "Microphone muted" / "Caller on hold (simulated)". |
| Keypad | **toggle** opens a populated 12-key pad; keys append to a display. |
| End Call | Existing end-call path. Disabled when no call is live. |
| Start simulated call | Large primary button in the call card. Starts (or restarts) a call. Idle status pill reads Ready; one past transcript is preloaded in Call history. |
| Quick replies, Send | Advance the call. Empty Send shows a hint (`call-input-hint`). |
| Follow-up Approve, transcript disclosures | Existing state changes / disclosures. |

## Business Development `/ai-solutions/business-development`
| Control | Behavior |
|---|---|
| Atlas CRM tabs: Pipeline / Opportunities / Companies / Activities / Tasks / Insights (`crm-tab-*`) | **view**. Pipeline = board + intelligence + forecast + table (default). Opportunities = ranked table/cards + detail. Companies = expandable org list (opens contact; a project link jumps to Opportunities). Activities = sample activity feed. Tasks = bid-deadline tasks with "Mark done" toggle. Insights = forecast + intelligence. Filters and KPIs apply to every tab. |
| Search / Try sample search | **filter**. Empty search shows a hint message. |
| Clear filters, type/location/min/max | **filter**. |
| Draft outreach, Add opportunity | Draft opens the outreach panel. Add opportunity shows a simulated, not-saved message. |
| Kanban cards, table rows, mobile cards | Select the opportunity (`aria-pressed`); already-selected is idempotent. |
| Approve / Reject, outreach Approve / Discard | Existing decisions. |
| Left icon rail | Hidden (removed from the layout). |
| Bell and avatar | Non-interactive (`aria-hidden` spans, not buttons). |

## Project Management `/ai-solutions/project-management`
| Control | Behavior |
|---|---|
| Inner nav: Site cameras / Schedule / Daily report / Reports / Settings (`pm-nav-*`) | **nav**. Hash jump to the matching section; `aria-current` follows the click. |
| Gantt rows / bars / group toggles / list toggle | Select task, collapse group, switch list view. |
| Working period tabs (`role=tab`) | `aria-selected` and panel change. |
| Camera play, speed, scrubber | Toggle, cycle 1x/2x/4x, seek (simulated). |
| Risk Inspect / Mark reviewed, task Approve, Assign follow-up, Generate report, sample chips | Existing state changes. |
| Download report (.txt) | Download. |
| Print / Save as PDF | `window.print()` is not observable in headless Chromium: **documented exception** in the crawler. |

## Other routes (unchanged, all react)
Estimation (`/ai-solutions/estimation`): scope extract/apply/sample, segmented controls, proposal preview/download. Document Intelligence: sample open, findings, RFI/notice drafts, Q&A. ROI calculator and Status: nav links and range fields. `/` and `/ai-solutions`: tiles, stepper, nav links. Shell: sidebar links, project selector, mobile menu.

## Crawler exceptions
- External or `target=_blank` links and mailto/tel links.
- Reset demo (`reset-demo*`): resets state mid-crawl, covered by `reset.spec.ts`.
- Print / Save as PDF (see above).
- Dev-only Next.js tools button and the skip link (visible only on focus).
- Re-clicking an already-selected control (`aria-pressed|selected|current=true`) may be idempotent.
- Disabled controls are not clicked; all disabled states are state-driven (busy/booked slots, End Call with no call, calendar ends, finished outreach).
