# Design Document

## Experience & Budget Visualizer

---

## Overview

The Experience & Budget Visualizer is a fully client-side expense tracker delivered as a single HTML page. There is no backend, no build step, and no framework — just HTML, one CSS file, one JavaScript file, and Chart.js loaded from a CDN.

The user can add transactions (name + amount + category), view them in a scrollable list, delete individual entries, see a running total balance, and watch a live pie chart update as their spending changes. All data is persisted in `localStorage` so it survives page reloads and browser restarts.

**Key design goals:**
- Zero dependencies beyond Chart.js (CDN)
- Single-file JS module with clear internal separation of concerns
- Immediate UI feedback on every mutation (add / delete)
- Graceful degradation when `localStorage` is unavailable or corrupt

---

## Architecture

The app follows a simple **unidirectional data flow**:

```
User Action → State Mutation → Storage Sync → UI Render
```

All application state lives in a single in-memory array (`transactions`). Every mutation (add / delete) writes the full array to `localStorage` and then re-renders all three UI components (Transaction List, Balance Display, Chart) from scratch. This keeps the rendering logic stateless and easy to reason about.

```mermaid
flowchart TD
    A[User Interaction] --> B{Action Type}
    B -->|Submit Form| C[Validator]
    C -->|Valid| D[Add Transaction to State]
    C -->|Invalid| E[Show Inline Error]
    B -->|Click Delete| F[Remove Transaction from State]
    D --> G[Sync to localStorage]
    F --> G
    G --> H[Re-render Transaction List]
    G --> I[Re-render Balance Display]
    G --> J[Re-render Pie Chart]
    K[Page Load] --> L[Read localStorage]
    L -->|Valid JSON| M[Hydrate State]
    L -->|Missing / Corrupt| N[Empty State + Warning Banner]
    M --> H
    M --> I
    M --> J
```

### File Structure

```
index.html          ← single entry point; loads CSS and JS
css/
  style.css         ← all styles
js/
  app.js            ← all application logic
```

Chart.js is loaded via CDN `<script>` tag in `index.html` before `app.js`.

---

## Components and Interfaces

### HTML Structure (index.html)

```
<body>
  #warning-banner          ← hidden by default; shown on storage error
  #balance-display         ← shows current total
  #transaction-form        ← add-transaction form
    #input-name            ← text field
    #input-amount          ← number field
    #select-category       ← <select> with Food / Transport / Fun
    #error-name            ← inline error span
    #error-amount          ← inline error span
    #error-category        ← inline error span
    button[type=submit]
  #transaction-list        ← scrollable <ul>
    <li> × N              ← one per transaction; contains delete button
  #chart-container
    <canvas id="pie-chart"> ← Chart.js target
```

### JavaScript Module (js/app.js)

The single JS file is structured into logical sections:

| Section | Responsibility |
|---|---|
| **State** | `let transactions = []` — the single source of truth |
| **Storage** | `loadFromStorage()`, `saveToStorage()` — read/write localStorage |
| **Validator** | `validateForm(name, amount, category)` → `{ valid, errors }` |
| **Renderer** | `renderAll()` → calls `renderList()`, `renderBalance()`, `renderChart()` |
| **Event Handlers** | Form submit, delete button delegation |
| **Init** | `init()` — called on `DOMContentLoaded` |

#### Public-facing function signatures (internal API)

```js
// Storage
function loadFromStorage(): Transaction[]   // returns [] on error
function saveToStorage(transactions): void

// Validation
function validateForm(name, amount, category): ValidationResult
// ValidationResult = { valid: boolean, errors: { name?, amount?, category? } }

// Rendering
function renderAll(): void
function renderList(transactions): void
function renderBalance(transactions): void
function renderChart(transactions): void

// Mutations
function addTransaction(name, amount, category): void
function deleteTransaction(id): void

// Init
function init(): void
```

### Chart.js Integration

- Chart instance is created once on `init()` and stored in a module-level variable `let chartInstance = null`.
- On every `renderChart()` call, if `chartInstance` exists it is **updated** via `chartInstance.data = …; chartInstance.update()` rather than destroyed and recreated — this avoids flicker and preserves Chart.js animations.
- Categories with zero total are **excluded** from the dataset so the pie chart omits empty segments (Requirement 5.5).

---

## Data Models

### Transaction

```js
/**
 * @typedef {Object} Transaction
 * @property {string} id        - UUID v4 generated at creation time (crypto.randomUUID)
 * @property {string} name      - Item name (non-empty string)
 * @property {number} amount    - Positive number (stored as float)
 * @property {string} category  - One of: "Food" | "Transport" | "Fun"
 */
```

### ValidationResult

```js
/**
 * @typedef {Object} ValidationResult
 * @property {boolean} valid
 * @property {{ name?: string, amount?: string, category?: string }} errors
 */
```

### Storage Schema

The key `"ebv_transactions"` stores a JSON-serialised array of `Transaction` objects:

```json
[
  { "id": "uuid-v4", "name": "Coffee", "amount": 4.50, "category": "Food" },
  { "id": "uuid-v4", "name": "Bus pass", "amount": 30.00, "category": "Transport" }
]
```

On load, the app attempts `JSON.parse(localStorage.getItem("ebv_transactions"))`. If the result is not an array, the app falls back to `[]` and shows the warning banner.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Transaction persistence round-trip

*For any* valid transaction (non-empty name, positive amount, valid category), serialising the transaction list to localStorage and then deserialising it SHALL produce a list that is deeply equal to the original.

**Validates: Requirements 6.1, 6.2, 6.3**

---

### Property 2: Balance equals sum of amounts

*For any* list of transactions, the value shown in the Balance Display SHALL equal the arithmetic sum of all transaction amounts in that list.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

---

### Property 3: Whitespace / empty inputs are rejected

*For any* form submission where the name field is empty or composed entirely of whitespace characters, the Validator SHALL reject the submission and the transaction list SHALL remain unchanged.

**Validates: Requirements 1.4**

---

### Property 4: Non-positive amounts are rejected

*For any* form submission where the amount is zero, negative, or non-numeric, the Validator SHALL reject the submission and the transaction list SHALL remain unchanged.

**Validates: Requirements 1.5**

---

### Property 5: Delete removes exactly one transaction

*For any* transaction list and any transaction ID present in that list, deleting by that ID SHALL produce a list that contains every other transaction exactly once and does not contain the deleted transaction.

**Validates: Requirements 3.2**

---

### Property 6: Chart segments reflect category totals

*For any* transaction list, the set of category labels present in the pie chart data SHALL be exactly the set of categories that have a positive total amount, and each segment value SHALL equal the sum of amounts for its category.

**Validates: Requirements 5.1, 5.5**

---

### Property 7: Add then delete is identity

*For any* transaction list, adding a transaction and then immediately deleting it by its ID SHALL produce a list that is deeply equal to the original list.

**Validates: Requirements 1.2, 3.2**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (e.g., private browsing quota exceeded) | `try/catch` around all storage calls; app initialises with `[]`; non-blocking `#warning-banner` shown |
| `localStorage` contains malformed JSON | `JSON.parse` wrapped in `try/catch`; falls back to `[]`; warning banner shown |
| `crypto.randomUUID` unavailable (very old browser) | Fallback UUID generator using `Math.random()` |
| Chart.js CDN fails to load | `window.onerror` / `<script onerror>` handler hides chart container and shows a static text fallback |
| Form submitted with invalid data | Inline error messages per field; form not cleared; no state mutation |

---