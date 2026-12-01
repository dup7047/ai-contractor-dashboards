# Proof folder layout

One folder per release candidate:

```
proof-<rc>/
  SCRIPT.filled.md            filled copy of walkthrough/SCRIPT.md
  steps.json                  list of {step, slug, route, action, expected, actual, result}
  steps/
    NN-<slug>-1440.png        landing state at 1440x900
    NN-<slug>-390.png         landing state at 390x844
  contact-sheet.png           three panels per step (contact-sheet-2.png, ... if paginated)
  findings.md                 defects, each with a regression spec path
  meta.json                   {"rc","commit","url","started","finished"}
```

Produce it with:

```
BASE_URL=<url> node scripts/walkthrough-shots.mjs proof-<rc>
python3 scripts/contact-sheet-rc.py proof-<rc>/
```

Contact sheet panels per step: 1440 shot (width 900), 390 shot (width 260), text panel (width 420: step, action, expected, actual, result).
