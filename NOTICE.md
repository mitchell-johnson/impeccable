# Third-Party Notices

This project includes content derived from third-party work, used under the terms of its original license.

## Platform Design Skills

The `skill/reference/ios.md` and `skill/reference/android.md` platform reference files are distilled from ehmo's `platform-design-skills` (Apple Human Interface Guidelines and Material Design 3 rules), rewritten in Impeccable's voice.

**Original work:** https://github.com/ehmo/platform-design-skills
**Original license:** MIT
**Author:** ehmo

## Fonts in the browser extension

The browser extension ships three fonts under `extension/fonts/`, each with its licence text beside it.

**Albert Sans** (`albertsans.ttf`)
**Original work:** https://github.com/usted/Albert-Sans
**Original license:** SIL Open Font License 1.1 (`albertsans-OFL.txt`)
**Copyright:** 2021 The Albert Sans Project Authors

**Alumni Sans** (`alumnisans.ttf`)
**Original work:** https://github.com/googlefonts/alumni
**Original license:** SIL Open Font License 1.1 (`alumnisans-OFL.txt`)
**Copyright:** 2015 The Alumni Sans Project Authors

**JetBrains Mono** (`jetbrainsmono.ttf`)
**Original work:** https://github.com/JetBrains/JetBrainsMono
**Original license:** SIL Open Font License 1.1 (`jetbrainsmono-OFL.txt`)
**Copyright:** 2020 The JetBrains Mono Project Authors

## Consent rules in the browser extension

The browser extension's journeys answer cookie and consent banners with DuckDuckGo's autoconsent: its engine and rule set, unmodified, ship in `extension/walks/consent-rules.js` behind a small bridge of our own.

**Original work:** https://github.com/duckduckgo/autoconsent (its `dist/autoconsent.playwright.js` and `rules/compact-rules.json`, at the version named on the first line of `consent-rules.js`)
**Original license:** Mozilla Public License 2.0, https://mozilla.org/MPL/2.0/ (the whole of `consent-rules.js`, our bridge included; the rest of this repository is Apache-2.0)
**Copyright:** DuckDuckGo, Inc.

## Bundled offline references

The `scripts/data/guides` directory in each skill contains copies from these pinned source repositories. Each distribution retains the corresponding license. Platform and frontend-design entry files use the name `guide.md` to keep agent loaders from registering nested skills. Platform usage notes and their internal filenames are adapted accordingly.

- All eight platform guide directories from ehmo/platform-design-skills, revision `38dad6e1e3c7f0c430a87903b3237f52922e0f4c`, MIT. [Source](https://github.com/ehmo/platform-design-skills/tree/38dad6e1e3c7f0c430a87903b3237f52922e0f4c/skills)
- The DESIGN.md specification from google-labs-code/design.md, revision `326ec860e51fce0241ce4d750df0fe880a374759`, Apache-2.0. [Source](https://github.com/google-labs-code/design.md/blob/326ec860e51fce0241ce4d750df0fe880a374759/docs/spec.md)
- Anthropic's frontend-design skill, revision `c82f95bc9d46711013adb11f692bcd915f559ce0`, Apache-2.0. [Source](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design)

The offline engines are unmodified Impeccable engine-v0.1.35 release assets. The installer checks each against the release digest recorded in the Impeccable source repository. [Release](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.35)
