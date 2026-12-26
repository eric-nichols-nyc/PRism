# PRism — User & System Flows (v1)

> This document describes how developers interact with PRism and how the system responds to those interactions.

|                |                                                        |
| -------------- | ------------------------------------------------------ |
| Status         | Draft                                                  |
| Version        | MVP v1                                                 |
| Companion docs | [[IDEA]], [[TECH-STACK]], [[ARCHITECTURE]], [[DESIGN]] |

---

## 1. Overview

PRism consists of five primary user flows.

| Flow | Description                       |
| ---- | --------------------------------- |
| A    | Submit and preview a pull request  |
| B    | Monitor an active review           |
| C    | Explore review results             |
| D    | Handle errors and retry            |
| E    | Start another review               |

---

## 2. User flow diagram

```mermaid
flowchart TD
    A[Enter GitHub PR URL] --> B{Valid and accessible?}
    B -->|No| C[Display error]
    C --> A
    B -->|Yes| D{Within review limits?}
    D -->|No| E[Explain restrictions]
    E --> A
    D -->|Yes| F[Preview pull request]
    F --> G[Start review]
    G --> H[Monitor agent activity]
    H --> I{Review successful?}
    I -->|No| J[Display review error]
    J -->|Retry| G
    I -->|Yes| K[View review summary]
    K --> L{Findings?}
    L -->|Yes| M[Explore recommendations]
    M --> N[View code on GitHub]
    L -->|No| O[No issues identified]
    N --> P[Start another review]
    O --> P
    P --> A

    classDef action fill:#252344,stroke:#a78bfa,color:#fff
    classDef decision fill:#422f17,stroke:#fbbf24,color:#fff
    classDef success fill:#123b32,stroke:#34d399,color:#fff
    classDef error fill:#421e28,stroke:#fb7185,color:#fff

    class A,F,G,H,K,M,N,P action
    class B,D,I,L decision
    class O success
    class C,E,J error
```

---

## 3. User flows

### Flow A — Submit a pull request

**Goal**

Allow developers to preview and confirm a pull request before initiating a review.

#### Steps

1. Developer enters a public GitHub PR URL.
2. PRism validates the URL.
3. PRism retrieves pull request metadata from GitHub.
4. PRism verifies accessibility and configurable review limits.
5. PRism displays a pull request preview.
6. Developer confirms and starts the review.

#### Pull request preview

- Repository name
- PR number and title
- Author
- Description
- Source and target branches
- Number of changed files
- Lines added and removed

#### Expected behavior

- No AI API calls occur before developer confirmation.
- Developers can change the URL before starting a review.
- Invalid submissions display actionable errors.
- Pull requests exceeding configured limits cannot be reviewed.

---

### Flow B — Monitor an active review

**Goal**

Provide visibility into the progress of the multi-agent review.

#### Steps

1. Developer starts the review.
2. PRism initializes the review session.
3. PRism retrieves the necessary repository context.
4. Specialist agents begin reviewing simultaneously.
5. Agent statuses update in real time.
6. The lead reviewer begins validation.
7. The completed review becomes available.

#### Agent states

| State        | Description                    |
| ------------ | ------------------------------ |
| ⚪ Queued    | Waiting to begin               |
| 🔵 Reviewing | Actively analyzing code        |
| 🟢 Completed | Analysis successfully finished |
| 🔴 Failed    | Analysis unsuccessful          |

#### Example activity feed

| Elapsed time | Activity                              |
| ------------ | ------------------------------------- |
| 00:01        | Repository context retrieved          |
| 00:03        | Specialist agents started             |
| 00:08        | Correctness agent completed           |
| 00:12        | Architecture agent completed          |
| 00:15        | Testing agent completed               |
| 00:16        | Lead reviewer validating findings     |
| 00:22        | Review completed                      |

#### Expected behavior

- Developers can monitor overall review progress.
- Individual agent statuses update in real time.
- Meaningful activity updates are displayed.
- Preliminary findings remain hidden until validation is complete.
- Developers are informed when an agent fails.
- The results view becomes available when the review finishes.

---

### Flow C — Explore review results

**Goal**

Help developers understand, prioritize, and act on validated findings.

#### Steps

1. Developer receives a consolidated review summary.
2. Findings are displayed in order of severity.
3. Developer expands individual findings.
4. Developer reviews explanations and recommendations.
5. Developer optionally navigates to the affected code on GitHub.

#### Review summary

- Pull request information
- Overall review outcome
- Total number of validated findings
- Findings grouped by severity
- Most significant concerns
- Review duration
- Review coverage and agent completion status

#### Individual findings

Each finding includes:

