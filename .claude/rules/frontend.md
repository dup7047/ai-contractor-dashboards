---
paths:
  - "src/**/*.tsx"
  - "src/**/*.css"
---
# Frontend rules (UI sessions only)

Build from what exists. Reuse `src/components/ui/*` and the tokens in
`src/styles/tokens.css`. Add a new component only when no existing one fits,
and say why in one line of the commit message.

## Never do
- Gradient hero sections or gradient text.
- Rows of identical rounded cards with an icon, a title and two lines of copy.
- Emoji used as icons. Use the project icon set.
- All-caps eyebrow labels above headings.
- A shadow on everything. There is one shadow token; use it for overlays only.
- Colours, font sizes, spacing or radii that are not tokens. No raw hex, px
  font sizes or arbitrary Tailwind values like `p-[13px]`.
- Decorative copy, placeholder text or lorem.

## Always do
- Match the mockup when one exists; it is the contract.
- Check 390 px: no horizontal scroll, no clipped text, tap targets 44x44.
- Visible focus and hover styles on every control.
- Real figures from the store, never hard-coded in a component.

## Verify once
After your spec is green: screenshot at 1440 and 390, compare with the mockup
using Playwright computed styles (font size, spacing, colour), list concrete
differences, fix once, stop. No second critique round.
