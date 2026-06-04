# Chrome Verification Script

Use this after changing Kiran CRM to verify the current Zoho-parity workflows in Chrome.

## Run

1. Start the frontend and backend as usual.
2. Open `http://127.0.0.1:5191` in Chrome.
3. Open Chrome DevTools.
4. Go to the Console tab.
5. Paste the full contents of `scripts/verify-kiran-crm-chrome.js`.
6. Press Enter.

The script prints `PASS` / `FAIL` lines, a `console.table` summary, and a final summary object.

## Coverage

The script checks:

- Current CRM routes render expected content.
- Core list controls: views, import, mass email.
- Detail actions, macro modal, related tabs, and quick activities.
- Tasks, Meetings, and Calls alternate views.
- Commerce, procurement, support, approvals, forecasts, automations, blueprints, scoring, territories, data quality, audit logs, client portal, documents, visits, projects, and price books.
- Utility drawer and setup shortcut behavior.
- Runtime `error` and `unhandledrejection` events that occur while the script runs.

It avoids destructive actions such as delete and does not submit create forms.
