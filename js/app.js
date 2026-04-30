/**
 * Experience & Budget Visualizer — js/app.js
 *
 * Architecture: unidirectional data flow
 *   User Action → State Mutation → Storage Sync → UI Render
 *
 * All state lives in `transactions` (single source of truth).
 */

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/** @type {import('./app').Transaction[]} */
let transactions = [];

/** @type {import('chart.js').Chart|null} */
let chartInstance = null;

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

const STORAGE_KEY = "ebv_transactions";

/**
 * Show the #warning-banner element.
 */
function showWarningBanner() {
  const banner = document.getElementById("warning-banner");
  if (banner) {
    banner.style.display = "block";
  }
}

/**
 * Read and deserialise the transaction list from localStorage.
 * Returns [] and shows #warning-banner on any error (missing key,
 * malformed JSON, non-array value, or storage unavailable).
 *
 * @returns {Transaction[]}
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    // Key not present — treat as empty (no warning needed)
    if (raw === null) {
      return [];
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      showWarningBanner();
      return [];
    }

    // Per-entry shape validation: filter out malformed transaction objects
    const VALID_CATEGORIES = ["Food", "Transport", "Fun"];
    const filtered = parsed.filter(function (entry) {
      return (
        typeof entry.id === "string" &&
        typeof entry.name === "string" &&
        typeof entry.amount === "number" &&
        entry.amount > 0 &&
        VALID_CATEGORIES.includes(entry.category)
      );
    });

    if (filtered.length !== parsed.length) {
      showWarningBanner();
    }

    return filtered;
  } catch (_err) {
    // JSON.parse failure or localStorage access error
    showWarningBanner();
    return [];
  }
}

/**
 * Serialise and write the transaction list to localStorage.
 * Shows #warning-banner on failure without throwing.
 *
 * @param {Transaction[]} txns
 */
function saveToStorage(txns) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txns));
  } catch (_err) {
    showWarningBanner();
  }
}

// ---------------------------------------------------------------------------
// UUID helper
// ---------------------------------------------------------------------------

/**
 * Generate a UUID v4 string.
 * Uses crypto.randomUUID() when available; falls back to a Math.random()-based
 * implementation for older browsers.
 *
 * @returns {string}
 */
function generateUUID() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // Fallback: RFC 4122 v4 UUID using Math.random()
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * Validate form inputs.
 * @param {string} name
 * @param {string} amount
 * @param {string} category
 * @returns {{ valid: boolean, errors: { name?: string, amount?: string, category?: string } }}
 */
