# What we're building

Prism is a multi-agent, AI-powered code review application that helps developers identify potential issues and improve code quality in GitHub pull requests.Using specialized agents

## Core feature 1: Github pull request submissions

- A developer submits a GitHub pull request URL.
- PRism retrieves the repo structure
- PRism retrieves the PR

## Core feature 2: Parallel multi-agent code review

- Specialized AI agents review the pull request simultaneously.
- Each agent evaluates proposed changes according to its area of expertise.
- Agents independently inspect modified and unmodified repository files to understand dependencies, existing patterns, and potential impacts.
- Each agent produces structured findings, including the issue, severity, code location, and recommended solution.

## Core feature 3: Real-time review activity

- Developers can monitor the overall review progress in real time.
- Each agent displays its current status (queued, reviewing, completed, or failed).

## Core feature 4: Agent Collaboration and validation

- A lead reviewer agent collects all findings from specialist agents.
- The lead reviewer evaluates each Finding against the code and the repo context.
- The lead reviewer identifies duplicate, conflicting, or unsupported findings.
- Findings are confirmed, revised, or dismissed before inclusion in the final review.

## Core feature 5: Consolidated review recommendations

- Developers receive a unified review containing all validated findings.
- Findings are prioritized by severity (critical, high, medium, low).
- Each finding includes a description, potential impact, affected code location, and recommended solution.
- Suggested code changes can be copied when available.
- A summary highlights the most significant concerns and overall review outcome.

## Out of scope for V1

- Private repositories and user authentication.
- Automatic code modifications, commits, or merges.
- Interactive code diff viewer.
- Direct agent-to-agent communication.
- Persistent review history.
- Posting review comments to GitHub.

## End Resut

A developer submits a public GitHub PR, watches three specialized agents independently review the code, and receives a consolidated, validated report from a lead reviewer.