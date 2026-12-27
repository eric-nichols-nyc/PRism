# Tasks

## 1. Standalone submission view

- [x] 1.1 Add Playwright to the frontend workspace and configure a Vite-only browser test command. Document browser setup in the README and verify the command discovers a shell smoke test without FastAPI or provider keys.
- [x] 1.2 Replace the diagnostic view and polling in `frontend/src/App.tsx` with the PRism header, public PR guidance, labeled field, and focusable unavailable Preview button. Pass the smoke test with the backend offline and verify the field accepts edits without API requests.
- [x] 1.3 Prevent implicit submission and button activation. Test pointer activation, Enter in the field, and Enter and Space on Preview. Verify the URL remains intact, the unavailability explanation stays visible, and no submission, navigation, or result occurs.
- [x] 1.4 Update the README to describe the standalone view and retain the direct health and API docs links. Check that the frontend-only instructions open the stated view.

## 2. Layout and accessibility

- [x] 2.1 Bundle Geist Sans and Geist Mono with fallbacks and apply the dark, violet-accented layout in `frontend/src/index.css`. Compare the header and form with the [submission reference](../../../../docs/DESIGN.md#visual-references) and verify the fonts load without third-party requests.
- [x] 2.2 Add responsive styles and browser checks at 1440 × 900 and 320 × 640. Verify the centered desktop column stays within 1000 CSS pixels, controls never overlap or clip, and a long URL remains editable at both ends without page overflow.
- [x] 2.3 Add visible focus styles. Test accessible names and the unavailable button description, then verify Tab and Shift+Tab move focus between the field and Preview without changing the value.
- [x] 2.4 Emulate reduced motion in a browser test. Verify immediate focus feedback, readable availability text, and no decorative animation.

## 3. Integration verification

- [x] 3.1 Run the documented browser suite, `pnpm run lint`, `pnpm run build`, and `pnpm test` from the root. Confirm all pass and inspect the desktop and mobile views against the [six scenarios](specs/application-shell/spec.md).
- [x] 3.2 Run `openspec validate --all --strict` and confirm zero failures. Once the scenarios pass, mark only change 01 complete in [the roadmap](../../../../docs/ROADMAP.md#1-preview) and verify the change reference resolves.

## Workflow follow-up

- After archive, point the roadmap entry at the archived record and verify the link.
