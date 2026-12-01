# Golden screen procedure

Run this once per project, before any UI fan-out.

1. **One worker** builds `src/styles/tokens.css` (from the template) and the single
   most important screen, using only those tokens and `src/components/ui/*`.
2. **Screenshot** that screen at 1440 and 390 wide.
3. **Dante approves.** If a mockup exists, the mockup is the contract: the build
   must match it, and a mismatch is a rejection. If there is no mockup, Dante's
   approval of the screenshots is the contract.
4. **Add to `design-refs/`**: the approved 1440 and 390 screenshots. Keep the
   folder to 4-6 images.
5. **Only then fan out** module workers. Each reads 2-3 images from `design-refs/`
   and follows `.claude/rules/frontend.md`.
6. **One critique round**, inside the existing verify step. Use Playwright
   computed styles (`getComputedStyle`) to check colours, font sizes, spacing,
   radius and shadow against tokens.css. Do not judge by eye.
7. **No second round.** Fix what the check found, then stop. Anything left goes
   to a note for Dante.

Each time Dante approves a new build, add one screenshot to `design-refs/`.
