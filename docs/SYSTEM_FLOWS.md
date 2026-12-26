# PRism — System Flows (v1)

> This document describes how developers interact with PRism and how the system responds to those interactions.

##  System workflows

### Workflow A — Pull request ingestion

PRism retrieves and validates the information required to initiate a review.

```mermaid
flowchart TD
    A[React Client] --> B[FastAPI]
    B --> C[Validate PR URL]
    C --> D[GitHub API]
    D --> E[Retrieve PR metadata]
    E --> F{Accessible?}
    F -->|No| G[Return access error]
    F -->|Yes| H{Within review limits?}
    H -->|No| I[Return restriction details]
    H -->|Yes| J[Return PR preview]

    classDef client fill:#252344,stroke:#a78bfa,color:#fff
    classDef backend fill:#421e28,stroke:#fb7185,color:#fff
    classDef external fill:#263346,stroke:#60a5fa,color:#fff
    classDef decision fill:#422f17,stroke:#fbbf24,color:#fff
    classDef success fill:#123b32,stroke:#34d399,color:#fff

    class A client
    class B,C,E backend
    class D external
    class F,H decision
    class J success
    class G,I backend
```

#### Responsibilities

- Parse the GitHub pull request URL.
- Validate repository and pull request accessibility.
- Retrieve pull request metadata.
- Validate configurable review limits.
- Return structured preview data.
- Wait for developer confirmation before initiating AI analysis.

---

### Workflow B — Parallel agent execution

The orchestrator prepares the review context and executes specialist agents concurrently.

```mermaid
flowchart TD
    A[Developer confirmation] --> B[Orchestrator]
    B --> C[Create review session]
    C --> D[Retrieve diff and repository structure]
    D --> E[Correctness Agent]
    D --> F[Architecture Agent]
    D --> G[Testing Agent]
    E --> H[Collect structured findings]
    F --> H
    G --> H
    H --> I[Lead Reviewer]

    classDef client fill:#252344,stroke:#a78bfa,color:#fff
    classDef orchestrator fill:#421e28,stroke:#fb7185,color:#fff
    classDef agent fill:#263346,stroke:#60a5fa,color:#fff
    classDef reviewer fill:#123b32,stroke:#34d399,color:#fff
    classDef context fill:#422f17,stroke:#fbbf24,color:#fff

    class A client
    class B,C,H orchestrator
    class D context
    class E,F,G agent
    class I reviewer
```

#### Specialist responsibilities

| Agent        | Responsibility                                         |
| ------------ | ------------------------------------------------------ |
| Correctness  | Logic errors, edge cases, and unintended behavior       |
| Architecture | Maintainability, separation of concerns, and complexity |
| Testing      | Missing coverage, weak assertions, and untested cases  |

#### Expected behavior

- Specialist agents execute independently and concurrently.
- Each agent receives the same initial pull request context.
- Agents can retrieve additional repository files as needed.
- Each agent operates within its defined specialty.
- Agents produce structured findings using a consistent schema.
- The orchestrator manages execution limits and failure handling.
- The orchestrator collects available findings before validation.

---

### Workflow C — Validation and consolidation

The lead reviewer evaluates specialist findings and produces a consolidated report.

```mermaid
flowchart TD
    A[Specialist findings] --> B[Lead Reviewer]
    B --> C[Validate supporting evidence]
    C --> D[Remove duplicate findings]
    D --> E[Resolve conflicting findings]
    E --> F[Confirm revise or dismiss findings]
    F --> G[Prioritize by severity]
    G --> H[Generate consolidated report]

    classDef input fill:#252344,stroke:#a78bfa,color:#fff
    classDef reviewer fill:#263346,stroke:#60a5fa,color:#fff
    classDef validation fill:#422f17,stroke:#fbbf24,color:#fff
    classDef output fill:#123b32,stroke:#34d399,color:#fff

    class A input
    class B reviewer
    class C,D,E,F,G validation
    class H output
```

#### Responsibilities

- Evaluate findings against relevant code and repository context.
- Confirm that findings are supported by available evidence.
- Identify duplicate or overlapping findings.
- Resolve conflicting recommendations.
- Dismiss unsupported findings.
- Standardize severity levels.
- Generate actionable recommendations.
- Produce a consolidated review summary.

#### Validation rules

- A finding must be supported by available code evidence.
- Findings should reference specific code locations.
- Agents must not invent missing repository context.
- Potential concerns should be distinguished from confirmed issues.
- A review may legitimately produce zero findings.
- Validation is limited to a single pass in V1.

---

### Workflow D — Real-time communication

PRism uses Server-Sent Events (SSE) to communicate review progress from the backend to the frontend.

```mermaid
sequenceDiagram
    participant UI as React Client
    participant API as FastAPI
    participant O as Orchestrator
    participant A as Specialist Agents
    participant L as Lead Reviewer

    UI->>API: Start review
    API->>API: Create review session
    API-->>UI: Return review ID
    UI->>API: Subscribe to SSE

    API->>O: Execute review
    O->>A: Start parallel analysis

    loop During analysis
        A-->>O: Agent status update
        O-->>API: Progress event
        API-->>UI: Stream status update
    end

    A-->>O: Structured findings
    O->>L: Validate and consolidate
    L-->>O: Final review report
    O-->>API: Review completed
    API-->>UI: Stream completion event
    UI->>API: Request review results
    API-->>UI: Consolidated report
```

#### Proposed event types

| Event                  | Description                          |
| ---------------------- | ------------------------------------ |
| `review.started`       | Review session initialized           |
| `context.loaded`       | Repository context retrieved         |
| `agent.queued`         | Agent waiting to begin               |
| `agent.started`        | Agent begins analysis                |
| `agent.completed`      | Agent completes analysis             |
| `agent.failed`         | Agent encounters an error            |
| `validation.started`   | Lead reviewer begins validation      |
| `validation.completed` | Lead reviewer completes validation   |
| `review.completed`     | Final report available               |
| `review.failed`        | Review could not be completed        |

#### Expected behavior

- Each review receives a unique review ID.
- The frontend subscribes to events associated with that review.
- The backend maintains review state in memory.
- The frontend receives the current review status upon connection.
- Temporary connection interruptions trigger automatic reconnection.
- Reconnecting does not initiate another review.
- The event stream closes after completion or terminal failure.
- Final review results are retrieved through a REST endpoint.

---

## 5. Application views

PRism consists of three primary application views.

| View               | Responsibility                              |
| ------------------ | ------------------------------------------- |
| Submission         | URL input, validation, and PR preview        |
| Review in progress | Agent statuses and review activity           |
| Review results     | Summary, findings, and recommendations       |

### View states

| View               | Possible states                                      |
| ------------------ | ---------------------------------------------------- |
| Submission         | Initial, validating, loading, preview, error          |
| Review in progress | Initializing, reviewing, validating, reconnecting, failed |
| Review results     | Completed, no findings, partial results              |

Loading, error, and empty states are handled within these three primary views.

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