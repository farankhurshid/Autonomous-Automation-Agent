# QA Agent

A Claude Code agent for **manual** test execution on web, Android and iOS. You give it test cases plus the environment and platforms to run them on; it loads them into a shared tracker, creates one run per platform, carries out web cases in Chrome through Playwright (the tester logs in and confirms every result), guides testers through mobile cases and reports the results.

- **How to use it:** [WHITEPAPER.md](WHITEPAPER.md)
- **The agent's workflow and data model:** [CLAUDE.md](CLAUDE.md)
- **Tracker page:** https://claude.ai/artifact/SyUQ3yfSyuhiep1fwmtxrH (source in [tracker/](tracker/))

## Layout

| Folder | Contents |
|---|---|
| `agent/` | `import-cases.js`: turns .xlsx, .csv, .tsv or .json test cases into tracker data (no dependencies, Node 18+) |
| `tracker/` | The tracker page |
| `knowledge-base/` | Reference for the Najm DA product under test: roles, flows, environments, test data |
| `dashboard/`, `mobile-dashboard/` | Earlier Najm DA test case catalogs and dashboards |
| `reports/` | Execution reports |
| `.mcp.json` | The Playwright MCP server the agent uses to drive Chrome on web runs |
| `evidence/` | Screenshots from web runs (local only, git-ignored) |
| `automation/` | WebdriverIO + Appium automation for the Najm DA HHD app (not used by the manual workflow) |

## Getting started

1. Install [Claude Code](https://claude.com/claude-code), Node.js 18 or later, and Google Chrome.
2. Clone this repo and open the folder in Claude Code. When asked, allow the project's **playwright** MCP server.
3. Ask the tracker owner to share the tracker with you.
4. Give the agent your test cases, for example: *"Import `Login.xlsx` as the suite Login and run it on UAT on Android and iOS."*

Secrets are never committed. For automation, copy `automation/.env.example` to `automation/.env` and fill it in locally.
