# PRism technology stack

The [README](../README.md) describes the working scaffold. The table below
distinguishes selected V1 technologies from options still under consideration.
See [product scope](IDEA.md) for exclusions and [architecture](ARCHITECTURE.md)
for the review lifecycle.

## Selected technologies

| Area | Choice |
| --- | --- |
| Frontend | React, Vite, TypeScript |
| Backend | Python, FastAPI, Pydantic |
| Integration | GitHub REST API, read-only access to public PRs |
| Agents | OpenAI Agents SDK with Python asyncio orchestration |
| Client communication | REST for requests and reports, Server-Sent Events (SSE) for progress |
| State | In memory, one backend process with one worker |
| Package management | pnpm workspace for JavaScript and TypeScript, uv for Python |
| Linting | Oxlint for the frontend, Ruff for the backend |
| Backend tests | pytest |

Selection does not imply installation. Check the [workspace](../package.json),
[frontend](../frontend/package.json), and [backend](../backend/pyproject.toml)
manifests for installed project dependencies. The scaffold provides a health
check. GitHub access, the Agents SDK, and review features are planned.

## Frontend

React keeps local view state and uses relative `/api` URLs. The developer previews
a PR and confirms the current revision before a review starts. The client follows
progress through SSE and retrieves validated reports over REST. See the
[API contract](API-CONTRACT.md) and [design direction](DESIGN.md).

Tailwind CSS, shadcn/ui, and Lucide React are candidates for the interface.
Decide which libraries to use in the relevant UI change.

## Backend and agent orchestration

FastAPI owns GitHub access, review state, and provider credentials. The OpenAI
Agents SDK defines roles, read-only tools, and structured outputs. Python asyncio
runs Correctness, Architecture, and Testing concurrently and invokes the lead
reviewer once if any specialist succeeds. The backend starts this work on
confirmation even when no client has subscribed.

Agents can inspect the diff, repository tree, and supporting files at the reviewed
revision. The [system flows](SYSTEM_FLOWS.md) describe analysis and validation.
V1 uses no database, message queue, or persistent repository index.

## Learning experiments

The selected stack gives us a starting point for V1. Try alternative Python
HTTP clients, agent instructions, or orchestration strategies in small, isolated
experiments. A disposable comparison can proceed without an OpenSpec proposal.
If the results justify a product or dependency change, capture that decision
in the relevant OpenSpec change before adopting it.

Choose one question and hold the input constant. For example, use the same
sample diff to compare a single reviewer with the specialist team. Inspect
which tools each agent called and what evidence supported each finding.
Compare review quality alongside latency and cost.

Keep live experiments opt-in and separate from the application and routine tests.
Use a small public or synthetic example and set a request or token budget
before calling a model. Keep credentials on the backend and repository access
read-only. Never execute submitted code. In the application, starting a review
still requires a PR preview and explicit confirmation.

## Testing and evaluation

Use simulated GitHub and model responses in routine tests. Cover success,
partial coverage, failure, and reconnection. Vitest, React Testing Library,
Playwright, and GitHub Actions are candidates for frontend, browser, and CI checks.

Evaluate models separately against sample PRs with known issues and clean PRs.
Track missed issues, false positives, latency, and cost.

## Decisions for the relevant OpenSpec changes

- **Ingestion** — PR size thresholds, generated files, and unavailable diff content.
- **Analysis** — Model selection, file and token budgets, timeouts, and internal agent retry policy.
- **Review sessions** — Expiration and handling of duplicate start requests.
- **Public access** — Rate limits and concurrency limits.
- **Hosting** — Vercel and Railway are candidates. Verify cold starts, long-running reviews, and timely SSE delivery through the deployed API route.
