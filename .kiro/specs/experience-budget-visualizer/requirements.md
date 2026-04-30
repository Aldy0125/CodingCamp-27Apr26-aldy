# Requirements Document

## Introduction

The Experience & Budget Visualizer is a client-side web application that allows users to track personal expenses by adding transactions with a name, amount, and category. It displays a running total balance, a scrollable transaction list with delete capability, and a live pie chart showing spending distribution by category. The app requires no backend — all data is persisted in the browser's Local Storage. It is built with plain HTML, CSS, and Vanilla JavaScript, and must work as a standalone web page or browser extension in all modern browsers.

## Glossary

- **App**: The Experience & Budget Visualizer web application.
- **Transaction**: A single expense entry consisting of a name, a monetary amount, and a category.
- **Category**: One of three predefined spending labels — Food, Transport, or Fun.
- **Transaction_List**: The scrollable UI component that displays all stored transactions.
- **Balance_Display**: The UI component at the top of the page that shows the current total balance.
- **Chart**: The pie chart UI component that visualises spending distribution by category.
- **Form**: The input form UI component used to create a new transaction.
- **Storage**: The browser Local Storage API used to persist transaction data client-side.
- **Validator**: The client-side logic responsible for checking form input correctness before submission.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form with an item name, amount, and category and submit it, so that the transaction is recorded and visible in the list.

#### Acceptance Criteria

1. THE Form SHALL provide an item name text field, a numeric amount field, and a category selector with the options Food, Transport, and Fun.
2. WHEN the user submits the Form with all fields filled and a valid positive numeric amount, THE App SHALL add the transaction to the Transaction_List and persist it to Storage.
3. WHEN a transaction is successfully added, THE Form SHALL reset all fields to their default empty/unselected state.
4. IF the user submits the Form with one or more empty fields, THEN THE Validator SHALL display an inline error message identifying the missing field(s) and SHALL NOT add the transaction.
5. IF the user submits the Form with a non-positive or non-numeric amount, THEN THE Validator SHALL display an inline error message and SHALL NOT add the transaction.

---

### Requirement 2: View the Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list, so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display every stored transaction showing its item name, monetary amount, and category.
2. WHILE the number of transactions exceeds the visible area of the Transaction_List, THE Transaction_List SHALL be scrollable to reveal all entries.
3. WHEN the App loads in the browser, THE Transaction_List SHALL render all transactions previously persisted in Storage.

---

### Requirement 3: Delete a Transaction

**User Story:** As a user, I want to delete a transaction from the list, so that I can correct mistakes or remove unwanted entries.

#### Acceptance Criteria

1. THE Transaction_List SHALL display a delete control for each transaction entry.
2. WHEN the user activates the delete control for a transaction, THE App SHALL remove that transaction from the Transaction_List and from Storage.

---

### Requirement 4: Display Total Balance

**User Story:** As a user, I want to see my total balance at the top of the page, so that I always know my current spending total at a glance.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the sum of the amounts of all transactions currently in Storage.
2. WHEN a transaction is added, THE Balance_Display SHALL update to reflect the new total without requiring a page reload.
3. WHEN a transaction is deleted, THE Balance_Display SHALL update to reflect the new total without requiring a page reload.
4. WHEN the App loads with no stored transactions, THE Balance_Display SHALL show a total of zero.

---

### Requirement 5: Visualise Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending broken down by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL display a pie chart with one segment per category (Food, Transport, Fun) proportional to the total amount spent in each category.
2. WHEN a transaction is added, THE Chart SHALL update automatically to reflect the new category distribution without requiring a page reload.
3. WHEN a transaction is deleted, THE Chart SHALL update automatically to reflect the new category distribution without requiring a page reload.
4. WHEN the App loads with no stored transactions, THE Chart SHALL render in an empty or placeholder state.
5. WHERE a category has no transactions, THE Chart SHALL omit that category's segment from the pie chart.

---

### Requirement 6: Persist Data Across Sessions

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I do not lose my data when I close and reopen the app.

#### Acceptance Criteria

1. WHEN a transaction is added, THE Storage SHALL write the updated transaction list to Local Storage immediately.
2. WHEN a transaction is deleted, THE Storage SHALL write the updated transaction list to Local Storage immediately.
3. WHEN the App loads, THE Storage SHALL read all previously saved transactions from Local Storage and make them available to the Transaction_List, Balance_Display, and Chart.
4. IF Local Storage is unavailable or returns malformed data, THEN THE App SHALL initialise with an empty transaction list and SHALL display a non-blocking warning to the user.

---

### Requirement 7: Browser and Environment Compatibility

**User Story:** As a user, I want the app to work reliably in any modern browser and as a standalone page or browser extension, so that I can use it in my preferred environment.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari.
2. THE App SHALL operate as a standalone HTML file opened directly in a browser without requiring a backend server.
3. WHERE the App is loaded as a browser extension, THE App SHALL function identically to the standalone web page mode.

---

### Requirement 8: Performance and Responsiveness

**User Story:** As a user, I want the app to load quickly and respond instantly to my interactions, so that using it feels smooth and effortless.

#### Acceptance Criteria

1. THE App SHALL complete its initial load and render within 3 seconds on a standard broadband connection.
2. WHEN the user adds or deletes a transaction, THE Balance_Display and THE Chart SHALL update within 100 milliseconds of the action completing.
3. WHILE the user is interacting with the Form or Transaction_List, THE App SHALL maintain a responsive UI with no perceptible lag.

---

### Requirement 9: Code and File Structure

**User Story:** As a developer, I want the codebase to follow a clean, minimal file structure, so that the project is easy to maintain and extend.

#### Acceptance Criteria

1. THE App SHALL contain exactly one CSS file located inside a `css/` directory.
2. THE App SHALL contain exactly one JavaScript file located inside a `js/` directory.
3. THE App SHALL use only HTML, CSS, and Vanilla JavaScript with no server-side runtime dependencies.
4. WHERE a charting library is used, THE App SHALL load it via a CDN `<script>` tag and SHALL NOT bundle it as a local file.
