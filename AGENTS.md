# Offline edition

The installed skill lives in `skill/`. Its Node runtime and WebAssembly file ship under `skill/scripts/runtime/`. The checkout CLI uses the same entry point. Keep the provider trees byte-identical. Run `node offline/check-distributions.mjs` and `node --test tests/offline-install.test.mjs` after edits. Preserve source attributions and the vendored license files.

The Rust workspace includes development sources. To rebuild the packaged source detector with a prepared Rust and wasm-bindgen toolchain, see [the engine notes](docs/ENGINE.md). Runtime distribution and tests require only Node.js.
