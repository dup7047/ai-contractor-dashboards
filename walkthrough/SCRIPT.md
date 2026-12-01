# Walkthrough script (one per release candidate)

Copy this file to `proof-<rc>/SCRIPT.filled.md` and fill it in.

| Field | Value |
|-------|-------|
| RC id | |
| Commit | |
| URL | |
| Date | |
| Runner | |
| Viewport | 1440x900 and 390x844 |

## Rules

1. The **Expected outcome** column is written BEFORE the run. Never edit it after seeing the Actual result.
2. Every step has a screenshot at `proof-<rc>/steps/NN-<slug>-1440.png` and `-390.png`.
3. Any Fail becomes a finding below. Each finding gets a regression spec path BEFORE any fix is written.
4. Maximum 2 fix rounds per finding, then escalate to the human reviewer.

## Steps

| Step | Route | Action | Expected outcome (written first) | Actual | Pass/Fail | Screenshot (proof-<rc>/steps/NN-*.png) |
|------|-------|--------|----------------------------------|--------|-----------|----------------------------------------|
| 01 EXAMPLE | / | Open the landing page | Hero, nav and primary call to action are visible; no layout overflow | | | proof-<rc>/steps/01-landing-*.png |
| 02 EXAMPLE | /ai-solutions | Click the first solution card | Solutions list renders with every card; selected card is highlighted | | | proof-<rc>/steps/02-solutions-*.png |
| 03 EXAMPLE | /ai-solutions/estimation | Change one slider value | Dependent figures update immediately; no console errors | | | proof-<rc>/steps/03-estimation-*.png |

## Findings

One block per defect. The regression spec must exist and fail before the fix.

| ID | Step | Defect | Regression spec path (before fix) | Fix round (1-2) | Status |
|----|------|--------|-----------------------------------|-----------------|--------|
| F-01 EXAMPLE | 03 | Describe what differed from Expected | tests/acceptance/<name>.spec.ts | | open |
