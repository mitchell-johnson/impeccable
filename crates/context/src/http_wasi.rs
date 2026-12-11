//! The file-only WASI runtime supplies no network handles.
pub fn agent_builder(_: &str) -> ureq::AgentBuilder {
    ureq::AgentBuilder::new().redirects(0)
}
pub fn get_following(
    _: &str,
    _: u32,
    _: impl Fn(ureq::AgentBuilder) -> ureq::AgentBuilder,
) -> Result<ureq::Response, ureq::Error> {
    let response = ureq::Response::new(503, "Unavailable", "File-only runtime").unwrap();
    Err(ureq::Error::Status(503, response))
}
