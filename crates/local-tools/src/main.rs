//! File-based design verification for the portable CLI.
use impeccable_common::Io;
fn main() {
    let args: Vec<_> = std::env::args().skip(1).collect();
    let mut io = Io::stdio();
    let (verb, rest) = args.split_first().expect("a tool name is required");
    let code = match verb.as_str() {
        "hook" | "hook-before-edit" => {
            let html = impeccable_html::StaticHtmlEngine { static_rule_pack: None };
            if verb == "hook" { impeccable_hook::run_hook(rest, &mut io, &html) }
            else { impeccable_hook::run_hook_before_edit(rest, &mut io, &html) }
        }
        "detect" => {
            let html = impeccable_html::StaticHtmlEngine { static_rule_pack: None };
            impeccable_detect::cli::run_detect(rest, &mut io, &impeccable_detect::Engines { html: &html, url: None })
        }
        "palette" => impeccable_context::run_palette(rest, &mut io),
        "surface-brief" => impeccable_context::run_surface_brief(rest, &mut io),
        "critique-storage" => impeccable_context::run_critique_storage(rest, &mut io),
        "audit-storage" => impeccable_context::run_audit_storage(rest, &mut io),
        "design-compact" => impeccable_context::run_design_compact(rest, &mut io),
        "design-lookup" => impeccable_context::run_design_lookup(rest, &mut io),
        "component-review" => impeccable_context::component_review::run(rest, &mut io),
        "detect-csp" => impeccable_context::run_detect_csp(rest, &mut io),
        "font-match" => impeccable_comp_verbs::run_font_match(rest, &mut io, &mut impeccable_comp_verbs::font_match::NoRenderer),
        "comp-spec" => impeccable_comp_verbs::run_comp_spec(rest, &mut io),
        "comp-diff" => impeccable_comp_verbs::run_comp_diff(rest, &mut io),
        "build-phase" => impeccable_comp_verbs::run_build_phase(rest, &mut io, &|html| {
            impeccable_core::checks::css_scan::scan_css_text_for_organic_clip_path(html)
                .into_iter().map(|finding| (finding.selector, finding.snippet)).collect()
        }),
        _ => { eprintln!("Unknown file-based design tool"); 1 }
    };
    std::process::exit(code);
}
