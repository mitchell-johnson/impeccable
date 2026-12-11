# Develop this edition

Edit the canonical skill in `skill/` and synchronize its contents to the harnesses in `offline/harnesses.json`, both plugin skills and the workspace custom skill. The detached install copies the canonical tree. The source for the [detector](ENGINE.md) is retained in the Rust workspace.

Run `node offline/check-distributions.mjs` to compare every installed file, and `node --test tests/offline-install.test.mjs` to exercise installation, selection, scans and upgrades.
