# application-shell Specification

## Purpose

Give developers a responsive, keyboard-accessible place to enter a public GitHub pull request URL and see whether preview is available.

## Requirements

### Requirement: Public pull request entry view
The home page SHALL present a compact PRism header and a centered, dark submission view with muted violet accents, public-repository guidance, an editable URL field, and a Preview button.

#### Scenario: Open the home page without the backend
- **WHEN** a developer visits the home page with only the frontend running
- **THEN** the page identifies PRism, explains that reviews are for public GitHub pull requests, and displays the URL field and Preview button
- **AND** the developer can type and edit a URL without waiting for an API response

### Requirement: Responsive submission controls
The header, submission field, and Preview button SHALL fit within the viewport without horizontal page scrolling or overlapping controls.

#### Scenario: Desktop layout
- **WHEN** the page opens at 1440 by 900 CSS pixels
- **THEN** the main content is centered within a column no wider than 1000 CSS pixels
- **AND** the header, URL field, and Preview button are visible without horizontal scrolling

#### Scenario: Long input on a narrow screen
- **WHEN** a developer pastes a URL longer than the field at a viewport of 320 by 640 CSS pixels
- **THEN** the field retains the full value and the developer can reach both ends of it
- **AND** the header and controls fit the page without clipping, overlap, or horizontal page scrolling

### Requirement: Keyboard navigation
The field and Preview button SHALL have descriptive accessible names and visible keyboard focus in reading order.

#### Scenario: Move between controls
- **WHEN** a developer tabs to the pull request URL field and presses Tab again
- **THEN** visible focus moves from the named field to the Preview button
- **AND** Shift+Tab returns visible focus to the field without changing its value

### Requirement: Unavailable preview
When preview functionality is unavailable, the shell SHALL explain that state in text and prevent submission while keeping Preview reachable by keyboard.

#### Scenario: Attempt to preview before integration
- **GIVEN** the standalone shell has no preview integration
- **WHEN** a developer clicks Preview, presses Enter in the field, or presses Enter or Space on Preview
- **THEN** the button communicates that it is unavailable and its explanation remains visible
- **AND** the page retains the entered value without navigation, network submission, or simulated results

### Requirement: Reduced motion
The shell SHALL communicate control state and preview availability without relying on animation.

#### Scenario: Reduced motion preference
- **WHEN** a developer enables reduced motion and moves focus between the controls
- **THEN** focus is visible immediately, the availability text remains readable, and no decorative motion plays
