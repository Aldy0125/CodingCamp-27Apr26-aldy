# Implementation Plan: Experience & Budget Visualizer

## Overview

Build a fully client-side expense tracker using HTML, CSS, and Vanilla JavaScript with Chart.js from CDN. The implementation follows a unidirectional data flow: User Action → State Mutation → Storage Sync → UI Render. All logic lives in three files: `index.html`, `css/style.css`, and `js/app.js`.

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - Create `index.html` with the full document structure including `<head>` (charset, viewport, title, CSS link) and `<body>`
  - Add `#warning-banner` div (hidden by default) for storage error messages
  - Add `#balance-display` section showing the running total
  - Add `#transaction-form` with `#input-name` (text), `#input-amount` (number), `#select-category` (`<select>` with Food / Transport / Fun options), inline error spans `#error-name`, `#error-amount`, `#error-category`, and a submit button
  - Add `#transaction-list` as a scrollable `<ul>`
  - Add `#chart-container` with `<canvas id="pie-chart">`
  - Load Chart.js via CDN `<script>` tag before `js/app.js`; add `onerror` attribute to the Chart.js script tag to handle CDN failure
  - Load `js/app.js` as the last `<script>` tag
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 5.1, 6.4, 9.1, 9.2, 9.4_

- [x] 2. Implement base CSS layout and styles (`css/style.css`)
  - Create `css/style.css` with a clean, readable layout (flexbox or grid)
  - Style `#balance-display` prominently at the top
  - Style `#transaction-form` with clear field grouping and visible inline error spans (red text, hidden by default)
  - Style `#transaction-list` with a fixed max-height and `overflow-y: auto` to enable scrolling
  - Style individual `<li>` transaction entries with name, amount, category, and delete button laid out horizontally
  - Style `#chart-container` to constrain the pie chart to a reasonable size
  - Style `#warning-banner` as a non-blocking notice (e.g., yellow/amber banner, hidden by default via `display: none`)
  - Ensure the layout is responsive and usable on both desktop and mobile viewports
  - _Requirements: 2.2, 6.4, 8.3, 9.1_

- [x] 3. Implement state, storage, and initialisation (`js/app.js` — foundation)
  - Create `js/app.js` and define the module-level state: `let transactions = []` and `let chartInstance = null`
  - Define the `localStorage` key constant `"ebv_transactions"`
  - Implement `loadFromStorage()`: reads and `JSON.parse`s the stored value; returns `[]` and shows `#warning-banner` if the value is missing, not an array, or throws (malformed JSON or storage unavailable)
  - Implement `saveToStorage(transactions)`: serialises the array and writes to `localStorage`; wraps in `try/catch` and shows `#warning-banner` on failure without throwing
  - Implement a UUID helper: use `crypto.randomUUID()` with a `Math.random()`-based fallback for older browsers
  - Implement `init()`: called on `DOMContentLoaded`; loads transactions from storage, hydrates `transactions`, calls `renderAll()`, and wires up event listeners
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2_

- [x] 4. Implement form validation (`js/app.js` — validator)
  - Implement `validateForm(name, amount, category)` returning `{ valid: boolean, errors: { name?, amount?, category? } }`
  - Name validation: reject empty string or string composed entirely of whitespace
  - Amount validation: reject non-numeric values, zero, and negative numbers
  - Category validation: reject any value not in `["Food", "Transport", "Fun"]`
  - Implement `showErrors(errors)`: writes error messages into `#error-name`, `#error-amount`, `#error-category` spans and makes them visible
  - Implement `clearErrors()`: clears and hides all three error spans
  - _Requirements: 1.4, 1.5_

- [x] 5. Implement transaction mutations (`js/app.js` — mutations)
  - Implement `addTransaction(name, amount, category)`: creates a `Transaction` object with a generated UUID, pushes it onto `transactions`, calls `saveToStorage`, then calls `renderAll()`
  - Implement `deleteTransaction(id)`: filters `transactions` to remove the entry with the matching `id`, calls `saveToStorage`, then calls `renderAll()`
  - Wire the form submit event in `init()`: call `clearErrors()`, read field values, call `validateForm`, call `showErrors` and return early on invalid input, otherwise call `addTransaction` and reset the form
  - Wire a delegated click listener on `#transaction-list` in `init()`: detect clicks on delete buttons (via `data-id` attribute), call `deleteTransaction` with the corresponding ID
  - _Requirements: 1.2, 1.3, 1.4, 1.5, 3.2, 6.1, 6.2_

- [x] 6. Implement UI renderers (`js/app.js` — renderers)
  - Implement `renderBalance(transactions)`: computes the sum of all `amount` values and updates `#balance-display` text content; shows `0` when the array is empty
  - Implement `renderList(transactions)`: clears `#transaction-list` and rebuilds it by creating one `<li>` per transaction showing name, amount, category, and a delete `<button>` with `data-id` set to the transaction's `id`
  - Implement `renderChart(transactions)`: aggregates amounts by category (Food / Transport / Fun), excludes categories with a zero total, and either creates the Chart.js pie chart instance (first call) or updates the existing `chartInstance` via `chartInstance.data = …; chartInstance.update()` to avoid flicker
  - Handle Chart.js CDN failure: if `window.Chart` is undefined, hide `#chart-container` and show a static text fallback message instead
  - Implement `renderAll()`: calls `renderList(transactions)`, `renderBalance(transactions)`, and `renderChart(transactions)` in sequence
  - _Requirements: 2.1, 2.3, 4.1, 4.2, 4.3, 4.4, 5.1, 5.2, 5.3, 5.4, 5.5, 8.2_

- [x] 7. Checkpoint — verify full integration
  - Ensure all three files (`index.html`, `css/style.css`, `js/app.js`) are wired together correctly
  - Open `index.html` directly in a browser (no server required) and confirm: form adds transactions, list renders, balance updates, chart updates, delete works, data survives a page reload
  - Ask the user if any questions arise before proceeding

- [x] 8. Polish and edge-case hardening
  - [x] 8.1 Verify Chart.js CDN fallback path
    - Confirm the `onerror` handler on the Chart.js `<script>` tag hides `#chart-container` and shows a fallback message when Chart.js is unavailable
    - _Requirements: 6.4_

  - [x] 8.2 Verify empty-state rendering
    - Confirm `#balance-display` shows `0`, `#transaction-list` is empty, and the chart renders in a placeholder/empty state when no transactions exist
    - _Requirements: 4.4, 5.4_

  - [x] 8.3 Verify localStorage warning banner
    - Confirm `#warning-banner` is shown (and app still works with empty state) when storage is unavailable or returns corrupt data
    - _Requirements: 6.4_

- [x] 9. Final checkpoint — end-to-end review
  - Ensure all requirements are met and the app works as a standalone HTML file opened directly in a browser
  - Confirm the file structure is exactly `index.html`, `css/style.css`, `js/app.js` with no extra files
  - Ask the user if any questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP — there are none here because the user explicitly excluded test files
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical milestones
- The unidirectional data flow (State → Storage → Render) must be preserved in every mutation — never mutate state without also calling `saveToStorage` and `renderAll`
- Chart.js instance is created once and updated in-place on every render to preserve animations and avoid flicker
