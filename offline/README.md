# Runtime coverage

Installation, setup, project context, text and browser world selection, guide lookup and source detection run locally. The chooser listens on an ephemeral IPv4 loopback port, serves self-contained cards and requires its per-session URL to apply a selection. Existing DESIGN.md files are preserved.

The portable file tools use Impeccable’s Rust detector, comp analysis, report storage and hook implementations. They run in WebAssembly with project files mounted and no network sockets or child processes provided. Static HTML scans can read linked project stylesheets. Filter by type or layout, or emit JSON, SARIF or GitHub annotations. For a rendered-page scan, use the bundled Chromium extension on a local page.

The launcher also supports local screenshots with an installed Chromium browser. It includes comp-spec, comp-diff, build-phase, font-match, surface briefs, design lookup, critique/audit storage and edit-hook events. Existing compatible hook configurations can invoke the installed launcher. The installer itself leaves project hook configuration to the user. Native-app capture, the previous in-page live variant picker, browser-backed font proof rendering and remote model services are outside this distribution. Use the agent’s local project editing and preview tools for live iterations.

The [installation guide](../README.md) applies to both fresh and existing projects. [Third-party notices](../NOTICE.md) identify the sources of the redistributed guide texts.
