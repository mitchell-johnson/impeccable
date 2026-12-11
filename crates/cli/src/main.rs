//! The checkout's native entry point uses the same local runtime as installed skills.
use std::path::Path;
use std::process::{Command, ExitCode};

fn main() -> ExitCode {
    let cli = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../cli/bin/cli.js");
    match Command::new("node").arg(cli).args(std::env::args_os().skip(1)).status() {
        Ok(status) => ExitCode::from(status.code().unwrap_or(1) as u8),
        Err(error) => {
            eprintln!("Could not start the local Impeccable CLI: {error}");
            ExitCode::FAILURE
        }
    }
}
