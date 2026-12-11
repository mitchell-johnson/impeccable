# Local CLI contract

Run the installed skill’s launcher with `help` for the complete command list. The checkout entry point is `cli/bin/cli.js`. `install` on the checkout CLI accepts a project, harness directory and optional `--upgrade`. `detect` returns 0 for a clean scan, 2 for findings and 1 for an error. `world ID` writes a new DESIGN.md; `world ID --print` emits JSON without writing it. The loopback board applies the chosen world only after a selection. See [runtime coverage](../offline/README.md).
