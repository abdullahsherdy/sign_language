# Personal Communication Board Implementation Plan

**Goal:** Save frequently used signs and personal text phrases on this device, arrange them, and express any item with one tap.

**Architecture:** A dependency-free `board.js` owns validation and immutable board operations. `app.js` renders the board using the existing hash router, bilingual copy, sign artwork, localStorage settings and fullscreen Express dialog.

**Tech Stack:** Plain HTML, CSS, JavaScript; Node built-in tests; existing Playwright installation for browser checks.

**Spec:** User request: “create personal commnication board feat”; accepted idea: save frequently used needs, names and phrases for quick access.

## Constraints and review focus

- Keep static hosting, Arabic/English, mobile layout, dark theme and keyboard support.
- Custom text is communication text, never presented as a sign demonstration.
- Validate persisted data, escape user content and handle unavailable storage honestly.
- Preserve saved item order on reload; suppress duplicate signs and stale sign IDs.
- Preserve input focus during selection, return focus after fullscreen display, and support ordering without drag-and-drop.

### Task 1: Board model and persistence

Files: create `board.js`, `tests/board.test.cjs`; update `index.html`, `app.js`.

- [x] Write failing tests for validation, duplicates, phrase validation/editing, ordering, removal, limits and stale signs.
- [x] Run `node --test tests/board.test.cjs` and confirm expected failures.
- [x] Implement model operations; load and save versioned board state with storage-error feedback.
- [x] Run focused tests.

### Task 2: Board interface and communication

Files: update `app.js`, `index.html`, `style.css`, `README.md`; create `tests/board-ui.test.cjs`.

- [x] Write failing tests for empty board, saved cards, safe custom text and dictionary save controls.
- [x] Add Board navigation, saved cards, searchable sign selection, phrase form, and edit/reorder/remove controls.
- [x] Reuse Express for saved signs; extend it to show and speak custom text with the actual available language.
- [x] Verify persistence/reload, edit/remove/reorder, blocked storage, malicious input, keyboard focus, and mobile Arabic/English themes in a real browser.
- [x] Run `node --test`, syntax checks and `git diff --check`; document device-local storage behavior.

Validation: 16 Node tests passed. Browser checks passed at 320, 360, 768, 1024 and 1280 pixels in both languages and themes, including extra-large text. Browser check script and screenshots are in the ignored `scratchpad/` directory.

Implementation runs directly in this session; no delegation or publishing is needed.
