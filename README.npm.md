# Impeccable

Design and review a frontend using local playbooks, a catalog of six design worlds, platform guidelines, and Impeccable’s source detector. Copy this checkout to the machine where you work. Node.js 18.19 or later is required. All runtime files are included.

## Install or upgrade

From the checkout, install the skill in your project:

```sh
node offline/install.mjs /path/to/project .agents
```

Use `.agents` for Codex, `.claude` for Claude Code, or another [supported harness directory](offline/harnesses.json). To replace an earlier installation, append `--upgrade`. The installer moves the entire previous skill into the project's `.impeccable/skill-backups/` directory first.

Reload your coding tool. Run `$impeccable init` in Codex or `/impeccable init` in a slash-command harness. Your coding tool and its model must be available locally for an air-gapped conversation. The CLI works independently of a model.

## Start a design from the terminal

Run these from the project directory, using your installed harness path:

```sh
.agents/skills/impeccable/scripts/impeccable init
.agents/skills/impeccable/scripts/impeccable worlds
.agents/skills/impeccable/scripts/impeccable board
```

Fill in PRODUCT.md with the audience, task and constraints. Open the loopback address printed by `board` and choose a world to create DESIGN.md. For a text-only choice use `world field-notes`; `world field-notes --print` prints the seed for an existing design system. The [new design workflow](skill/reference/new-work.md) explains how to carry the world into the actual interface.

Use the same launcher for `context`, `detect --json src/`, `detect --list-rules`, or `guide colorize`. On Windows use `impeccable.cmd`. From a checkout you can also run `node /path/to/checkout/cli/bin/cli.js` with the same arguments. The static detector reports findings with exit code 2, clean scans with 0 and errors with 1.

The [unpacked browser detector](extension/README.md) includes its rule engine for loopback pages and local files.

[Skill and command playbooks](skill/SKILL.md) · [Bundled style guides](skill/reference/offline-guides.md) · [Runtime coverage](offline/README.md) · [Licenses and attribution](NOTICE.md)
