# PRism — Technology stack (v1)

> **For coding agents** — Use this draft for project context. See `IDEA.md` for product scope, `DESIGN.md` for visual direction, and OpenSpec for approved feature requirements. Leave open decisions unresolved until the relevant feature is specified.

| Project | PRism |
| --- | --- |
| Status | Working draft |
| Release | MVP v1 |
| Scope | Read-only reviews of public GitHub pull requests |

---

## 1. Overview

| Layer | Proposed technology |
| --- | --- |
| Frontend | React, Vite, TypeScript (strict mode) |
| UI | Tailwind CSS, shadcn/ui, Lucide React |
| Backend | Python, FastAPI, Pydantic |
| Communication | REST and Server-Sent Events (SSE) |
| GitHub integration | GitHub REST API |
| AI provider | OpenAI, model to be selected |
| Orchestration | Python asyncio, agent framework undecided |
| Storage | In-memory review state |
| Testing | Vitest, React Testing Library, pytest, Playwright |
| Tooling | pnpm, uv, ESLint, Prettier, Ruff, GitHub Actions |
| Hosting | Vercel and Railway (tentative) |

**Outside V1** — User accounts, private repositories, persistent storage, message queues, repository indexing, and write access to GitHub.

---

## 2. Repository layout

One repository contains two independently deployable applications.

```text
prism/
├── frontend/          # React client
├── backend/           # FastAPI service and agent orchestration
├── docs/
│   ├── IDEA.md
│   ├── TECH-STACK.md
│   └── DESIGN.md
├── openspec/          # Feature specifications and changes
├── AGENTS.md          # Coding conventions
└── README.md
```

---

## 3. Frontend

**React + Vite + TypeScript**

The client accepts a pull request URL, displays agent progress, and presents the final review with links to the affected lines on GitHub.

- Use React hooks for local review state.
- Build the interface with Tailwind CSS, shadcn/ui, and Lucide React.
- Subscribe to status updates with the browser’s EventSource API.

The review screen is interactive and gets its data from FastAPI. V1 has no identified need for server-side rendering.

---

## 4. Backend

**Python + FastAPI**

FastAPI retrieves the pull request, coordinates agents, and serves progress updates and results. Pydantic validates requests, events, and structured findings.

Keep active reviews and completed reports in memory for a limited time. Start with one backend process so submissions, event streams, and result requests share the same state. A restart discards reviews. Developers can resubmit the PR.

---

## 5. AI and agent orchestration

| Role | Responsibility |
| --- | --- |
| Correctness | Identify logic errors, edge cases, and regressions |
| Architecture | Evaluate maintainability, boundaries, and unnecessary complexity |
| Testing | Identify missing coverage and weak assertions |
| Lead reviewer | Check evidence, resolve conflicts, remove duplicates, and prioritize findings |

The Python orchestrator runs the three specialists concurrently using asyncio. Each specialist can inspect supporting files on demand. The lead reviewer then confirms, revises, or dismisses findings in one pass.

| Proposed tool | Purpose |
| --- | --- |
| `get_pr_diff()` | Inspect the proposed changes |
| `get_repository_tree()` | Locate related files |
| `read_file()` | Read a modified or unchanged file at the reviewed revision |

Each finding includes a file path, line reference, severity, issue, impact, and recommendation. A successful review can return zero findings. Flag incomplete reviews when a specialist fails.

---

## 6. API and real-time communication

**REST + Server-Sent Events**

```mermaid
sequenceDiagram
    participant UI as React client
    participant API as FastAPI
    participant Agents as Review team
    UI->>API: Submit public PR URL
    API-->>UI: Return review ID
    UI->>API: Subscribe to review events
    API->>Agents: Start review with GitHub context
    loop During review
        Agents-->>API: Report agent status
        API-->>UI: Stream status via SSE
    end
    Agents-->>API: Return validated report
    API-->>UI: Signal completion
    UI->>API: Request final report
    API-->>UI: Return findings and GitHub links
```

The client receives queued, reviewing, completed, or failed statuses. On connection or reconnection, send the current status before further updates. Show findings only after validation.

---

## 7. Testing and tooling

| Purpose | Proposed tools |
| --- | --- |
| Frontend unit and component tests | Vitest, React Testing Library |
| API and orchestration tests | pytest |
| End-to-end review flow | Playwright |
| Package management | pnpm for TypeScript, uv for Python |
| Linting and formatting | ESLint, Prettier, Ruff |
| Continuous integration | GitHub Actions |

Use simulated GitHub and model responses in routine tests. Evaluate review quality separately using sample PRs with known issues and clean PRs. Track missed issues, false positives, review time, and cost.

---

## 8. Deployment and environments

| Service | Proposed provider |
| --- | --- |
| Frontend | Vercel |
| Backend | Railway (tentative) |
| Model inference | OpenAI API |

Keep API credentials in backend environment variables. Verify that the deployed service supports long-running reviews and streams status updates promptly.

---

## Decisions pending

- [ ] Choose an agent framework or implement the workflow directly in Python.
- [ ] Select a model using sample review quality, latency, and cost.
- [ ] Set limits for PR size, file reads, tokens, and execution time.
- [ ] Define rate limits and concurrent review limits for public access.
- [ ] Choose how long completed reports remain available.
- [ ] Confirm hosting after testing cold starts and SSE delivery.
