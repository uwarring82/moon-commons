# Moon Commons handoff · Letter and digit shortcuts · 18 December 2026

**Starting point:** [Trial 02 merge `2c0823d`](https://github.com/uwarring82/moon-commons/commit/2c0823d3301d6398eed6d75cdce094b1233b5d99). See the [milestone handoff](handoff-2026-12-18.md) for what was released. This checkpoint is a Trial 02 candidate only. It leaves Trial 01, terrain, simulation, decision statuses and the deployed files unchanged.

## Change and evidence

The original global key handler had six printable shortcuts (1–3, M, P, R) and no way to disable them. The new browser test failed on the original Command Center because the accessible toggle was absent. The candidate adds a bilingual, keyboard-reachable toggle that defaults to on. Off removes the six published keyboard shortcuts from the controls and prevents those keys from acting. Arrow keys, Escape, Tab/Enter, touch and gamepad controls keep their existing behavior. Restart keeps the choice until reload; no preference is stored. The design rationale is [WCAG 2.2 criterion 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), not a claim of conformance.

The browser test follows the tab order without the canvas or letter/digit shortcuts, tests both heights at B, changes language before C, and returns uphill. It checks localized status text and dialog focus in Chromium's accessibility representation, not spoken output. The link check, all 15 JavaScript model tests and six Chromium browser scenarios each against source and packed files passed locally. The browser check used the locked Playwright library with Chromium from the Sparticuz package because the pinned shell download returned HTTP 403. A local staging build kept the Trial 01 digest unchanged and produced identical root and Trial 02 HTML.

## Reproduce

From the repository root, install the locked Playwright from `first-signal` using [the existing test setup](../first-signal/README.md#check-a-build). Use `CHROME_BIN` only if running with a different local Chromium executable.

```sh
python3 docs/checks/links.py
node --test first-signal/model.test.cjs second-signal/drive.test.cjs second-signal/section.test.cjs
node --test first-signal/browser.test.cjs second-signal/browser.test.cjs
stage="$(mktemp -d)/site"
python3 docs/checks/build-pages.py "$stage"
TRIAL_HTML="$stage/first-signal/index.html" TRIAL2_HTML="$stage/second-signal/index.html" \
  node --test first-signal/browser.test.cjs second-signal/browser.test.cjs
```

## Next checkpoint

With a screen reader on a real device, find the toggle in English and German, turn it off, close Command Center and check that focus returns to its opener. At B, compare short and tall mast pulses; at C, keep the tall mast, check the blocked message and move uphill for a reply. Listen for useful timing and language of the actual announcements. On a physical controller, check D-pad stops and mast/pulse buttons in a separate pass. Record device/browser, setting and observed behavior, without collecting visitor responses. Neither these device checks nor the visitor comprehension check has been performed. Keep D-09 to D-11 proposed and D-12 unchanged.
