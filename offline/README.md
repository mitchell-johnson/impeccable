# Running offline

Use the installation command at the top of the [README](../README.md). Reload your agent and invoke `$impeccable init` in Codex or `/impeccable init` in a slash-command harness. The installer stages a new project skill directory. It does not register editor plugins, MCP servers or hooks. Invoke the installed launcher explicitly to scan files.

The [guide index](../skill/reference/offline-guides.md) covers the eight platform references, the DESIGN.md schema and frontend-design. Impeccable’s own command and craft playbooks ship alongside it. The markdown retains upstream citations for provenance and further reading. Apple’s HIG PDF and third-party sites cited by these authors are outside the licensed guide bundle.

Each installation uses one bundled engine (macOS or Linux, arm64 or x64, or Windows x64 including Windows on ARM emulation). Once the checkout and Node.js are present, installation is local. The installed skill launcher and detector require no Node runtime. Open a terminal at the project root and run `.agents/skills/impeccable/scripts/impeccable detect --list-rules` to inspect the rules.

The offline launcher selects the local engine and disables the direction-roll service, telemetry, update and staleness checks. Direction generation uses the engine's grounded fallback. The production world catalog, its licensed art, account services, shared decisions and hosted image generation are unavailable offline. The public repository contains test fixtures for the catalog. They are not the production collection. Browser workflows need a local browser, local project dependencies and a loopback-enabled environment. A coding agent that calls a hosted model still needs connectivity. Choose a local agent/model for air-gapped conversations.
