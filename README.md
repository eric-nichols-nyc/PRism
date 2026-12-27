# PRism

The React and TypeScript app lives in `frontend/`. The FastAPI app lives in
`backend/`. Run commands from the repository root.

## Project documentation

- [Product scope](docs/IDEA.md), [user flows](docs/USER_FLOWS.md), and [design direction](docs/DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md), [system flows](docs/SYSTEM_FLOWS.md), and [technology stack](docs/TECH-STACK.md)
- [API conventions and proposed review endpoints](docs/API-CONTRACT.md)
- [MVP roadmap and acceptance criteria](docs/ROADMAP.md)

## Local development

Use Node.js 24, pnpm, Python 3.12, and uv. If you use nvm, run `nvm use`
to select the Node version in `.nvmrc`. The root `package.json` pins the pnpm
version. If pnpm is missing, run `corepack enable pnpm` with Node.js 24 active.

```sh
pnpm install --frozen-lockfile
uv sync --directory backend --locked
pnpm run dev
```

Open [PRism](http://localhost:5173/). You can type and edit a public GitHub
pull request URL. Preview is currently unavailable, so the URL stays on the
page and no request is sent. Press Ctrl+C to stop both servers.

To run just the submission screen, run `pnpm install --frozen-lockfile` and
`pnpm run dev:web`. Open the URL Vite prints. No Python setup is needed.

With both servers running, you can visit
[`GET /api/health`](http://localhost:5173/api/health) and the
[interactive API docs](http://localhost:5173/api/docs) directly.

Vite proxies `/api` to FastAPI at `http://127.0.0.1:8000` during development.
When serving the production build, route `/api` to FastAPI on the same origin.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm run dev:web` | Start Vite only |
| `pnpm run dev:api` | Start FastAPI with automatic reload |
| `pnpm run lint` | Check the frontend with Oxlint and the backend with Ruff |
| `pnpm test` | Run the FastAPI tests with pytest |
| `pnpm run build` | Type-check the frontend and build it into `frontend/dist/` |

## Browser tests

After installing the workspace dependencies, install the Chromium headless shell
once and run the tests from the repository root.

```sh
pnpm --filter frontend exec playwright install chromium --only-shell
pnpm --filter frontend run test:browser
```

Playwright starts and stops its own Vite server on port 4173. The submission
screen tests run without FastAPI or provider keys.

## OpenSpec and Codex

Open the repository root in Codex to use the project skills in `.agents/skills/`.
Select `openspec-explore` to discuss an idea or `openspec-propose` to draft a change.
With the OpenSpec CLI installed, use `openspec list` to see active changes and
`openspec validate --all --strict` to check changes and specs.