- Severity
- Issue title
- Issue description
- Potential impact
- File path
- Line number
- Recommended solution
- Direct link to the affected code on GitHub

#### Severity levels

| Level       | Description                                      |
| ----------- | ------------------------------------------------ |
| 🔴 Critical | Severe issue requiring immediate attention       |
| 🟠 High     | Significant issue that should be addressed       |
| 🟡 Medium   | Meaningful improvement worth considering         |
| 🔵 Low      | Minor issue or improvement                       |

#### Expected behavior

- Findings are prioritized by severity.
- Duplicate findings are consolidated.
- Individual findings can be expanded and collapsed.
- GitHub links open the relevant code in a new tab.
- A successful review with no identified issues displays an empty success state.
- Incomplete reviews clearly indicate missing review coverage.
- PRism never modifies the repository.

---

### Flow D — Handle errors and retry

**Goal**

Provide clear explanations and recovery options when something goes wrong.

#### Error scenarios

| Scenario                     | Expected behavior                                   |
| ---------------------------- | --------------------------------------------------- |
| Invalid URL                  | Explain the required URL format                     |
| Pull request not found       | Ask the developer to verify the URL                 |
| Private repository           | Explain public repository requirements              |
| Review limits exceeded       | Display applicable restrictions                     |
| GitHub API failure           | Explain the failure and offer retry                 |
| GitHub rate limit exceeded   | Explain when another request can be made            |
| Temporary connection loss    | Automatically attempt reconnection                  |
| Individual agent failure     | Continue with available agents and indicate gaps    |
| Lead reviewer failure        | Explain that validation could not be completed      |
| Complete review failure      | Offer the option to retry                           |
| Review timeout               | Explain the timeout and offer retry                 |
| Backend restart              | Explain that a new review is required               |

#### Expected behavior

- Errors are presented in clear, actionable language.
- Developers retain their submitted URL when possible.
- Temporary connection interruptions do not automatically restart a review.
- Failed reviews are clearly distinguished from successful reviews with no findings.
- Partial reviews are clearly distinguished from complete reviews.
- Retrying a review requires an explicit developer action.

---

### Flow E — Start another review

**Goal**

Allow developers to initiate another review without restarting the application.

#### Steps

1. Developer completes or exits a finished review.
2. Developer selects a new review or reruns the current pull request.
3. PRism returns to the submission view.
4. Developer enters or confirms a pull request URL.
5. PRism retrieves the latest pull request metadata.
6. Developer confirms and starts a new review.

#### Expected behavior

- Developers can submit a different pull request.
- Developers can rerun the current pull request.
- Rerunning a review retrieves the latest repository changes.
- Previous review state is cleared when a new review begins.
- Each new review receives a unique review ID.

---

## 6. Review lifecycle

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Validating
    Validating --> Preview: Valid PR
    Validating --> Idle: Invalid PR
    Preview --> Idle: Change URL
    Preview --> Initializing: Start review
    Initializing --> Reviewing
    Initializing --> Failed: Initialization error
    Reviewing --> Consolidating: Analysis finished
    Reviewing --> Failed: All specialists failed
    Consolidating --> Completed: Full coverage
    Consolidating --> Partial: Incomplete coverage
    Consolidating --> Failed: Validation failed
    Completed --> Idle: New review
    Partial --> Idle: New review
    Failed --> Validating: Retry
    Failed --> Idle: New submission
```

### Review states

| State         | Description                                    |
| ------------- | ---------------------------------------------- |
| Idle          | Waiting for developer input                    |
| Validating    | Checking pull request accessibility and limits |
| Preview       | Waiting for developer confirmation             |
| Initializing  | Preparing repository context                   |
| Reviewing     | Specialist agents analyzing code               |
| Consolidating | Lead reviewer validating findings              |
| Completed     | Full review successfully completed             |
| Partial       | Review completed with incomplete coverage      |
| Failed        | Review could not be completed                  |

---

## 7. Out of scope for V1

- Canceling an active review.
- Resuming a review after refreshing or closing the browser.
- Persistent review history.
- Reviewing private repositories.
- User accounts and authentication.
- Live, unvalidated findings.
- Interactive code diff viewer.
- Direct agent-to-agent communication.
- Automatic code modifications.
- Posting comments to GitHub.
- Approving or merging pull requests.

---

## 8. Decisions pending

- [ ] Maximum number of changed files per review.
- [ ] Maximum number of changed lines per review.
- [ ] Maximum additional files inspected per agent.
- [ ] Maximum review duration.
- [ ] Agent retry policy.
- [ ] API rate limits.
- [ ] Review session expiration.
- [ ] Rules for handling partial review coverage.
- [ ] Treatment of generated files and build artifacts.