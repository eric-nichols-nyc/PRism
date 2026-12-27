# Design

## Context

The current `frontend/src/App.tsx` polls `/api/health` every ten seconds and links to API docs. The Vite workspace has React, TypeScript, and plain CSS. Its manifest has no browser test runner, and the root test command runs pytest. See the [proposal](proposal.md#why) and [application shell scenarios](specs/application-shell/spec.md).

## Goals / Non-Goals

**Goals**

- Allow a frontend-only development server to render and test the submission view.
- Keep the header and typography usable in later views without introducing a navigation framework.

**Non-Goals**

- No API client, URL parsing rules, simulated PR data, or shared review state.
- No interactive example PR, live agent diagram, or other review views. The [submission mockup](../../../../docs/images/PRism%20pull%20request%20review%20screen-1.png) guides composition. The [roadmap](../../../../docs/ROADMAP.md#1-preview) defines the controls in scope.

## Decisions

### Replace the starter screen

Use the existing React entry point with a semantic header and main region. Remove the starter polling effect and diagnostics from the page. Keeping a health check as a prerequisite would couple the form to backend availability. Keep direct health and API docs URLs in the README and leave the Vite proxy and FastAPI routes intact.

### Keep layout and type local

Follow the [design guide](../../../../docs/DESIGN.md) with a centered column capped at 1000 CSS pixels, a dark palette, and a muted violet action. Use locally bundled Geist Sans for the interface and Geist Mono for URL text, with system fallbacks. Remote font delivery would add a network dependency to the standalone screen.

Use the existing CSS entry point, a small set of custom properties, and styles scoped to the shell. Let the field shrink and stack the controls when they no longer fit side by side. Avoid hiding page overflow to mask layout defects. This screen needs only native controls, so defer a component library or CSS framework until a concrete requirement warrants one.

### Keep Preview discoverable while unavailable

Use a labeled, editable field and a native button with `aria-disabled="true"` and a visible explanation associated with the button. A native disabled button would remove it from the tab order. Suppress activation and implicit form submission explicitly, including Enter in the field. Keep the value in the current page only. Show no validation, loading, or success state. Change 03 can replace this temporary behavior when it connects the preview API.

Use visible focus indicators and static availability text. Limit any optional transitions to users who allow motion. The layout and status must make sense without animations.

### Test in a real browser

Use Playwright as a frontend development dependency with a workspace test command that serves Vite alone. A simulated DOM would leave actual overflow and keyboard behavior unverified. Exercise the two viewport sizes in the spec and emulate reduced motion. Observe requests, focus, navigation, and the field value. Preserve the existing root pytest command.

## Risks / Trade-offs

- **An unavailable button can appear broken.** Keep the reason visible next to the controls and expose it to assistive technology.
- **Long URLs or fallback fonts can widen the page.** Test a long value on the narrow viewport, check document width and control bounds, and inspect focus outlines.
- **Browser tests add setup cost.** Document the browser installation and workspace command. Keep this suite independent of backend services and provider keys.

## Migration Plan

Ship the frontend and README updates together. No backend or data migration is needed. Reverting the frontend, dependency lockfile, and documentation changes restores the diagnostic screen.
