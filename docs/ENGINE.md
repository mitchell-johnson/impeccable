# Local detector and design tools

The launcher runs the trusted module under `skill/scripts/runtime/file-tools.wasm` with Node’s WASI host. The project directory and bundled skill are its only preopened directories. It receives no network sockets, process launcher or inherited environment. The crate's dispatch table lists its file-based tools. The browser extension uses its own bundled snapshot and detector.

With cached build dependencies, Rust and the wasm32-wasip1 target available, rebuild using `cargo build --locked --offline --release --target wasm32-wasip1 -p impeccable-local-tools`. Copy `target/wasm32-wasip1/release/impeccable-local-tools.wasm` to `skill/scripts/runtime/file-tools.wasm`, synchronize the skill distributions, and run the offline installation tests. Installed users need only the shipped module and Node.js.
