# Polish specs (template)

Generic "polish as code" checks. They live here as templates and are copied into a project's `tests/polish/`.

| Spec | Checks |
| --- | --- |
| `console-network.spec.ts` | No console errors, page errors, failed requests or HTTP >= 400 per route |
| `placeholder-text.spec.ts` | No lorem ipsum, TODO, TBD, FIXME, placeholder, coming soon, xxx or `{{` in visible text |
| `meta-404.spec.ts` | Non-empty title, favicon returns 200, unknown path gives a 404 page with a link home |
| `hover-focus.spec.ts` | Every visible inventory control changes style on focus and on hover (reported separately) |
| `overflow-390.spec.ts` | `scrollWidth <= 390` at 390x844 |
| `links-images.spec.ts` | Same-origin links resolve; images have alt, width and height |

## Copy

```
mkdir -p tests/polish && cp templates/tests/polish/* tests/polish/
```

The specs import `../e2e/helpers`, so `tests/e2e/helpers.ts` must exist. `_util.ts` is shared; copy it too.

## Run

```
PW_BASE_URL=http://127.0.0.1:4133 npx playwright test tests/polish --project=desktop --reporter=line
```

Specs skip on any project other than `desktop`. Run from the repo root: paths are relative to it.

## Environment variables

| Variable | Meaning | Default |
| --- | --- | --- |
| `ROUTES_FILE` | JSON array of route paths (or `{ "path": ... }` objects) | `routes[].path` in `oracle/controls-inventory.json` |
| `POLISH_IGNORE_FILE` | JSON array of substrings; matching console/network problems are dropped | none |
| `PW_BASE_PATH` | Base path prefix for static exports (used by the e2e helpers) | empty |
| `PW_BASE_URL` | Server under test (read by the Playwright config) | config value |

The e2e guard fixture blocks off-origin requests, so off-origin failures are not reported here.

## From finding to regression spec or waiver

1. Read the report. Each spec lists every problem on a route in one assertion.
2. Fix the app, then keep the polish spec as the lock. For a specific find, add a narrow regression spec in `tests/` (for example, the exact selector or URL) so it stays fixed even if routes or the inventory change.
3. If a finding is intentional or third-party, do not weaken the spec. Choose one:
   - Console/network noise: add a substring to the `POLISH_IGNORE_FILE` list, with the reason in the commit.
   - Anything else: record a waiver in `intake/ASSUMPTIONS.md` with the route, the exact finding text, the reason, and who accepted it. Then exclude only that route through `ROUTES_FILE`, or fix the control in the inventory.
4. Waivers need a named owner and a review date; an unreviewed waiver is a failing check.
