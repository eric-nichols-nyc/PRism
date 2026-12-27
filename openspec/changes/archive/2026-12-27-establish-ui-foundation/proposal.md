# Proposal

## Why

The current home page checks API health. Developers need a place to enter a public GitHub pull request URL, and the team can verify the layout and keyboard flow before the preview service exists.

## What Changes

- Replace the diagnostic landing view with a compact PRism header, public-repository guidance, a labeled URL field, and a Preview button.
- Use the dark, centered submission layout in the [design guide](../../../../docs/DESIGN.md). Keep controls visible on small screens and status text readable with reduced motion.
- Let developers type and tab through the form. Explain that preview is unavailable during this phase. Clicking Preview or pressing Enter sends nothing.
- Add browser checks for the shell that run with the frontend alone.

## Capabilities

### New Capabilities

- `application-shell`: The responsive, keyboard-accessible entry view for a public pull request.

### Modified Capabilities

## Impact

[Roadmap change 01](../../../../docs/ROADMAP.md#1-preview) has no prerequisites. It affects the React entry view, styles, fonts, frontend test tooling, and local development guidance. The backend health and documentation endpoints remain available.

Change 02 owns GitHub access and preview validation. Change 03 connects the form and handles loading, errors, and preview data. This change excludes those behaviors, review creation, live progress, results, and model calls.
