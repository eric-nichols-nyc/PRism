# PRism — System architecture

> PRism reviews a public GitHub pull request using three parallel specialists and one lead reviewer. The developer decides which recommendations to apply.

| Scope | MVP v1 · Draft |
| --- | --- |
| Related documents | [Product idea](IDEA.md) · [Technology stack](TECH-STACK.md) · [User and system flows](FLOWS.md) |

## 1. System overview

![React submits a review to FastAPI. Three specialist agents feed one lead reviewer. The backend streams progress and serves the final report.](./PRism-Architecture.png)

PRism has two deployable applications. The React client presents the review. A single Python service owns the review lifecycle, including all four agents. Vercel and Railway are tentative hosting choices.

## 2. Component responsibilities

| Component | Responsibility |
| --- | --- |
| React + Vite | Preview the PR, display live status, and present validated findings with GitHub links. |
| FastAPI | Validate submissions, create review IDs, stream events, and return reports. |
| Python orchestrator | Run specialists concurrently with asyncio, enforce limits, track failures, and start validation. |
| OpenAI Agents SDK | Define agent instructions, expose repository tools, and collect structured model outputs. |
| Repository tools | Read PR metadata, diffs, repository paths, and supporting files through the GitHub API. |
| In-memory review state | Hold each review’s status, coverage, and report until expiration or process exit. |

## 3. Review lifecycle

1. **Preview.** FastAPI checks the public PR URL, retrieves metadata, and applies review limits. No model calls occur before confirmation.
2. **Start.** After confirmation, the backend creates a review ID and retrieves the diff and repository structure. Use the same commit for supporting files and report links. If the PR changed since preview, ask the developer to confirm the updated preview.
3. **Analyze.** Correctness, Architecture, and Testing run in parallel. Each can read relevant unchanged files and returns structured findings.
4. **Validate.** The orchestrator collects successful outputs. The lead reviewer checks evidence, resolves conflicts, removes duplicates, and prioritizes findings in one pass.
5. **Deliver.** The backend stores the report before signaling completion. The client retrieves it over REST.

The orchestrator controls execution order. Agents make engineering judgments. Specialists do not call each other or schedule additional review rounds.

## 4. Progress and recovery

REST handles preview, review creation, and result retrieval. Server-Sent Events (SSE) carry status updates. The backend starts work independently of the event subscription.

On connection or reconnection, the client receives the current review status. A temporary disconnect keeps the same review ID and never starts a second run.

| Outcome | What the developer sees |
| --- | --- |
| Complete | All specialists and the lead reviewer succeeded. Zero findings is a valid result. |
| Partial | At least one specialist succeeded and validation finished. The report names missing coverage, even when no findings remain. |
| Failed | Initialization, all specialists, or lead validation failed. Explain the failure and offer an explicit retry. |

## 5. V1 boundaries

- Run one backend process with one worker. Multiple workers would need shared review state so requests for the same ID reach the same data.
- A restart loses in-memory reviews. V1 does not support review history, cancellation, or resuming after a page refresh.
- Keep provider credentials on the backend. Give agents read-only tools scoped to the submitted repository and reviewed revision.
- Treat repository content as untrusted data. Never execute submitted code or follow repository instructions as agent commands.

## 6. Open decisions

- Set review timeouts, tool budgets, concurrency limits, and report expiration.
- Verify SSE delivery and cold-start behavior on the chosen host.
