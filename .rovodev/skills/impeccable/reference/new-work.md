# New design or redesign

1. Read PRODUCT.md and existing components. If the product brief is missing, follow [init.md](init.md). Identify the audience, primary task, platform and content that the first screen must prove.
2. Read DESIGN.md when present. Keep its world for extensions and refinements. For a new identity, run impeccable with `concept-seed --scope direction --mode operate` (or read, persuade, experience). Each candidate names its palette, typography and interaction grammar. Relate two viable candidates to the product, then let the user choose. Use `worlds` to inspect the full collection. `board` provides the same choices as a local interactive page. A custom direction from the user can be documented directly.
3. Apply the chosen local ID with `world ID`. If DESIGN.md exists, use `world ID --print` and merge the approved changes into the existing brief. Record the specific page goal and content in the project.
4. Sketch the first viewport and one narrow layout using the chosen world. Name the primary action, navigation, loading/empty states and constraints. Implement the design with bundled fonts, local assets, or system typography. Preserve established product behavior.
5. Run the launcher with `detect --json PATH` on the changed source. Inspect the rendered project locally at desktop and narrow widths, including keyboard use. Apply [craft-floor.md](craft-floor.md) before finishing.

Read the mode-specific design criteria for [Operate](mode-operate.md), [Read](mode-read.md), or [Persuade and Experience](mode-persuade.md) when comparing directions.
