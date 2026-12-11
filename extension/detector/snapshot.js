/**
 * Impeccable extension: snapshot.js, the content-script page snapshot producer (measurement only)
 * Copyright (c) 2026 Paul Bakaus
 *
 * GENERATED -- do not edit. Source: browser-bundle/*.js (+ crates/core, crates/wasm for core.js).
 * Rebuild: cargo xtask bundle
 */
(function () {
// `querySelectorAll` for a selector that may pass through open shadow roots
// with ` >>> ` (`topo-card >>> span.lbl`, Playwright-style): the form a
// finding's selector takes inside a shadow tree. Throws on an invalid
// selector, as `querySelectorAll` does. Shared by the in-page bundle, the
// extension's snapshot and overlay pieces, and the URL engine's page scripts.
function __impeccableQueryAll(selector) {
  const parts = selector.split(' >>> ');
  let found = [...document.querySelectorAll(parts[0])];
  for (const part of parts.slice(1)) {
    const next = [];
    for (const host of found) if (host.shadowRoot) next.push(...host.shadowRoot.querySelectorAll(part));
    found = next;
  }
  return found;
}
// --- browser-bundle/15-snapshot.js ---
// The page snapshot producer and the live-page IO the rules cannot do from
// a snapshot. Pure measurement: what the probe in 10-probe.js reads on
// demand, this reads once and serializes, so the WASM core can run where
// the page's Content-Security-Policy keeps WebAssembly out (the extension's
// offscreen document; see crates/core/src/browser/snapshot.rs for the
// consumer and the field contract). Nothing in here decides anything about
// a design: no thresholds, no rule names, no snippet strings.
//
// Exposed as `__impeccableSnapshot`:
//   capture(options)        -> { json, elements, stats } | { error }
//   answer(needs, elements) -> facts for the core (`hitTests` -> `hits`)
//   idOf(el, elements)      -> the element's snapshot id (0 when absent)
//   visualIO(elements)      -> the IO half of the visual-contrast pass
//                              (image loads, canvas pixel reads) over live
//                              Elements, keyed by snapshot id
//   STYLE_PROPS / PSEUDO_PROPS / STATE_PSEUDOS (the capture contract)

// Computed-style properties the rules read. Mirrors STYLE_PROPS in
// crates/core/src/browser/snapshot.rs (cargo xtask bundle checks the two
// lists agree).
const __SNAP_STYLE_PROPS = [
  "animationComposition", "animationDelay", "animationDirection", "animationDuration", "animationFillMode",
  "animationIterationCount", "animationName", "animationPlayState", "animationTimeline", "animationTimingFunction",
  "aspectRatio", "backdropFilter", "backfaceVisibility", "background", "backgroundClip",
  "backgroundColor", "backgroundImage", "backgroundPosition", "backgroundRepeat", "backgroundSize",
  "blockSize", "borderBottomColor", "borderBottomWidth", "borderBottomStyle",
  "borderLeftColor", "borderLeftWidth", "borderLeftStyle", "borderRadius",
  "borderRightColor", "borderRightWidth", "borderRightStyle",
  "borderTopColor", "borderTopWidth", "borderTopStyle", "bottom", "boxShadow",
  "clip", "clip-path", "clipPath", "color", "colorScheme", "contain", "content",
  "contentVisibility", "cssFloat", "cursor", "direction", "display", "filter", "flexWrap", "float",
  "fontFamily", "fontFeatureSettings", "fontSize", "fontStretch",
  "fontStyle", "fontVariant", "fontVariantCaps", "fontWeight", "height",
  "hyphens", "inlineSize", "inset", "insetBlock", "insetBlockEnd",
  "insetBlockStart", "insetInline", "insetInlineEnd", "insetInlineStart",
  "isolation", "left", "letterSpacing", "lineHeight", "marginBottom", "marginLeft",
  "marginRight", "marginTop", "maskImage", "maxHeight", "maxWidth", "minHeight", "minWidth",
  "mixBlendMode", "objectFit", "objectPosition", "opacity", "order", "outline",
  "outlineColor", "outlineOffset", "outlineStyle", "outlineWidth", "overflow",
  "overflowClipMargin", "overflowX", "overflowY", "paddingBottom", "paddingLeft", "paddingRight",
  "paddingTop", "perspective", "pointerEvents", "position", "right", "rotate",
  "scale", "textAlign",
  "textDecoration", "textDecorationLine", "textIndent", "textOverflow",
  "textShadow", "textTransform", "textWrap", "textWrapStyle", "top", "transform", "transitionDuration",
  "transitionProperty", "transitionTimingFunction", "translate", "unicodeBidi",
  "verticalAlign",
  "visibility", "webkitBackgroundClip", "webkitClipPath", "webkitHyphens",
  "webkitLineClamp", "webkitMaskImage", "webkitTextFillColor",
  "webkitTextStrokeColor", "webkitTextStrokeWidth", "whiteSpace", "width", "willChange", "wordBreak",
  "wordSpacing", "zIndex",
];
// `::before` / `::after` properties, recorded where `content` is set.
const __SNAP_PSEUDO_PROPS = [
  "content", "position", "opacity", "display", "width", "height", "top",
  "right", "bottom", "left", "backgroundColor", "backgroundImage",
  "background", "borderRadius", "transform", "visibility", "zIndex",
  "translate", "scale", "rotate", "filter", "fontSize", "maskImage",
];
// Pseudo-class states recorded per element (`el.matches(':name')`), so the
// snapshot selector engine can answer `:checked` / `:disabled` / ... the way
// the live DOM would. Mirrors STATE_PSEUDOS in crates/core/src/browser/selector.rs.
const __SNAP_STATE_PSEUDOS = [
  "hover", "active", "focus", "focus-within", "focus-visible", "target",
  "target-within", "checked", "indeterminate", "disabled", "required",
  "invalid", "user-invalid", "user-valid", "in-range", "out-of-range",
  "placeholder-shown", "default", "open", "autofill", "-webkit-autofill",
  "popover-open", "modal", "fullscreen", "-webkit-full-screen",
  "picture-in-picture", "playing", "buffering", "seeking", "muted",
  "volume-locked",
];
const __SNAP_NS = { "http://www.w3.org/1999/xhtml": 0, "http://www.w3.org/2000/svg": 1, "http://www.w3.org/1998/Math/MathML": 2 };
const __SNAP_DEFAULT_MAX_ELEMENTS = 30000;
const __SNAP_DEFAULT_MAX_BYTES = 48 * 1024 * 1024;

function __snapRect4(r) { return [r.x, r.y, r.width, r.height]; }
function __snapNum(v) { return typeof v === 'number' ? v : null; }

// The client rects of `node`'s own non-blank text nodes (same walk as
// 10-probe.js#__collectTextRects with `deep` off). Each element records only
// its own, so a line that rendered is recorded exactly once in a snapshot.
function __snapTextRects(node, out) {
  for (const child of node.childNodes) {
    if (child.nodeType !== 3) continue;
    if (!(child.textContent || '').trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(child);
    for (const rect of range.getClientRects()) {
      if (rect.width >= 1 && rect.height >= 1) out.push(rect);
    }
    range.detach?.();
  }
  return out;
}

// The prose blocks `straggler` reads, upper-cased as `tagName` is. Mirrors
// STRAGGLER_TAGS in crates/core/src/browser/line_breaks.rs: the capture
// measures the last two words only where the rule will read them.
const __SNAP_LAST_WORD_TAGS = new Set(['P', 'LI', 'DD', 'BLOCKQUOTE', 'FIGCAPTION']);
// renders_no_text in crates/foundation/src/browser/dom.rs, as
// 10-probe.js#__rendersNoText reads it. Copied, not shared: the extension's
// snapshot piece ships without 10-probe.js.
const __SNAP_NO_TEXT_TAGS = new Set(['style', 'script', 'noscript', 'template']);
const __SNAP_NO_CONTAINMENT_DISPLAYS = new Set([
  'inline', 'inline flow', 'contents', 'table-row', 'table-row-group',
  'table-header-group', 'table-footer-group', 'table-column',
  'table-column-group', 'ruby', 'ruby-base', 'ruby-text',
  'ruby-base-container', 'ruby-text-container',
]);
function __snapRendersNoText(el) {
  if (__SNAP_NO_TEXT_TAGS.has(String(el.localName || '').toLowerCase())) return true;
  const cs = getComputedStyle(el);
  if (cs.display === 'none') return true;
  return String(cs.contentVisibility || '').toLowerCase() === 'hidden'
    && !__SNAP_NO_CONTAINMENT_DISPLAYS.has(String(cs.display || '').toLowerCase().trim());
}

// Dom::last_word_rects: the rects of the word before the last and of the
// last word of `el`'s rendered text, each the lowest of that word's client
// rects (a hyphenated word ends on its lower line). The text and the words
// are the ones the Rust side reads (`words` in line_breaks.rs): text nodes
// in document order, skipping subtrees `rendersNoText` says set no text,
// split on white space, soft hyphens and zero-width spaces dropped. A word
// may run across text nodes (`fil<em>ls.</em>`), so a Range spans them.
// `null` when the text holds fewer than two words. The walk runs backward
// from the last text node and stops at the space before the second word, so
// a long block (or each `li` of a nested list) reads only its tail.
function __snapLastWordRects(el, rendersNoText) {
  function* textNodesBackward(node) {
    for (let child = node.lastChild; child; child = child.previousSibling) {
      if (child.nodeType === 3) yield child;
      else if (child.nodeType === 1 && !rendersNoText(child)) yield* textNodesBackward(child);
    }
  }
  // Rust's char::is_whitespace: JS \s less U+FEFF, plus U+0085.
  const space = c => c === '\u0085' || (c !== '\uFEFF' && /\s/.test(c));
  const ink = c => !space(c) && c !== '\u00AD' && c !== '\u200B';
  // [node, offset] of each word's first and last inked character, last
  // word first.
  const words = [];
  let end = null, start = null;
  scan: for (const node of textNodesBackward(el)) {
    const data = node.data;
    for (let i = data.length - 1; i >= 0; i--) {
      const c = data[i];
      if (space(c)) {
        if (end) { words.push([start, end]); end = start = null; if (words.length === 2) break scan; }
      } else if (ink(c)) {
        if (!end) end = [node, i + 1];
        start = [node, i];
      } else if (end) {
        start = [node, i];
      }
    }
  }
  if (end && words.length < 2) words.push([start, end]);
  if (words.length < 2) return null;
  const lowest = ([s, e]) => {
    const range = document.createRange();
    range.setStart(s[0], s[1]);
    range.setEnd(e[0], e[1]);
    let best = null;
    for (const r of range.getClientRects()) {
      if (r.width >= 1 && r.height >= 1 && (!best || r.top >= best.top)) best = r;
    }
    range.detach?.();
    return best;
  };
  const last = lowest(words[0]);
  const before = lowest(words[1]);
  return last && before ? [before, last] : null;
}

// getDirectTextRect(el) over rects already collected: their union, as
// 10-probe.js#direct_text_rect builds it.
function __snapDirectTextRectOf(rects) {
  if (rects.length === 0) return null;
  const left = Math.min(...rects.map(r => r.left));
  const top = Math.min(...rects.map(r => r.top));
  const right = Math.max(...rects.map(r => r.right));
  const bottom = Math.max(...rects.map(r => r.bottom));
  return [left, top, right - left, bottom - top];
}

// ─── Linked stylesheet corpus (JS: injected/index.mjs #709) ────────────────

// JS: injected/index.mjs#pseudoElementHostSelector
function __snapPseudoElementHostSelector(selector) {
  const raw = String(selector || '');
  const legacyNames = new Set(['before', 'after', 'first-letter', 'first-line']);
  const isNameChar = char => /[a-zA-Z0-9_-]/.test(char || '');
  const consumeFunction = (start) => {
    let depth = 0;
    let quote = '';
    for (let i = start; i < raw.length; i += 1) {
      const char = raw[i];
      if (char === '\\') { i += 1; continue; }
      if (quote) { if (char === quote) quote = ''; continue; }
      if (char === '"' || char === "'") { quote = char; continue; }
      if (char === '(') depth += 1;
      if (char === ')' && --depth === 0) return i + 1;
    }
    return raw.length;
  };

  let output = '';
  let found = false;
  for (let i = 0; i < raw.length;) {
    const char = raw[i];
    if (char === '\\') {
      output += raw.slice(i, Math.min(raw.length, i + 2));
      i += 2;
      continue;
    }
    if (char === '"' || char === "'") {
      const quote = char;
      const start = i;
      i += 1;
      while (i < raw.length) {
        if (raw[i] === '\\') { i += 2; continue; }
        const value = raw[i];
        i += 1;
        if (value === quote) break;
      }
      output += raw.slice(start, i);
      continue;
    }
    if (char !== ':') { output += char; i += 1; continue; }

    let end = i + 1;
    let isPseudoElement = false;
    if (raw[end] === ':') {
      end += 1;
      const nameStart = end;
      while (isNameChar(raw[end])) end += 1;
      isPseudoElement = end > nameStart;
    } else {
      const nameStart = end;
      while (isNameChar(raw[end])) end += 1;
      isPseudoElement = legacyNames.has(raw.slice(nameStart, end).toLowerCase());
    }
    if (!isPseudoElement) { output += char; i += 1; continue; }
    if (raw[end] === '(') end = consumeFunction(end);
    found = true;
    if (!output || /[\s>+~,]/.test(output[output.length - 1])) output += '*';
    i = end;
  }
  if (!found) return null;
  return output.trim().replace(/,\s*(?=,|$)/g, '');
}

// JS: injected/index.mjs#selectorNodesForLiveDom
function __snapSelectorNodesForLiveDom(root, selector) {
  const raw = String(selector || '').trim();
  if (!raw) return null;
  const fallback = __snapPseudoElementHostSelector(raw);
  if (fallback == null) {
    // An empty result from a valid full selector is authoritative. In
    // particular, do not broaden inactive :hover/:focus/:not() rules to
    // their host element by stripping pseudo-classes.
    try { return Array.from(root.querySelectorAll(raw)); }
    catch { return null; }
  }
  // Resolve pseudo-elements to their originating live elements. An attached
  // pseudo-element (`.card::before`) belongs to the element before it, while
  // a hostless pseudo-element after a combinator (`main > ::before`) belongs
  // to a matching element at that position (`main > *`).
  if (!fallback || /^[,\s]*$/.test(fallback)) return null;
  try { return Array.from(root.querySelectorAll(fallback)); }
  catch { return null; }
}

let __snapContainerProbeSequence = 0;

function __snapIsContainerCssRule(rule) {
  return rule?.constructor?.name === 'CSSContainerRule'
    || /^\s*@container\b/i.test(rule?.cssText || '');
}

function __snapStyleRuleAppliesToLiveMatches(rule, matches) {
  const style = rule?.style;
  if (!style || !matches?.length || typeof getComputedStyle !== 'function') return false;
  const sequence = ++__snapContainerProbeSequence;
  const property = `--impeccable-container-probe-${sequence}-${Math.random().toString(36).slice(2)}`;
  const value = `impeccable-container-active-${sequence}`;
  const previousValue = style.getPropertyValue(property);
  const previousPriority = style.getPropertyPriority(property);
  try { style.setProperty(property, value, 'important'); }
  catch { return false; }

  const pseudoElements = [...new Set(
    String(rule.selectorText || '').match(/::[a-zA-Z-]+(?:\([^)]*\))?/g) || [],
  )];
  try {
    return matches.some(el => [null, ...pseudoElements].some(pseudo => {
      try {
        const computed = pseudo ? getComputedStyle(el, pseudo) : getComputedStyle(el);
        return computed.getPropertyValue(property).trim() === value;
      } catch { return false; }
    }));
  } finally {
    if (previousValue) style.setProperty(property, previousValue, previousPriority);
    else style.removeProperty(property);
  }
}

// Dom::text_wrap_pretty_supported (crates/foundation/src/browser/dom.rs):
// null where CSS.supports is missing, and the consumer then trusts the
// computed style.
function __snapTextWrapPrettySupported() {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return null;
  try { return CSS.supports('text-wrap', 'pretty') || CSS.supports('text-wrap-style', 'pretty'); }
  catch { return null; }
}

// Dom::document_font_faces (crates/foundation/src/browser/dom.rs): each
// face in document.fonts as [family, status], quotes stripped, one entry per
// distinct pair. null where the FontFaceSet cannot be read.
function __snapFontFaces() {
  try {
    if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.forEach !== 'function') return null;
    const seen = new Set();
    const out = [];
    document.fonts.forEach((face) => {
      if (out.length >= 512) return;
      const family = String(face.family || '').trim().replace(/^['"]|['"]$/g, '');
      const status = String(face.status || '');
      const key = family + '\u0000' + status;
      if (!family || seen.has(key)) return;
      seen.add(key);
      out.push([family, status]);
    });
    return out;
  } catch { return null; }
}

// Dom::rendered_faces (crates/foundation/src/browser/dom.rs): for each
// face that heads the font-family of an element holding text, whether the
// browser draws text in it at all, installed or loaded: a canvas measures a
// probe string in "<face>", <generic> against <generic> alone for three
// generics, and any difference means the face is drawn. Synchronous, so a
// webfont still loading reads as not drawn (document.fonts says loading).
// null where no 2D canvas is available.
function __snapRenderedFaces() {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || typeof ctx.measureText !== 'function') return null;
    const generic = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong', '-apple-system', 'blinkmacsystemfont']);
    const faces = [];
    const seen = new Set();
    const walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let steps = 0;
    for (let node = walker.nextNode(); node && steps < 5000 && faces.length < 40; node = walker.nextNode()) {
      steps++;
      if (!node.nodeValue || !node.nodeValue.trim() || !node.parentElement) continue;
      const stack = getComputedStyle(node.parentElement).fontFamily || '';
      const first = stack.split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '')).find((f) => f && !generic.has(f.toLowerCase()));
      if (!first || seen.has(first.toLowerCase())) continue;
      seen.add(first.toLowerCase());
      faces.push(first);
    }
    const probe = 'mmmmmmmmmmlliiWW@#0123456789';
    const width = (font) => { ctx.font = font; return ctx.measureText(probe).width; };
    return faces.map((face) => {
      const quoted = '"' + face.replace(/["\\]/g, '') + '"';
      const drawn = ['monospace', 'serif', 'sans-serif'].some((g) => width('72px ' + quoted + ', ' + g) !== width('72px ' + g));
      return [face, drawn];
    });
  } catch { return null; }
}

function __snapConditionalCssRuleIsActive(rule) {
  const type = Number(rule?.type);
  const constructorName = rule?.constructor?.name || '';
  if (constructorName === 'CSSMediaRule' || type === 4) {
    const condition = rule.conditionText || rule.media?.mediaText || '';
    if (!condition || typeof matchMedia !== 'function') return true;
    try { return matchMedia(condition).matches; }
    catch { return true; }
  }
  if (constructorName === 'CSSSupportsRule' || type === 12) {
    const condition = rule.conditionText || '';
    if (!condition || typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return true;
    try { return CSS.supports(condition); }
    catch { return true; }
  }
  return true;
}

function __snapSplitCssCommaList(value) {
  const parts = [];
  let current = '';
  let quote = '';
  let escaped = false;
  for (const char of String(value || '')) {
    if (escaped) { current += char; escaped = false; continue; }
    if (char === '\\') { current += char; escaped = true; continue; }
    if (quote) { current += char; if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; current += char; continue; }
    if (char === ',') { parts.push(current); current = ''; continue; }
    current += char;
  }
  parts.push(current);
  return parts;
}

function __snapNormalizeAnimationName(value) {
  const name = String(value || '').trim();
  if (name.length >= 2 && name[0] === name[name.length - 1] && (name[0] === '"' || name[0] === "'")) {
    return name.slice(1, -1);
  }
  return name;
}

function __snapAnimationNamesDeclaredByRule(rule) {
  const style = rule?.style;
  if (!style) return [];
  let value = '';
  try {
    value = style.animationName
      || style.getPropertyValue?.('animation-name')
      || style.webkitAnimationName
      || style.getPropertyValue?.('-webkit-animation-name')
      || '';
  } catch { return []; }
  return __snapSplitCssCommaList(value)
    .map(__snapNormalizeAnimationName)
    .filter(name => name && name.toLowerCase() !== 'none');
}

function __snapKeyframesRuleName(rule, cssText) {
  const constructorName = rule?.constructor?.name || '';
  const type = Number(rule?.type);
  const isKeyframes = constructorName === 'CSSKeyframesRule'
    || constructorName === 'WebKitCSSKeyframesRule'
    || type === 7
    || /^\s*@(?:-webkit-)?keyframes\b/i.test(cssText);
  if (!isKeyframes) return '';
  const match = String(cssText || '').match(/^\s*@(?:-webkit-)?keyframes\s+([^\s{]+)/i);
  return __snapNormalizeAnimationName(rule?.name || match?.[1] || '');
}

function __snapCssPropertyName(property) {
  if (property.startsWith('--')) return property;
  return property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

function __snapResolvedAnimationKeyframes(candidateNames) {
  if (typeof document.getAnimations !== 'function') return null;
  let animations;
  try { animations = document.getAnimations(); }
  catch { return null; }

  const resolved = new Map();
  const metadata = new Set(['offset', 'computedOffset', 'easing', 'composite']);
  for (const animation of animations) {
    const name = __snapNormalizeAnimationName(animation?.animationName || '');
    if (!name || !candidateNames.has(name) || resolved.has(name)) continue;
    let frames;
    try { frames = animation.effect?.getKeyframes?.() || []; }
    catch { continue; }
    const blocks = [];
    for (const frame of frames) {
      const rawOffset = Number.isFinite(frame.computedOffset) ? frame.computedOffset : frame.offset;
      if (!Number.isFinite(rawOffset)) continue;
      const offset = Math.round(rawOffset * 1000000) / 10000;
      const declarations = Object.entries(frame)
        .filter(([property, value]) => !metadata.has(property) && value != null && value !== '')
        .map(([property, value]) => `${__snapCssPropertyName(property)}: ${value};`);
      const easing = String(frame.easing || '').trim();
      if (easing && easing.toLowerCase() !== 'linear') {
        declarations.push(`animation-timing-function: ${easing};`);
      }
      if (declarations.length === 0) continue;
      blocks.push(`${offset}% { ${declarations.join(' ')} }`);
    }
    if (blocks.length > 0) resolved.set(name, `@keyframes ${name} { ${blocks.join(' ')} }`);
  }
  return resolved;
}

// Read CSS that is absent from document.outerHTML. Inline <style> blocks are
// already present in the HTML pattern corpus, so limit this walk to linked
// stylesheets. Flatten grouping rules so each declaration keeps its selector,
// and admit only selector rules that target the live DOM. That prevents
// unused utilities from feeding both selector-scoped and page-level checks.
// Same-origin CSS and readable CORS sheets participate; browser security
// exceptions for cross-origin sheets are expected and skipped.
// JS: injected/index.mjs#linkedStylesheetText
function __snapLinkedStylesheetText() {
  const parts = [];
  const seen = new Set();
  const animationNames = new Set();
  const keyframeCandidates = new Map();
  const appendRules = (rules, requiresAppliedMatch = false) => {
    for (const rule of rules) {
      if (rule.styleSheet) { appendSheet(rule.styleSheet); continue; }
      const cssText = rule.cssText || '';
      if (rule.selectorText) {
        const matches = __snapSelectorNodesForLiveDom(document, rule.selectorText);
        // Only declarations with a resolvable live host enter the corpus.
        // Unresolvable selectors are uncertain, not evidence that a pattern
        // rendered, and retaining them would leak unused CSS into findings.
        if (
          matches?.length > 0
          && (!requiresAppliedMatch || __snapStyleRuleAppliesToLiveMatches(rule, matches))
        ) {
          parts.push(cssText);
          for (const name of __snapAnimationNamesDeclaredByRule(rule)) animationNames.add(name);
        }
        continue;
      }
      let nested = [];
      let hasNestedRules = false;
      try {
        const ruleList = rule.cssRules;
        hasNestedRules = ruleList != null;
        nested = Array.from(ruleList || []);
      } catch { continue; }
      const keyframesName = __snapKeyframesRuleName(rule, cssText);
      if (keyframesName) {
        // Keyframes do not merge: when a name is defined more than once, the
        // later effective definition replaces the earlier one.
        keyframeCandidates.set(keyframesName, { name: keyframesName, cssText });
        continue;
      }
      if (hasNestedRules) {
        if (!__snapConditionalCssRuleIsActive(rule)) continue;
        appendRules(nested, requiresAppliedMatch || __snapIsContainerCssRule(rule));
        continue;
      }
      // Other selector-less leaf at-rules cannot be tied to a rendered node.
    }
  };
  const appendSheet = (sheet) => {
    if (!sheet || seen.has(sheet)) return;
    seen.add(sheet);
    let rules;
    try { rules = Array.from(sheet.cssRules || sheet.rules || []); }
    catch { return; }
    appendRules(rules);
  };
  let sheets;
  try { sheets = Array.from(document.styleSheets || []); }
  catch { return ''; }
  for (const sheet of sheets) {
    const owner = sheet.ownerNode;
    if (owner?.tagName?.toLowerCase() !== 'link') continue;
    if (!/\bstylesheet\b/i.test(owner.getAttribute?.('rel') || '')) continue;
    appendSheet(sheet);
  }
  // Motion checks need the effective body of a live animation's keyframes.
  // Let the browser resolve duplicate names across source order, imports,
  // conditional groups, and cascade layers, then serialize those computed
  // frames back into the pattern corpus. Browsers also make container-nested
  // keyframes globally available, so lexical grouping is not a reliable
  // activity signal. When the Web Animations API is unavailable, fall back to
  // the last source-order definition referenced by a retained linked rule.
  const resolvedKeyframes = __snapResolvedAnimationKeyframes(new Set(keyframeCandidates.keys()));
  if (resolvedKeyframes) {
    parts.push(...resolvedKeyframes.values());
  } else {
    for (const candidate of keyframeCandidates.values()) {
      if (!animationNames.has(candidate.name)) continue;
      parts.push(candidate.cssText);
    }
  }
  return parts.join('\n');
}

// Every @keyframes rule, in document.styleSheets order (nested rules walked
// breadth-first like 10-probe.js keyframes()); first rule per name wins.
// `keysOut`, when given, receives `[name, [keyText, ...]]` per rule, one
// selector per recorded frame, so a reader knows which offsets each frame
// sets.
function __snapKeyframes(keysOut) {
  const out = [];
  const seen = new Set();
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules || sheet.rules; } catch { continue; }
    if (!rules) continue;
    const stack = [...rules];
    while (stack.length) {
      const rule = stack.shift();
      if (rule.cssRules && rule.type !== 7) { stack.push(...rule.cssRules); continue; }
      if (rule.type !== 7 || seen.has(rule.name)) continue;
      seen.add(rule.name);
      const frames = [];
      const keys = [];
      for (const frame of rule.cssRules || []) {
        const fs = frame.style;
        if (!fs) continue;
        const decls = [];
        for (let i = 0; i < fs.length; i++) {
          const prop = fs[i];
          decls.push([prop, fs.getPropertyValue(prop)]);
        }
        frames.push(decls);
        keys.push(String(frame.keyText || ''));
      }
      out.push([rule.name, frames]);
      if (keysOut) keysOut.push([rule.name, keys]);
    }
  }
  return out;
}

// The properties every running animation and transition animates, per
// target element id: `getAnimations()` entries that are running or still
// pending, on an element rather than a pseudo-element. The document's list
// leaves out targets inside shadow trees, so each captured shadow root adds
// its own. `null` when the Web Animations API is missing or throws, which the
// core reads as unknown.
function __snapRunningAnimations(ids, shadowRoots = []) {
  if (typeof document.getAnimations !== 'function') return null;
  let animations;
  try {
    animations = document.getAnimations();
    for (const root of shadowRoots) {
      if (typeof root.getAnimations === 'function') animations = animations.concat(root.getAnimations());
    }
  }
  catch { return null; }
  const metadata = new Set(['offset', 'computedOffset', 'easing', 'composite']);
  const out = new Map();
  for (const animation of animations) {
    let effect;
    try {
      if (animation.playState !== 'running' && !animation.pending) continue;
      effect = animation.effect;
    } catch { continue; }
    if (!effect || effect.pseudoElement) continue;
    const id = ids.get(effect.target);
    if (!id) continue;
    let props = out.get(id);
    if (!props) { props = []; out.set(id, props); }
    const add = (property) => {
      const name = __snapCssPropertyName(String(property));
      if (name && !props.includes(name)) props.push(name);
    };
    if (typeof animation.transitionProperty === 'string') add(animation.transitionProperty);
    let frames = [];
    try { frames = effect.getKeyframes?.() || []; }
    catch { frames = []; }
    for (const frame of frames) {
      for (const property of Object.keys(frame)) {
        if (!metadata.has(property)) add(property);
      }
    }
  }
  return out;
}

// Which recorded pseudo-class states each element carries: one query per
// state (cheap), instead of N x states `matches` calls. A document query
// does not reach into shadow trees, so each captured shadow root is asked
// too: a disabled or checked control inside a web component has its state.
function __snapStates(ids, shadowRoots = []) {
  const states = new Map();
  const scopes = [document, ...shadowRoots];
  const record = (selector, name) => {
    for (const scope of scopes) {
      let list;
      try { list = scope.querySelectorAll(selector); } catch { return; }
      for (const el of list) {
        const id = ids.get(el);
        if (!id) continue;
        let arr = states.get(id);
        if (!arr) { arr = []; states.set(id, arr); }
        arr.push(name);
      }
    }
  };
  for (const name of __SNAP_STATE_PSEUDOS) record(':' + name, name);
  // Custom elements without a definition (`:defined` is the common case;
  // record its complement). An engine without `:defined` throws, and the
  // state is not recorded.
  record(':not(:defined)', 'undefined');
  return states;
}

// The drawable IO both adapters share: fetch an image for sampling (the
// 800ms budget and the CORS opt-in for cross-origin URLs are load policy,
// not rule logic), draw a drawable to a cached canvas, read one pixel.
function __createDrawableIO() {
  const images = new Map();      // src -> Promise<Image|null>
  const rasters = new WeakMap(); // drawable -> { ctx, plan } | { ctx: null, error }
  return {
    loadImageEl(src) {
      if (!src) return Promise.resolve(null);
      if (images.has(src)) return images.get(src);
      const promise = new Promise(resolve => {
        const img = new Image();
        let settled = false;
        const finish = value => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(value);
        };
        const timer = setTimeout(() => finish(null), 800);
        try {
          const absolute = new URL(src, location.href);
          if (absolute.origin !== location.origin && absolute.protocol !== 'data:' && absolute.protocol !== 'blob:') {
            img.crossOrigin = 'anonymous';
          }
        } catch {
          // Let the browser resolve unusual URLs itself.
        }
        img.onload = () => finish(img);
        img.onerror = () => finish(null);
        img.src = src;
      });
      images.set(src, promise);
      return promise;
    },
    // Draw `drawable` to a canvas of plan.width x plan.height (cached per
    // drawable, failures included) and read the pixel at (px, py).
    // -> { data: [r, g, b, a] } | { error: message } | { noContext: true }
    readPixel(drawable, plan, px, py) {
      let cached = rasters.get(drawable);
      if (!cached) {
        const canvas = document.createElement('canvas');
        canvas.width = plan.width;
        canvas.height = plan.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return { noContext: true };
        try {
          ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
          cached = { ctx, plan };
        } catch (err) {
          cached = { ctx: null, error: err?.message || '' };
        }
        rasters.set(drawable, cached);
      }
      if (!cached.ctx) return { error: cached.error || '' };
      try {
        const data = cached.ctx.getImageData(px, py, 1, 1).data;
        return { data: [data[0], data[1], data[2], data[3]] };
      } catch (err) {
        return { error: err?.message || '' };
      }
    },
  };
}

// What a point hits, looking inside open shadow roots: the document-level
// calls stop at the host. The top is the innermost element; the stack has
// each host's shadow stack spliced in front of it.
function __snapDeepTop(x, y) {
  let top = document.elementFromPoint(x, y);
  while (top && top.shadowRoot) {
    const inner = top.shadowRoot.elementFromPoint(x, y);
    if (!inner || inner === top || inner.getRootNode() !== top.shadowRoot) break;
    top = inner;
  }
  return top;
}
function __snapDeepStack(x, y) {
  const stack = typeof document.elementsFromPoint === 'function' ? Array.from(document.elementsFromPoint(x, y)) : [];
  const expanded = new Set();
  for (let i = 0; i < stack.length; i++) {
    const root = stack[i].shadowRoot;
    if (!root || expanded.has(root)) continue;
    expanded.add(root);
    const inner = Array.from(root.elementsFromPoint(x, y)).filter(e => e.getRootNode() === root);
    stack.splice(i, 0, ...inner);
    i--;
  }
  return stack;
}

const __impeccableSnapshot = {
  queryAll: __impeccableQueryAll,
  STYLE_PROPS: __SNAP_STYLE_PROPS,
  PSEUDO_PROPS: __SNAP_PSEUDO_PROPS,
  STATE_PSEUDOS: __SNAP_STATE_PSEUDOS,

  // Serialize the page. `options.maxElements` / `options.maxBytes` are the
  // guards (defaults 30k elements / 48 MB); `options.exclude(el)` skips a
  // subtree (the extension passes its own overlay nodes, exactly the nodes
  // the rules skip through their `.impeccable-*` selectors anyway).
  capture(options = {}) {
    const t0 = performance.now();
    const maxElements = options.maxElements || __SNAP_DEFAULT_MAX_ELEMENTS;
    const maxBytes = options.maxBytes || __SNAP_DEFAULT_MAX_BYTES;
    const root = document.documentElement;
    if (!root) return { error: 'no document element' };

    // 1. Walk in document order, assign ids.
    const elements = [null];
    const ids = new WeakMap();
    const stack = [root];
    while (stack.length) {
      const el = stack.pop();
      if (options.exclude && options.exclude(el)) continue;
      const id = elements.length;
      elements.push(el);
      ids.set(el, id);
      if (elements.length > maxElements) {
        return { error: `page has more than ${maxElements} elements` };
      }
      const kids = el.children;
      for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
    }

    // 1b. Open shadow trees, after every light-DOM element so light ids do
    // not move. Their top-level nodes are nobody's child (`sh` names the
    // host), so the core's document walks never reach them; the flat-tree
    // walk the contrast surface reads does, through `as` and `ts`.
    // Shadow trees are extra: a page whose light DOM fits the element budget
    // still captures when its shadow trees do not. A tree that would cross
    // the budget is dropped whole, and so is every tree after it.
    const shadowHosts = new Map();
    const shadowRoots = [];
    shadowWalk: for (let i = 1; i < elements.length; i++) {
      const host = elements[i];
      let root = null;
      try { root = host.shadowRoot; } catch { root = null; }
      if (!root) continue;
      const hostId = i;
      const mark = elements.length;
      const shadowStack = [];
      const tops = root.children;
      for (let k = tops.length - 1; k >= 0; k--) shadowStack.push(tops[k]);
      while (shadowStack.length) {
        const el = shadowStack.pop();
        if (options.exclude && options.exclude(el)) continue;
        if (elements.length >= maxElements) {
          for (const dropped of elements.splice(mark)) ids.delete(dropped);
          break shadowWalk;
        }
        ids.set(el, elements.length);
        elements.push(el);
        const kids = el.children;
        for (let k = kids.length - 1; k >= 0; k--) shadowStack.push(kids[k]);
      }
      for (let k = 0; k < tops.length; k++) shadowHosts.set(tops[k], hostId);
      shadowRoots.push(root);
    }

    // 2. Intern style values.
    const strings = [];
    const stringIndex = new Map();
    const intern = (v) => {
      const s = v == null ? '' : String(v);
      let i = stringIndex.get(s);
      if (i === undefined) { i = strings.length; strings.push(s); stringIndex.set(s, i); }
      return i;
    };

    const states = __snapStates(ids, shadowRoots);
    const animated = __snapRunningAnimations(ids, shadowRoots);
    const els = new Array(elements.length - 1);
    for (let id = 1; id < elements.length; id++) {
      const el = elements[id];
      const rec = { t: el.tagName };
      const tag = rec.t;
      const nsUri = el.namespaceURI || '';
      const ns = __SNAP_NS[nsUri];
      if (ns === undefined) { rec.n = 3; rec.nu = nsUri; } else if (ns !== 0) { rec.n = ns; }
      const parent = el.parentElement;
      if (parent) rec.p = ids.get(parent) || 0;
      const shadowHost = shadowHosts.get(el);
      if (shadowHost) rec.sh = shadowHost;
      const slot = el.assignedSlot;
      if (slot) {
        const slotId = ids.get(slot);
        if (slotId) rec.as = slotId;
      }
      // childNodes: element ids, text data, CDATA as [data].
      const c = [];
      for (const n of el.childNodes) {
        if (n.nodeType === 1) {
          const cid = ids.get(n);
          if (cid) c.push(cid);
        } else if (n.nodeType === 3) {
          const data = n.textContent || '';
          c.push(data);
          if (rec.ts === undefined && data.trim() && n.assignedSlot) {
            const slotId = ids.get(n.assignedSlot);
            if (slotId) rec.ts = slotId;
          }
        } else if (n.nodeType === 4) {
          c.push([n.textContent || '']);
        }
      }
      rec.c = c;
      const names = el.getAttributeNames();
      if (names.length) rec.a = names.map(name => [name, el.getAttribute(name)]);
      const cs = getComputedStyle(el);
      rec.s = __SNAP_STYLE_PROPS.map(p => intern(cs[p]));
      for (const [key, pseudo] of [['b', '::before'], ['f', '::after']]) {
        let ps;
        try { ps = getComputedStyle(el, pseudo); } catch { continue; }
        if (!ps) continue;
        const content = ps.content;
        if (content == null || content === '' || content === 'none') continue;
        rec[key] = __SNAP_PSEUDO_PROPS.map(p => intern(ps[p]));
      }
      if ((tag === 'INPUT' || tag === 'TEXTAREA') && el.getAttribute('placeholder')) {
        let ps;
        try { ps = getComputedStyle(el, '::placeholder'); } catch { ps = null; }
        if (ps) rec.ph = intern(ps.color);
      }
      if (typeof el.getBoundingClientRect === 'function') rec.r = __snapRect4(el.getBoundingClientRect());
      rec.m = [
        __snapNum(el.clientWidth), __snapNum(el.clientHeight), __snapNum(el.clientLeft),
        __snapNum(el.scrollWidth), __snapNum(el.scrollLeft),
        __snapNum(el.offsetWidth), __snapNum(el.offsetHeight),
        __snapNum(el.scrollHeight),
      ];
      rec.v = typeof el.checkVisibility === 'function'
        ? (el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) ? 1 : 0)
        : -1;
      // The element's OWN text rects, unmerged (`dl`), and their union
      // (`d`, the long-standing field). Own and not the subtree's: every
      // ancestor would otherwise carry a copy of every line under it, which
      // on a deep text-heavy page multiplies the snapshot by its depth and
      // can push it past the byte cap. The consumer walks the tree and
      // assembles an element's lines from the rects its descendants each
      // recorded once (`SnapshotDom::text_line_rects`).
      const own = __snapTextRects(el, []);
      const dtr = __snapDirectTextRectOf(own);
      if (dtr) rec.d = dtr;
      if (own.length) rec.dl = own.map(r => [r.x, r.y, r.width, r.height]);
      if (__SNAP_LAST_WORD_TAGS.has(tag)) {
        const lw = __snapLastWordRects(el, __snapRendersNoText);
        if (lw) rec.lw = lw.map(__snapRect4);
      }
      if (el.isContentEditable) rec.e = true;
      if (el.hidden) rec.h = true;
      if (typeof el.id !== 'string') rec.i = true;
      if (typeof el.className !== 'string') rec.k = true;
      const st = states.get(id);
      if (st) rec.st = st;
      const an = animated && animated.get(id);
      if (an && an.length) rec.an = an;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'PICTURE') {
        rec.md = {
          nw: el.naturalWidth || 0, nh: el.naturalHeight || 0,
          vw: el.videoWidth || 0, vh: el.videoHeight || 0,
          w: typeof el.width === 'number' ? el.width : 0,
          h: typeof el.height === 'number' ? el.height : 0,
          cur: el.currentSrc || '', src: typeof el.src === 'string' ? el.src : '',
        };
        // `complete` separates an image whose fetch failed from one the
        // browser has not requested yet; both have a naturalWidth of 0.
        if (tag === 'IMG' && typeof el.complete === 'boolean') rec.md.cp = el.complete;
        // `readyState` 2 or more: a frame is decoded, so the video paints a
        // picture even where its poster failed or is still loading.
        if (tag === 'VIDEO' && typeof el.readyState === 'number') rec.md.rs = el.readyState;
      }
      els[id - 1] = rec;
    }

    // 3. Document-level facts.
    const docClone = root.cloneNode(true);
    for (const node of docClone.querySelectorAll('[id^="impeccable-live-"]')) node.remove();
    const body = document.body;
    let bodyInnerText = null;
    if (body) {
      const v = body.innerText;
      bodyInnerText = typeof v === 'string' ? v : null;
    }
    const keyframeKeys = [];
    const snapshot = {
      v: 1,
      textLines: true,
      hostname: location.hostname,
      pathname: location.pathname || '',
      quirks: document.compatMode === 'BackCompat',
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      html: docClone.outerHTML,
      keyframes: __snapKeyframes(keyframeKeys),
      keyframeKeys,
      linkedCss: __snapLinkedStylesheetText(),
      prettyWrap: __snapTextWrapPrettySupported(),
      fontFaces: __snapFontFaces(),
      renderedFaces: __snapRenderedFaces(),
      styleProps: __SNAP_STYLE_PROPS,
      pseudoProps: __SNAP_PSEUDO_PROPS,
      strings,
      els,
      documentElement: ids.get(root) || 0,
      body: body ? (ids.get(body) || 0) : 0,
      bodyInnerText,
      hits: options.hits || [],
    };
    if (animated) snapshot.anim = true;
    snapshot.shadow = true;
    const json = JSON.stringify(snapshot);
    if (json.length > maxBytes) {
      return { error: `snapshot is ${json.length} bytes (limit ${maxBytes})` };
    }
    return {
      json,
      elements,
      ids,
      stats: { elements: elements.length - 1, bytes: json.length, ms: performance.now() - t0 },
    };
  },

  idOf(el, capture) {
    if (!el || !capture) return 0;
    return capture.ids.get(el) || 0;
  },

  // Answer the core's pending questions from the live page.
  answer(needs, capture) {
    const facts = { hits: [] };
    // A hit in a shadow tree the capture dropped (over the element budget)
    // answers with the nearest captured host, as the document-level calls do.
    const hitId = (el) => {
      while (el && !capture.ids.get(el)) el = el.getRootNode().host || null;
      return this.idOf(el, capture);
    };
    for (const [x, y] of (needs && needs.hitTests) || []) {
      const stack = [];
      for (const el of __snapDeepStack(x, y)) {
        const id = hitId(el);
        if (id && !stack.includes(id)) stack.push(id);
      }
      facts.hits.push({ x, y, top: hitId(__snapDeepTop(x, y)), stack });
    }
    return facts;
  },

  // The IO half of the visual-contrast pass over live Elements: image
  // loading and canvas pixel reads (see createVisualContrast in
  // 35-visual.js for the adapter contract). Refs are snapshot ids for page
  // elements and `{ url }` for separately loaded images.
  visualIO(capture) {
    const io = __createDrawableIO();
    const loadedByUrl = new Map();
    const drawableOf = (ref) => {
      if (ref && typeof ref === 'object' && ref.url) return loadedByUrl.get(ref.url) || null;
      return capture.elements[ref] || null;
    };
    return {
      // -> { ref: { url }, w, h } | null   (w = naturalWidth || width)
      async loadImage(src) {
        const img = await io.loadImageEl(src);
        if (!img) return null;
        loadedByUrl.set(src, img);
        return { ref: { url: src }, w: img.naturalWidth || img.width || 0, h: img.naturalHeight || img.height || 0 };
      },
      // -> { data: [r, g, b, a] } | { error: message } | { noContext: true }
      readPixel(ref, plan, px, py) {
        const drawable = drawableOf(ref);
        if (!drawable) return { error: 'drawable unavailable' };
        return io.readPixel(drawable, plan, px, py);
      },
    };
  },
};
// --- browser-bundle/16-instrument-facts.js ---
// The instrument pass: the geometry only the instruments read
// (Dom::glyph_edges, Dom::drawn_bounds, Dom::centred_x), measured over the
// elements of a capture `__impeccableSnapshot.capture()` just made and keyed
// by their snapshot ids. Pure measurement in client coordinates; every
// decision lives in crates/core/src/instrument.
//
// Exposed as `__impeccableSnapshot.instrumentFacts(capture)` ->
// `{ dpr, glyphs, drawn, centred_x }` | `{ error }`. One source for both
// callers: `impeccable measure` (crates/browser/src/instruments.rs) and the
// extension's align run (extension/content/content-script.js). Run only by
// the instruments, after a capture and with no scroll in between, so a detect
// scan's capture and output are untouched. Not part of the in-page bundle.
__impeccableSnapshot.instrumentFacts = function (cap) {
  if (!cap || !cap.elements) return { error: 'no snapshot capture to measure' };
  const els = cap.elements;
  const idOf = new Map();
  for (let i = 1; i < els.length; i++) if (els[i]) idOf.set(els[i], i);
  const ctx = document.createElement('canvas').getContext('2d');
  const rect = (l, t, r, b) => ({ x: l, y: t, width: r - l, height: b - t, top: t, right: r, bottom: b, left: l });
  // Canvas 2D `ctx.font` only accepts CSS 2.1 `font-variant` (`normal` or
  // `small-caps`); CSS Fonts 4 values like `tabular-nums` or `oldstyle-nums`
  // make the browser silently ignore the whole assignment.
  const font = (cs) => [cs.fontStyle, cs.fontVariantCaps === 'small-caps' ? 'small-caps' : '', cs.fontWeight, cs.fontSize, cs.fontFamily].filter(Boolean).join(' ');
  // What may lead a line before its first letter: quotes, brackets, bullets, dashes.
  const LEAD = /["'“”‘’«»‹›„‚(\[{¿¡*•·–—-]/;
  // Standalone single geometric/icon glyph (e.g. `■`, `▲`, `◆`, `●` inside a
  // status pill): visually an icon measured by its drawn ink, not Latin text.
  const ICON_GLYPH = /^[\u25A0-\u25FF\u2022\u2023\u25E6\u2605\u2606]$/;

  // --- text blocks: each text node belongs to its nearest non-inline box ---
  const blocks = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.data.trim()) continue;
    const p = n.parentElement;
    if (!p || p.closest('script, style, noscript, template, svg, select, textarea')) continue;
    let blk = null;
    for (let e = p; e; e = e.parentElement) {
      const d = getComputedStyle(e).display;
      if (d !== 'inline' && d !== 'contents') { blk = e; break; }
    }
    if (!blk || !idOf.has(blk)) continue;
    if (!blocks.has(blk)) blocks.set(blk, []);
    blocks.get(blk).push(n);
  }
  function charRect(node, i, len = 1) {
    const r = document.createRange();
    r.setStart(node, i); r.setEnd(node, i + len);
    const q = r.getClientRects();
    return q.length && q[0].width > 0 ? q[0] : null;
  }
  function measureChar(node, ch) {
    ctx.font = font(getComputedStyle(node.parentElement));
    return ctx.measureText(ch);
  }
  const colorAlpha = (c) => {
    if (!c || c === 'transparent') return 0;
    const m = c.match(/\(([^)]+)\)/);
    if (!m) return 1;
    const parts = m[1].split(/[,/\s]+/).filter(Boolean);
    if (parts.length >= 4) {
      const a = parts[3];
      return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
    }
    return 1;
  };
  const paintsInline = (el) => {
    const cs = getComputedStyle(el);
    if (colorAlpha(cs.backgroundColor) > 0.04) return true;
    if (cs.borderLeftStyle && cs.borderLeftStyle !== 'none' && cs.borderLeftStyle !== 'hidden' && (parseFloat(cs.borderLeftWidth) || 0) > 0 && colorAlpha(cs.borderLeftColor) > 0.04) return true;
    return false;
  };
  const glyphs = [];
  const drawn = [];
  for (const [blk, nodes] of blocks) {
    const rects = [];
    for (const n of nodes) {
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 0.5 && q.height > 0.5) rects.push(q);
    }
    if (!rects.length) continue;
    const lines = [];
    for (const q of rects.slice().sort((a, b) => a.top - b.top || a.left - b.left)) {
      const mid = (q.top + q.bottom) / 2;
      const L = lines.find((l) => mid > l.top && mid < l.bottom);
      if (L) { L.left = Math.min(L.left, q.left); L.right = Math.max(L.right, q.right); L.top = Math.min(L.top, q.top); L.bottom = Math.max(L.bottom, q.bottom); }
      else lines.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom });
    }
    lines.sort((a, b) => a.top - b.top);
    let first = null, firstLetter = null, done = false, last = null;
    for (const n of nodes) {
      const s = n.data;
      for (let i = 0; i < s.length && !done; ) {
        const cp = s.codePointAt(i);
        const len = cp > 0xffff ? 2 : 1;
        const start = i;
        i += len;
        if (cp >= 0xd800 && cp <= 0xdfff) continue;
        const ch = s.slice(start, start + len);
        if (/\s/.test(ch)) continue;
        const q = charRect(n, start, len);
        if (!q) continue;
        const m = measureChar(n, ch);
        const g = { ch, origin: q.left, ink_left: q.left - m.actualBoundingBoxLeft, node: n, q, m };
        if (!first) first = g;
        if (!LEAD.test(ch)) { if (g !== first) firstLetter = g; done = true; }
      }
      if (done) break;
    }
    for (let k = nodes.length - 1; k >= 0 && !last; k--) {
      const s = nodes[k].data;
      for (let i = s.length; i > 0; ) {
        let len = 1;
        const lo = s.charCodeAt(i - 1);
        if (lo >= 0xdc00 && lo <= 0xdfff && i >= 2) {
          const hi = s.charCodeAt(i - 2);
          if (hi >= 0xd800 && hi <= 0xdbff) len = 2;
        }
        i -= len;
        const cp = s.codePointAt(i);
        if (cp >= 0xd800 && cp <= 0xdfff) continue;
        const ch = s.slice(i, i + len);
        if (/\s/.test(ch)) continue;
        const q = charRect(nodes[k], i, len);
        if (!q) continue;
        const m = measureChar(nodes[k], ch);
        last = { ch, end: q.right, ink_right: q.left + m.actualBoundingBoxRight };
        break;
      }
    }
    const fcs = getComputedStyle((first ? first.node : nodes[0]).parentElement);
    ctx.font = font(fcs);
    const mH = ctx.measureText('H'), mx = ctx.measureText('x');
    const fA = mH.fontBoundingBoxAscent, fD = mH.fontBoundingBoxDescent;
    // A text Range's rect is the font's content area (ascent plus descent)
    // whatever the line-height, so the baseline sits at ascent's share of it.
    const L0 = lines[0];
    const h = L0.bottom - L0.top;
    const baseline = L0.top + (fA + fD > 0 ? h * fA / (fA + fD) : h * 0.8);
    const trimmed = nodes.map((n) => n.data).join('').trim();
    if (first && ICON_GLYPH.test(trimmed)) {
      const l = first.q.left - first.m.actualBoundingBoxLeft;
      const r = first.q.left + first.m.actualBoundingBoxRight;
      const t = baseline - first.m.actualBoundingBoxAscent;
      const b = baseline + first.m.actualBoundingBoxDescent;
      if (r - l >= 1 && b - t >= 1) {
        drawn.push([idOf.get(blk), { rect: rect(l, t, r, b), how: 'glyph ink' }]);
        continue;
      }
    }
    // Single-line badge/pill starting with a geometric icon glyph + space +
    // label text (e.g. `■ CRITICAL`, `▲ WARN`): measure the icon's drawn ink
    // separately so `align.centre-y` checks it against the label's cap middle.
    let outLines = lines;
    let outBaseline = baseline;
    let outCapH = mH.actualBoundingBoxAscent;
    let outXH = mx.actualBoundingBoxAscent;
    let outFontSize = parseFloat(fcs.fontSize) || 16;
    if (first && lines.length === 1 && ICON_GLYPH.test(first.ch) && trimmed.length > first.ch.length + 1 && /^\s/.test(trimmed.slice(first.ch.length))) {
      const fA1 = first.m.fontBoundingBoxAscent || 0, fD1 = first.m.fontBoundingBoxDescent || 0;
      const firstH = first.q.bottom - first.q.top;
      const firstBase = first.q.top + (fA1 + fD1 > 0 ? firstH * fA1 / (fA1 + fD1) : firstH * 0.8);
      const l = first.q.left - first.m.actualBoundingBoxLeft;
      const r = first.q.left + first.m.actualBoundingBoxRight;
      const t = firstBase - first.m.actualBoundingBoxAscent;
      const b = firstBase + first.m.actualBoundingBoxDescent;
      if (r - l >= 1 && b - t >= 1) {
        // Find the first non-whitespace character after the leading icon so
        // the label rect starts on the word itself, disjoint from the icon.
        let labelLeft = first.q.right;
        let labelRect = null;
        let labelNode = null;
        let seenIcon = false;
        for (const n of nodes) {
          const s = n.data;
          for (let i = 0; i < s.length; ) {
            const cp = s.codePointAt(i);
            const len = cp > 0xffff ? 2 : 1;
            const start = i;
            i += len;
            if (cp >= 0xd800 && cp <= 0xdfff) continue;
            const ch = s.slice(start, start + len);
            if (/\s/.test(ch)) continue;
            if (!seenIcon) { seenIcon = true; continue; }
            const q = charRect(n, start, len);
            if (q) { labelLeft = q.left; labelRect = q; labelNode = n; break; }
          }
          if (seenIcon && labelRect) break;
        }
        if (labelLeft > r && L0.right - labelLeft >= 2) {
          drawn.push([idOf.get(blk), { rect: rect(l, t, r, b), how: 'glyph ink' }]);
          const lTop = labelRect ? labelRect.top : L0.top;
          const lBot = labelRect ? labelRect.bottom : L0.bottom;
          outLines = [{ left: labelLeft, right: L0.right, top: lTop, bottom: lBot }];
          if (labelNode && labelNode.parentElement) {
            const lcs = getComputedStyle(labelNode.parentElement);
            ctx.font = font(lcs);
            const lmH = ctx.measureText('H'), lmx = ctx.measureText('x');
            const lfA = lmH.fontBoundingBoxAscent || 0, lfD = lmH.fontBoundingBoxDescent || 0;
            const lh = lBot - lTop;
            outBaseline = lTop + (lfA + lfD > 0 ? lh * lfA / (lfA + lfD) : lh * 0.8);
            outCapH = lmH.actualBoundingBoxAscent;
            outXH = lmx.actualBoundingBoxAscent;
            outFontSize = parseFloat(lcs.fontSize) || 16;
          }
        }
      }
    }
    // If the line begins with a painted inline chip (e.g. `<p><code>read()</code>
    // takes...</p>` or `<dd><code>ioos</code>, <code>qartod</code></dd>`), the
    // visual left edge of the line is the chip's left border box, not the glyph
    // inset inside its left padding.
    if (first && first.node && first.node.parentElement && first.node.parentElement !== blk) {
      let chipLeft = null;
      for (let e = first.node.parentElement; e && e !== blk; e = e.parentElement) {
        if (paintsInline(e)) {
          const er = e.getBoundingClientRect();
          if (er.width > 0 && er.left < first.origin && first.origin - er.left <= 12) {
            chipLeft = chipLeft === null ? er.left : Math.min(chipLeft, er.left);
          }
        }
      }
      if (chipLeft !== null) {
        first = { ...first, origin: chipLeft, ink_left: chipLeft };
        outLines = outLines.map((L, idx) => (idx === 0 ? { ...L, left: Math.min(L.left, chipLeft) } : L));
      }
    }
    const strip = (g) => (g ? { ch: g.ch, origin: g.origin, ink_left: g.ink_left } : null);
    glyphs.push([idOf.get(blk), {
      lines: outLines.map((L) => rect(L.left, L.top, L.right, L.bottom)),
      first: strip(first),
      first_letter: strip(firstLetter),
      last,
      baseline: outBaseline,
      cap_height: outCapH,
      x_height: outXH,
      font_size: outFontSize,
    }]);
  }

  // --- replaced elements: where the picture is ---
  function contentBox(el, cs) {
    const r = el.getBoundingClientRect();
    const s = (k) => (parseFloat(cs['padding' + k]) || 0) + (parseFloat(cs['border' + k + 'Width']) || 0);
    return { left: r.left + s('Left'), top: r.top + s('Top'), right: r.right - s('Right'), bottom: r.bottom - s('Bottom') };
  }
  function fitted(el, cs, c) {
    const nw = el.naturalWidth || el.videoWidth, nh = el.naturalHeight || el.videoHeight;
    const fit = cs.objectFit;
    if (!nw || !nh || (fit !== 'contain' && fit !== 'scale-down')) return null;
    const w = c.right - c.left, hh = c.bottom - c.top;
    let k = Math.min(w / nw, hh / nh);
    if (fit === 'scale-down') k = Math.min(k, 1);
    const dw = nw * k, dh = nh * k;
    const pos = (cs.objectPosition || '50% 50%').trim().split(/\s+/);
    if (pos.length < 1 || pos.length > 2) return null;
    const axisOffset = (v, avail) => {
      if (!v) return null;
      if (v === '0') return 0;
      if (/^-?(?:\d+\.?\d*|\.\d+)%$/.test(v)) return avail * (parseFloat(v) / 100);
      if (/^-?(?:\d+\.?\d*|\.\d+)px$/.test(v)) return parseFloat(v);
      return null;
    };
    const dx = axisOffset(pos[0], w - dw);
    const dy = axisOffset(pos[1] ?? pos[0], hh - dh);
    if (dx === null || dy === null) return null;
    const ox = c.left + dx, oy = c.top + dy;
    return { left: ox, top: oy, right: ox + dw, bottom: oy + dh };
  }
  // A small image's opaque pixels, when the canvas may read them: an icon
  // file with transparent margins is placed by its drawing.
  function opaque(img, c) {
    const w = c.right - c.left, hh = c.bottom - c.top;
    if (!img.complete || !img.naturalWidth || w > 160 || hh > 160 || w < 4 || hh < 4) return null;
    try {
      const cv = document.createElement('canvas');
      const W = Math.max(1, Math.round(w * 4)), H = Math.max(1, Math.round(hh * 4));
      cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) return null;
      return { left: c.left + x0 / 4, top: c.top + y0 / 4, right: c.left + (x1 + 1) / 4, bottom: c.top + (y1 + 1) / 4 };
    } catch (_) { return null; }
  }
  // Structural frame/axes of a large chart SVG (>160x85): finds repeated
  // horizontal gridlines or axis rules (ignoring data marks like polylines,
  // bars, and scatter dots) so chart-edge misalignment against card headers
  // is measurable without data-driven noise.
  function svgChartFrame(svg, c) {
    const w = c.right - c.left, h = c.bottom - c.top;
    if (w < 160 || h < 85) return null;
    try {
      const effectiveOpacity = (node) => {
        const selfCs = getComputedStyle(node);
        if (selfCs.visibility === 'hidden' || selfCs.visibility === 'collapse') return 0;
        let op = 1;
        for (let cur = node; cur && cur !== svg.parentElement; cur = cur.parentElement) {
          const ncs = cur === node ? selfCs : getComputedStyle(cur);
          if (ncs.display === 'none') return 0;
          const o = parseFloat(ncs.opacity);
          if (!Number.isNaN(o)) op *= o;
          if (op <= 0.02) return 0;
        }
        return op;
      };
      const paintAlpha = (color, paintOp, effOp) => {
        const po = parseFloat(paintOp);
        return colorAlpha(color) * (Number.isNaN(po) ? 1 : po) * effOp;
      };
      const horiz = [];
      const pushSeg = (l, r, y) => {
        const x0 = Math.min(l, r), x1 = Math.max(l, r);
        if (x1 - x0 >= 0.45 * w && x0 >= c.left - 2 && x1 <= c.right + 2 && y >= c.top - 2 && y <= c.bottom + 2) {
          horiz.push({ l: x0, r: x1, y });
        }
      };
      for (const el of svg.querySelectorAll('line, path')) {
        const effOp = effectiveOpacity(el);
        if (effOp <= 0.02) continue;
        const scs = getComputedStyle(el);
        if (!scs.stroke || scs.stroke === 'none' || (parseFloat(scs.strokeWidth) || 0) <= 0) continue;
        if (paintAlpha(scs.stroke, scs.strokeOpacity, effOp) <= 0.04) continue;
        if (el.tagName.toLowerCase() === 'line') {
          const m = el.getScreenCTM();
          if (!m) continue;
          const x1 = el.x1.baseVal.value, y1 = el.y1.baseVal.value;
          const x2 = el.x2.baseVal.value, y2 = el.y2.baseVal.value;
          const sx1 = m.a * x1 + m.c * y1 + m.e, sy1 = m.b * x1 + m.d * y1 + m.f;
          const sx2 = m.a * x2 + m.c * y2 + m.e, sy2 = m.b * x2 + m.d * y2 + m.f;
          if (Math.abs(sy1 - sy2) <= 1.0) pushSeg(sx1, sx2, (sy1 + sy2) / 2);
        } else {
          // Single straight horizontal segment path (e.g. Recharts/D3 gridline `M x1,y L x2,y` or `M x1,y H x2`).
          const d = (el.getAttribute('d') || '').trim();
          if (!/^M\s*-?[\d.]+[\s,]+-?[\d.]+\s*(?:H\s*-?[\d.]+|L\s*-?[\d.]+[\s,]+-?[\d.]+)\s*$/i.test(d)) continue;
          const br = el.getBoundingClientRect();
          if (br.height <= 3.0 && br.width >= 0.45 * w) pushSeg(br.left, br.right, (br.top + br.bottom) / 2);
        }
      }
      if (horiz.length < 2) return null;
      // Cluster horizontal gridlines sharing the same (left, right) frame within 1.5px.
      const clusters = [];
      for (const seg of horiz) {
        const hit = clusters.find((cl) => Math.abs(cl.l - seg.l) <= 1.5 && Math.abs(cl.r - seg.r) <= 1.5);
        if (hit) {
          hit.ys.push(seg.y);
          hit.l = (hit.l * (hit.ys.length - 1) + seg.l) / hit.ys.length;
          hit.r = (hit.r * (hit.ys.length - 1) + seg.r) / hit.ys.length;
        } else {
          clusters.push({ l: seg.l, r: seg.r, ys: [seg.y] });
        }
      }
      let best = null;
      for (const cl of clusters) {
        if (cl.ys.length < 2) continue;
        const ySpan = Math.max(...cl.ys) - Math.min(...cl.ys);
        if (ySpan < 0.2 * h) continue;
        if (!best || cl.ys.length > best.ys.length || (cl.ys.length === best.ys.length && (cl.r - cl.l) > (best.r - best.l))) {
          best = cl;
        }
      }
      if (!best) return null;
      // Respect axis <text> labels in left/right margins so Y-axis tick widths
      // never manufacture false edge offsets. Also check whether the chart's
      // right edge is visually anchored (by a right-edge axis tick label, a
      // vertical plot border/axis line, or a stroked plot frame rect): faint
      // open horizontal hairlines alone fade into the background and do not
      // form a crisp alignment edge for a human eye.
      let hasLeftText = false, maxRightText = best.r, hasRightAnchor = false;
      for (const t of svg.querySelectorAll('text')) {
        const effOp = effectiveOpacity(t);
        if (effOp <= 0.02) continue;
        const tcs = getComputedStyle(t);
        const textVisible = (tcs.fill && tcs.fill !== 'none' && paintAlpha(tcs.fill, tcs.fillOpacity, effOp) > 0.04)
          || (tcs.stroke && tcs.stroke !== 'none' && (parseFloat(tcs.strokeWidth) || 0) > 0 && paintAlpha(tcs.stroke, tcs.strokeOpacity, effOp) > 0.04);
        if (!textVisible) continue;
        if (!(t.textContent || '').trim()) continue;
        const tr = t.getBoundingClientRect();
        if (tr.width < 0.5 || tr.height < 0.5) continue;
        if (tr.left < best.l - 1.0) hasLeftText = true;
        if (tr.right > maxRightText) maxRightText = tr.right;
        if (tcs.textAnchor === 'end' && Math.abs(tr.right - best.r) <= 2.5) hasRightAnchor = true;
      }
      if (!hasRightAnchor) {
        for (const el of svg.querySelectorAll('line, rect')) {
          const effOp = effectiveOpacity(el);
          if (effOp <= 0.02) continue;
          const scs = getComputedStyle(el);
          const br = el.getBoundingClientRect();
          const hasStroke = scs.stroke && scs.stroke !== 'none' && (parseFloat(scs.strokeWidth) || 0) > 0 && paintAlpha(scs.stroke, scs.strokeOpacity, effOp) > 0.15;
          if (el.tagName.toLowerCase() === 'line') {
            if (hasStroke && br.width <= 3.0 && br.height >= 0.3 * h && Math.abs(br.right - best.r) <= 2.0) {
              hasRightAnchor = true; break;
            }
          } else {
            const hasFill = scs.fill && scs.fill !== 'none' && paintAlpha(scs.fill, scs.fillOpacity, effOp) > 0.15;
            // Either a stroked plot-frame border rect or a painted right-edge bar flush with frameRight
            // (never an invisible hover hit-target or unstroked full-plot background rect).
            const isFrameRect = hasStroke && br.width >= 0.45 * w && br.height >= 0.3 * h;
            const isBarRect = hasFill && br.width >= 2.0 && br.width <= 0.25 * w && br.height >= 0.15 * h;
            if ((isFrameRect || isBarRect) && Math.abs(br.right - best.r) <= 2.0) {
              hasRightAnchor = true; break;
            }
          }
        }
      }
      if (!hasRightAnchor) return null;
      const left = hasLeftText ? c.left : Math.max(c.left, Math.min(best.l, c.right));
      const right = Math.min(c.right, Math.max(best.r, maxRightText));
      if (right - left < 40) return null;
      if (c.right - right < 1.5 && left - c.left < 1.5) return null;
      return { left, top: c.top, right, bottom: c.bottom };
    } catch (_) { return null; }
  }
  function svgDrawn(svg, c) {
    // Large chart/diagram canvases (>160x85) have internal axis margins or
    // floating graph nodes whose getBBox() is data-driven, not a layout edge;
    // fall back to their CSS content box.
    if (c.right - c.left > 160 && c.bottom - c.top > 85) return null;
    try {
      const svgCs = getComputedStyle(svg);
      const clipsOverflow = svgCs.overflow !== 'visible' || svgCs.overflowX !== 'visible' || svgCs.overflowY !== 'visible';
      const effectiveOpacity = (node) => {
        const selfCs = getComputedStyle(node);
        if (selfCs.visibility === 'hidden' || selfCs.visibility === 'collapse') return 0;
        let op = 1;
        for (let cur = node; cur && cur !== svg.parentElement; cur = cur.parentElement) {
          const ncs = cur === node ? selfCs : getComputedStyle(cur);
          if (ncs.display === 'none') return 0;
          const o = parseFloat(ncs.opacity);
          if (!Number.isNaN(o)) op *= o;
          if (op <= 0.02) return 0;
        }
        return op;
      };
      const paintAlpha = (color, paintOp, effOp) => {
        const po = parseFloat(paintOp);
        return colorAlpha(color) * (Number.isNaN(po) ? 1 : po) * effOp;
      };
      const shapes = svg.querySelectorAll('path, circle, ellipse, rect, line, polyline, polygon, use, text, image, foreignObject');
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let paintedCount = 0;
      for (const sh of shapes) {
        if (sh.closest('defs, clipPath, mask, marker, symbol, pattern')) continue;
        const shTag = sh.tagName.toLowerCase();
        if (shTag !== 'foreignobject' && sh.closest('foreignObject')) continue;
        const effOp = effectiveOpacity(sh);
        if (effOp <= 0.02) continue;
        const scs = getComputedStyle(sh);
        const isEmbeddedContent = shTag === 'image' || shTag === 'foreignobject';
        const hasFill = isEmbeddedContent || (scs.fill && scs.fill !== 'none' && paintAlpha(scs.fill, scs.fillOpacity, effOp) > 0.04);
        const sw = !isEmbeddedContent && scs.stroke && scs.stroke !== 'none' ? (parseFloat(scs.strokeWidth) || 0) : 0;
        const hasStroke = sw > 0 && paintAlpha(scs.stroke, scs.strokeOpacity, effOp) > 0.04;
        if (!hasFill && !hasStroke) continue;
        let bb, m;
        try {
          bb = sh.getBBox();
          m = sh.getScreenCTM();
        } catch (_) { continue; }
        if (!bb || !m) continue;
        const hs = hasStroke ? sw / 2 : 0;
        if (bb.width + hs * 2 <= 0 || bb.height + hs * 2 <= 0) continue;
        const x0 = bb.x - hs, y0 = bb.y - hs;
        const x1 = bb.x + bb.width + hs, y1 = bb.y + bb.height + hs;
        const pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]
          .map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
        let l = Math.min(...pts.map((p) => p[0]));
        let r = Math.max(...pts.map((p) => p[0]));
        let t = Math.min(...pts.map((p) => p[1]));
        let b = Math.max(...pts.map((p) => p[1]));
        if (clipsOverflow) {
          // Drop shapes completely outside the clipped SVG viewport (e.g. off-viewBox hover-swap duplicates).
          if (r <= c.left + 0.25 || l >= c.right - 0.25 || b <= c.top + 0.25 || t >= c.bottom - 0.25) continue;
          l = Math.max(l, c.left);
          t = Math.max(t, c.top);
          r = Math.min(r, c.right);
          b = Math.min(b, c.bottom);
        }
        if (r - l < 0.25 || b - t < 0.25) continue;
        paintedCount++;
        if (l < minX) minX = l;
        if (t < minY) minY = t;
        if (r > maxX) maxX = r;
        if (b > maxY) maxY = b;
      }
      if (paintedCount > 0) {
        return { left: Math.max(minX, c.left), top: Math.max(minY, c.top), right: Math.min(maxX, c.right), bottom: Math.min(maxY, c.bottom) };
      }
      if (shapes.length > 0) return null;
      const bb = svg.getBBox();
      const m = svg.getScreenCTM();
      if (!m || !bb || bb.width <= 0 || bb.height <= 0) return null;
      const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]
        .map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      return { left: Math.max(Math.min(...xs), c.left), top: Math.max(Math.min(...ys), c.top), right: Math.min(Math.max(...xs), c.right), bottom: Math.min(Math.max(...ys), c.bottom) };
    } catch (_) { return null; }
  }
  const centred_x = [];
  const isCenter = (v) => v === 'center' || v === '-webkit-center';
  for (let i = 1; i < els.length; i++) {
    const el = els[i];
    if (!el || !el.isConnected || !el.tagName) continue;
    const tag = el.tagName.toUpperCase();
    const cs = getComputedStyle(el);
    // Record elements explicitly centred horizontally by CSS layout.
    let cx = false;
    if (blocks.has(el) && isCenter(cs.textAlign)) {
      cx = true;
    } else if (el.parentElement) {
      const pcs = getComputedStyle(el.parentElement);
      const pd = pcs.display;
      if ((pd === 'flex' || pd === 'inline-flex') && (pcs.flexDirection === 'column' || pcs.flexDirection === 'column-reverse')) {
        const as = cs.alignSelf;
        if (as === 'center' || ((as === 'auto' || as === 'normal') && pcs.alignItems === 'center')) cx = true;
      } else if ((pd === 'flex' || pd === 'inline-flex') && (pcs.flexDirection === 'row' || pcs.flexDirection === 'row-reverse') && pcs.justifyContent === 'center' && el.parentElement.children.length === 1) {
        cx = true;
      } else if (pd === 'grid' || pd === 'inline-grid') {
        const js = cs.justifySelf;
        if (js === 'center' || ((js === 'auto' || js === 'normal') && pcs.justifyItems === 'center')) cx = true;
      } else if ((cs.display.startsWith('inline') || ['IMG', 'SVG', 'CANVAS', 'VIDEO'].includes(tag)) && isCenter(pcs.textAlign)) {
        cx = true;
      }
    }
    if (cx) centred_x.push(i);
    // Painted in-flow `::before` marker/step boxes inside horizontal grid/flex
    // rows (e.g. `.steps > li::before { content: counter(step); width: 2.2rem;
    // height: 2.2rem; border: ... }`): capture their rendered box so
    // `measure align` can check their vertical centring against the adjacent
    // heading.
    if (
      (cs.display === 'grid' || cs.display === 'inline-grid' || cs.display === 'flex' || cs.display === 'inline-flex') &&
      cs.flexDirection !== 'column' &&
      cs.flexDirection !== 'column-reverse' &&
      el.children.length >= 1 &&
      !drawn.some((d) => d[0] === i)
    ) {
      const bcs = getComputedStyle(el, '::before');
      if (
        bcs &&
        bcs.content !== 'none' &&
        bcs.content !== 'normal' &&
        bcs.display !== 'none' &&
        bcs.visibility !== 'hidden' &&
        bcs.visibility !== 'collapse' &&
        (parseFloat(bcs.opacity) || 0) > 0.02 &&
        bcs.position !== 'absolute' &&
        bcs.position !== 'fixed' &&
        bcs.position !== 'sticky' &&
        (!bcs.transform || bcs.transform === 'none') &&
        (!bcs.translate || bcs.translate === 'none')
      ) {
        const rawW = parseFloat(bcs.width) || 0;
        const rawH = parseFloat(bcs.height) || 0;
        const extraW =
          bcs.boxSizing === 'border-box'
            ? 0
            : (parseFloat(bcs.paddingLeft) || 0) +
              (parseFloat(bcs.paddingRight) || 0) +
              (parseFloat(bcs.borderLeftWidth) || 0) +
              (parseFloat(bcs.borderRightWidth) || 0);
        const extraH =
          bcs.boxSizing === 'border-box'
            ? 0
            : (parseFloat(bcs.paddingTop) || 0) +
              (parseFloat(bcs.paddingBottom) || 0) +
              (parseFloat(bcs.borderTopWidth) || 0) +
              (parseFloat(bcs.borderBottomWidth) || 0);
        const bw = rawW + extraW;
        const bh = rawH + extraH;
        const hasBg = colorAlpha(bcs.backgroundColor) > 0.04;
        const hasBdr = ['Top', 'Right', 'Bottom', 'Left'].some(
          (side) =>
            (parseFloat(bcs['border' + side + 'Width']) || 0) > 0 &&
            bcs['border' + side + 'Style'] !== 'none' &&
            bcs['border' + side + 'Style'] !== 'hidden' &&
            colorAlpha(bcs['border' + side + 'Color']) > 0.04
        );
        if (bw >= 18 && bw <= 64 && bh >= 18 && bh <= 64 && (hasBg || hasBdr)) {
          const er = el.getBoundingClientRect();
          const bdrL = parseFloat(cs.borderLeftWidth) || 0;
          const bdrT = parseFloat(cs.borderTopWidth) || 0;
          const bdrB = parseFloat(cs.borderBottomWidth) || 0;
          const padL = parseFloat(cs.paddingLeft) || 0;
          const padT = parseFloat(cs.paddingTop) || 0;
          const padB = parseFloat(cs.paddingBottom) || 0;
          const baseLeft = er.left + bdrL + padL + (parseFloat(bcs.marginLeft) || 0);
          const firstChild = [...el.children].find((c) => {
            const cr = c.getBoundingClientRect();
            return cr.width > 1 && cr.height > 1;
          });
          if (firstChild && firstChild.getBoundingClientRect().left >= baseLeft + bw - 2) {
            const align = bcs.alignSelf && bcs.alignSelf !== 'auto' && bcs.alignSelf !== 'normal' ? bcs.alignSelf : cs.alignItems;
            const contentH = Math.max(0, er.height - bdrT - bdrB - padT - padB);
            let bTop = null;
            if (align === 'center') {
              bTop = er.top + bdrT + padT + Math.max(0, (contentH - bh) / 2);
            } else if (align === 'normal' || align === 'start' || align === 'flex-start' || align === 'stretch') {
              bTop = er.top + bdrT + padT + (parseFloat(bcs.marginTop) || 0);
            }
            let bLeft = baseLeft;
            if (bTop !== null && bcs.position === 'relative') {
              const pxOff = (v) => {
                if (!v || v === 'auto') return 0;
                if (v.endsWith('px')) {
                  const n = parseFloat(v);
                  return Number.isFinite(n) ? n : null;
                }
                return null;
              };
              const dx =
                bcs.left && bcs.left !== 'auto'
                  ? pxOff(bcs.left)
                  : bcs.right && bcs.right !== 'auto'
                    ? (pxOff(bcs.right) === null ? null : -pxOff(bcs.right))
                    : 0;
              const dy =
                bcs.top && bcs.top !== 'auto'
                  ? pxOff(bcs.top)
                  : bcs.bottom && bcs.bottom !== 'auto'
                    ? (pxOff(bcs.bottom) === null ? null : -pxOff(bcs.bottom))
                    : 0;
              if (dx === null || dy === null) {
                bTop = null;
              } else {
                bLeft += dx;
                bTop += dy;
              }
            }
            if (bTop !== null) {
              drawn.push([i, { rect: rect(bLeft, bTop, bLeft + bw, bTop + bh), how: 'marker box' }]);
            }
          }
        }
      }
    }
    if (!['IMG', 'SVG', 'CANVAS', 'VIDEO', 'IFRAME', 'OBJECT', 'EMBED'].includes(tag)) continue;
    if (tag === 'SVG' && el.parentElement && el.parentElement.closest('svg')) continue;
    let c = contentBox(el, cs), how = 'content box';
    if (tag === 'IMG' || tag === 'VIDEO') {
      const f = fitted(el, cs, c);
      if (f) { c = f; how = 'object-fit box'; }
      const needsFit = cs.objectFit === 'contain' || cs.objectFit === 'scale-down';
      if (tag === 'IMG' && (!needsFit || f)) { const o = opaque(el, c); if (o) { c = o; how = 'opaque pixels'; } }
    } else if (tag === 'SVG') {
      const cf = svgChartFrame(el, c);
      if (cf) { c = cf; how = 'chart frame'; }
      else {
        const s = svgDrawn(el, c);
        if (s) { c = s; how = 'drawn bbox'; }
      }
    }
    if (c.right - c.left < 0.5 || c.bottom - c.top < 0.5) continue;
    drawn.push([i, { rect: rect(c.left, c.top, c.right, c.bottom), how }]);
  }
  return { dpr: window.devicePixelRatio || 1, glyphs, drawn, centred_x };
};
window.__impeccableSnapshot = __impeccableSnapshot;
window.__impeccableCreateDrawableIO = __createDrawableIO;
})();