function validateForm(name, amount, category) {
  const errors = {};

  // Name: reject empty or whitespace-only strings
  if (!name || name.trim() === "") {
    errors.name = "Item name is required.";
  }

  // Amount: reject non-numeric, zero, and negative values
  const parsedAmount = parseFloat(amount);
  if (amount === "" || amount === null || isNaN(parsedAmount)) {
    errors.amount = "Amount must be a number.";
  } else if (parsedAmount <= 0) {
    errors.amount = "Amount must be greater than zero.";
  }

  // Category: reject values not in the allowed set
  const VALID_CATEGORIES = ["Food", "Transport", "Fun"];
  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = "Please select a category.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Display validation error messages in the inline error spans.
 * @param {{ name?: string, amount?: string, category?: string }} errors
 */
function showErrors(errors) {
  const nameSpan = document.getElementById("error-name");
  const amountSpan = document.getElementById("error-amount");
  const categorySpan = document.getElementById("error-category");

  if (nameSpan) {
    nameSpan.textContent = errors.name || "";
    nameSpan.style.display = errors.name ? "inline" : "none";
  }

  if (amountSpan) {
    amountSpan.textContent = errors.amount || "";
    amountSpan.style.display = errors.amount ? "inline" : "none";
  }

  if (categorySpan) {
    categorySpan.textContent = errors.category || "";
    categorySpan.style.display = errors.category ? "inline" : "none";
  }
}

/**
 * Clear and hide all inline error spans.
 */
function clearErrors() {
  const spans = ["error-name", "error-amount", "error-category"];
  spans.forEach(function (id) {
    const span = document.getElementById(id);
    if (span) {
      span.textContent = "";
      span.style.display = "none";
    }
  });
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/**
 * Create a new transaction, persist it, and re-render.
 * @param {string} name
 * @param {number} amount
 * @param {string} category
 */
function addTransaction(name, amount, category) {
  const transaction = {
    id: generateUUID(),
    name: name,
    amount: amount,
    category: category,
  };
  transactions.push(transaction);
  saveToStorage(transactions);
  renderAll();
}

/**
 * Remove the transaction with the given id, persist, and re-render.
 * @param {string} id
 */
function deleteTransaction(id) {
  transactions = transactions.filter(function (t) {
    return t.id !== id;
  });
  saveToStorage(transactions);
  renderAll();
}

// ---------------------------------------------------------------------------
// Renderers (stubs — implemented in Task 6)
// ---------------------------------------------------------------------------

/**
 * Rebuild the #transaction-list from the current transactions array.
 * Clears the list and creates one <li> per transaction showing name,
 * amount, category, and a delete button with data-id set to the transaction id.
 * @param {Transaction[]} txns
 */
function renderList(txns) {
  const list = document.getElementById("transaction-list");
  if (!list) return;

  // Clear existing items
  list.innerHTML = "";

  txns.forEach(function (txn) {
    const li = document.createElement("li");

    const nameSpan = document.createElement("span");
    nameSpan.className = "item-name";
    nameSpan.textContent = txn.name;

    const amountSpan = document.createElement("span");
    amountSpan.className = "item-amount";
    amountSpan.textContent = "$" + txn.amount.toFixed(2);

    const categorySpan = document.createElement("span");
    categorySpan.className = "item-category";
    categorySpan.textContent = txn.category;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.id = txn.id;
    deleteBtn.setAttribute("aria-label", "Delete transaction: " + txn.name);

    li.appendChild(nameSpan);
    li.appendChild(amountSpan);
    li.appendChild(categorySpan);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
}

/**
 * Update #balance-display with the sum of all transaction amounts.
 * Shows 0 when the array is empty.
 * @param {Transaction[]} txns
 */
function renderBalance(txns) {
  const balanceEl = document.getElementById("balance-amount");
  if (!balanceEl) return;

  const total = txns.reduce(function (sum, txn) {
    return sum + txn.amount;
  }, 0);

  balanceEl.textContent = total.toFixed(2);
}

/**
 * Create or update the Chart.js pie chart.
 * Aggregates amounts by category (Food / Transport / Fun), excludes categories
 * with a zero total, and either creates the Chart.js instance (first call) or
 * updates the existing chartInstance to avoid flicker.
 * If window.Chart is undefined, hides #chart-container and shows a fallback message.
 * @param {Transaction[]} txns
 */
function renderChart(txns) {
  // Handle Chart.js CDN failure
  if (typeof window.Chart === "undefined") {
    const container = document.getElementById("chart-container");
    if (container) {
      container.style.display = "none";
    }
    // Only add fallback if it doesn't already exist
    if (!document.getElementById("chart-fallback")) {
      const fallback = document.createElement("p");
      fallback.id = "chart-fallback";
      fallback.textContent = "Chart unavailable: could not load Chart.js from CDN.";
      if (container) {
        container.insertAdjacentElement("afterend", fallback);
      } else {
        document.body.appendChild(fallback);
      }
    }
    return;
  }

  // Aggregate amounts by category
  const CATEGORIES = ["Food", "Transport", "Fun"];
  const totals = {};
  CATEGORIES.forEach(function (cat) {
    totals[cat] = 0;
  });

  txns.forEach(function (txn) {
    if (totals.hasOwnProperty(txn.category)) {
      totals[txn.category] += txn.amount;
    }
  });

  // Exclude categories with zero total (Requirement 5.5)
  const labels = CATEGORIES.filter(function (cat) {
    return totals[cat] > 0;
  });
  const data = labels.map(function (cat) {
    return totals[cat];
  });

  const chartData = {
    labels: labels,
    datasets: [
      {
        data: data,
        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56"],
      },
    ],
  };

  const canvas = document.getElementById("pie-chart");
  if (!canvas) return;

  if (chartInstance) {
    // Update existing instance to avoid flicker
    chartInstance.data = chartData;
    chartInstance.update();
  } else {
    // Create new Chart.js instance
    chartInstance = new window.Chart(canvas, {
      type: "pie",
      data: chartData,
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
    });
  }
}

/**
 * Re-render all UI components from the current state.
 * Called after every state mutation and on initial load.
 */
function renderAll() {
  renderList(transactions);
  renderBalance(transactions);
  renderChart(transactions);
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

/**
 * Bootstrap the application.
 * - Loads persisted transactions from localStorage
 * - Hydrates module-level state
 * - Renders the initial UI
 * - Wires up event listeners
 *
 * Called on DOMContentLoaded.
 */
function init() {
  // Hydrate state from storage
  transactions = loadFromStorage();

  // Render initial UI
  renderAll();

  // --- Form submit listener (full wiring in Task 5) ---
  const form = document.getElementById("transaction-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("input-name").value;
      const amount = document.getElementById("input-amount").value;
      const category = document.getElementById("select-category").value;

      clearErrors();

      const result = validateForm(name, amount, category);
      if (!result.valid) {
        showErrors(result.errors);
        return;
      }

      addTransaction(name, parseFloat(amount), category);
      form.reset();
    });
  }

  // --- Delegated delete listener on #transaction-list (full wiring in Task 5) ---
  const list = document.getElementById("transaction-list");
  if (list) {
    list.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-id]");
      if (btn) {
        deleteTransaction(btn.dataset.id);
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", init);
