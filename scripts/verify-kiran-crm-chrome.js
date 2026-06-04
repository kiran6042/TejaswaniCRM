/*
 * Kiran CRM Chrome regression verifier.
 *
 * How to run:
 * 1. Open http://127.0.0.1:5191 in Chrome.
 * 2. Open DevTools > Console.
 * 3. Paste this whole file and press Enter.
 *
 * The script navigates through Kiran CRM, checks the UI added across the
 * Zoho-parity work, clicks safe workflow controls, and prints a pass/fail
 * report. It does not delete records or submit create forms.
 */
(async () => {
  const APP_ORIGIN = "http://127.0.0.1:5191";
  const DEFAULT_WAIT_MS = 900;
  const STEP_TIMEOUT_MS = 12000;
  const results = [];
  const runtimeErrors = [];

  window.addEventListener("error", (event) => {
    runtimeErrors.push({
      type: "error",
      message: event.message,
      source: event.filename,
      line: event.lineno,
      column: event.colno,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    runtimeErrors.push({
      type: "unhandledrejection",
      message: String(event.reason?.message || event.reason || "Unknown rejection"),
    });
  });

  const sleep = (ms = DEFAULT_WAIT_MS) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const text = () => document.body?.innerText || "";

  const visibleButtons = () => Array.from(document.querySelectorAll("button"))
    .filter((button) => !button.disabled)
    .filter((button) => button.offsetParent !== null || button.getClientRects().length > 0);

  const findButton = (name, { exact = true } = {}) => {
    const normalizedName = String(name).trim().toLowerCase();
    return visibleButtons().find((button) => {
      const label = String(button.innerText || button.title || button.getAttribute("aria-label") || "")
        .trim()
        .toLowerCase();
      return exact ? label === normalizedName : label.includes(normalizedName);
    });
  };

  const clickButton = async (name, options = {}) => {
    const button = findButton(name, options);
    if (!button) throw new Error(`Button not found: ${name}`);
    button.click();
    await sleep(options.waitMs || DEFAULT_WAIT_MS);
    return button;
  };

  const clickSelector = async (selector, { index = 0, waitMs = DEFAULT_WAIT_MS } = {}) => {
    const node = document.querySelectorAll(selector)[index];
    if (!node) throw new Error(`Selector not found: ${selector}`);
    node.click();
    await sleep(waitMs);
    return node;
  };

  const clickRelatedTab = async (name) => {
    const tabs = Array.from(document.querySelectorAll(".related-tabs button"));
    const tab = tabs.find((button) => button.innerText.trim() === name);
    if (!tab) throw new Error(`Related tab not found: ${name}`);
    tab.click();
    await sleep(650);
  };

  const waitFor = async (predicate, timeoutMs = STEP_TIMEOUT_MS) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (predicate()) return true;
      await sleep(100);
    }
    return false;
  };

  const navigate = async (path) => {
    if (window.location.origin !== APP_ORIGIN) {
      throw new Error(`Open ${APP_ORIGIN} before running this script.`);
    }
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
    await sleep(900);
    await waitFor(() => text().length > 100, STEP_TIMEOUT_MS);
  };

  const expectText = (label, expected) => {
    const body = text();
    const missing = expected.filter((item) => !body.includes(item));
    if (missing.length) throw new Error(`${label} missing: ${missing.join(", ")}`);
  };

  const check = async (name, fn) => {
    const beforeErrorCount = runtimeErrors.length;
    try {
      await fn();
      const newErrors = runtimeErrors.slice(beforeErrorCount);
      if (newErrors.length > 0) {
        throw new Error(`Runtime errors: ${newErrors.map((item) => item.message).join(" | ")}`);
      }
      results.push({ name, status: "PASS" });
      console.info(`PASS ${name}`);
    } catch (error) {
      results.push({ name, status: "FAIL", message: error.message });
      console.error(`FAIL ${name}: ${error.message}`);
    }
  };

  const routeChecks = [
    ["/", ["Amount by Stage", "Leads"]],
    ["/leads", ["Leads", "Create Lead", "Import"]],
    ["/contacts", ["Contacts", "Create Contact", "Import"]],
    ["/accounts", ["Accounts", "Create Account", "Import"]],
    ["/deals", ["Deals", "Stage"]],
    ["/tasks", ["Tasks"]],
    ["/meetings", ["Meetings"]],
    ["/calls", ["Calls"]],
    ["/campaigns", ["Campaigns"]],
    ["/reports", ["Reports", "Sales Pipeline"]],
    ["/products", ["Products", "Product Catalog", "Unit Price"]],
    ["/quotes", ["Quotes", "Create Sales Order"]],
    ["/salesorders", ["Sales Orders", "Order Fulfillment"]],
    ["/invoices", ["Invoices", "Record Payment", "Balance"]],
    ["/vendors", ["Vendors", "Spend", "Active"]],
    ["/purchaseorders", ["Purchase Orders", "Received"]],
    ["/cases", ["Cases", "Escalate", "SLA"]],
    ["/solutions", ["Solutions", "Preview", "Helpful"]],
    ["/approvals", ["Approval Queue", "Approval Rules"]],
    ["/forecasts", ["Forecasts", "Commit", "Target"]],
    ["/automations", ["Automations", "Workflow Rules", "New Rule"]],
    ["/blueprints", ["Blueprints", "Transition", "Process"]],
    ["/scoring", ["Scoring", "Assignment", "Lead"]],
    ["/territories", ["Territories", "Pipeline", "Account"]],
    ["/dataquality", ["Data Quality", "Duplicate", "Quality"]],
    ["/auditlogs", ["Audit Logs", "Risk", "Review"]],
    ["/clientportal", ["Client Portal", "Invite", "Portal"]],
    ["/documents", ["Document Library", "Attach Document"]],
    ["/visits", ["Website Visitors", "Follow Up", "Convert"]],
    ["/projects", ["Delivery Projects", "Task"]],
    ["/pricebooks", ["Price Books", "List Price"]],
  ];

  await check("All current routes render expected content", async () => {
    const failures = [];
    for (const [path, expected] of routeChecks) {
      await navigate(path);
      const missing = expected.filter((item) => !text().includes(item));
      if (missing.length) failures.push(`${path}: ${missing.join(", ")}`);
    }
    if (failures.length) throw new Error(failures.join(" | "));
  });

  await check("Lead list, import wizard, and mass email controls", async () => {
    await navigate("/leads");
    expectText("Lead list", ["All Leads", "Create Lead", "Import", "View", "Manage"]);
    await clickButton("Import");
    expectText("Lead import", ["Import Leads"]);
    if (!/CSV|Duplicate|Mapping/i.test(text())) throw new Error("Import wizard lacks CSV/duplicate/mapping content.");
    await clickButton("Cancel");
    const checkbox = document.querySelector("tbody input[type='checkbox']");
    if (checkbox) {
      checkbox.click();
      await sleep(300);
    }
    expectText("Mass email", ["Mass Email"]);
  });

  await check("Lead detail actions and macro modal", async () => {
    await navigate("/leads");
    await clickSelector("tbody tr");
    expectText("Lead detail", ["Send Email", "Convert", "Edit", "Run Macro"]);
    await clickButton("Run Macro");
    if (!/Macro|Create Follow-up Task|Lead Nurture Sequence/i.test(text())) {
      throw new Error("Macro modal content not found.");
    }
    const done = findButton("Done");
    if (done) {
      done.click();
      await sleep(300);
    }
  });

  await check("Account related tabs and quick activities", async () => {
    await navigate("/accounts");
    await clickSelector("tbody tr");
    await clickRelatedTab("Contacts");
    expectText("Account contacts tab", ["Assign", "New", "Edit"]);
    await clickRelatedTab("Deals");
    expectText("Account deals tab", ["Assign", "New Deal", "Edit"]);
    await clickRelatedTab("Member Accounts");
    expectText("Member accounts tab", ["New Account"]);
    await clickRelatedTab("Open Activities");
    expectText("Open activities", ["Add Task", "Add Call", "Add Meeting"]);
  });

  await check("Activity alternate views", async () => {
    await navigate("/tasks");
    if (!/Kanban|Not Started|Completed/.test(text())) throw new Error("Tasks alternate view not visible.");
    await navigate("/meetings");
    if (!/Calendar|Meeting|Location/.test(text())) throw new Error("Meetings calendar/list content not visible.");
    await navigate("/calls");
    if (!/Timeline|Call Type|Outbound/.test(text())) throw new Error("Calls timeline/list content not visible.");
  });

  await check("Commerce and support workflows", async () => {
    await navigate("/quotes");
    expectText("Quotes", ["Create Sales Order"]);
    await navigate("/salesorders");
    expectText("Sales Orders", ["Create Invoice"]);
    await navigate("/invoices");
    expectText("Invoices", ["Record Payment", "Balance"]);
    await navigate("/purchaseorders");
    expectText("Purchase Orders", ["Received"]);
    await navigate("/cases");
    expectText("Cases", ["SLA", "Escalate"]);
    await navigate("/solutions");
    expectText("Solutions", ["Preview", "Helpful"]);
  });

  await check("Approvals, forecasts, and automations", async () => {
    await navigate("/approvals");
    expectText("Approvals", ["Approval Queue", "Approval Rules", "New Rule"]);
    await navigate("/forecasts");
    expectText("Forecasts", ["Commit", "Target", "Pipeline"]);
    await navigate("/automations");
    expectText("Automations", ["Workflow Rules", "New Rule", "matching records"]);
    await clickButton("New Rule");
    expectText("Automation builder", ["Module", "Condition", "Action"]);
  });

  await check("Blueprints, scoring, territories, quality, audit, portal", async () => {
    await navigate("/blueprints");
    expectText("Blueprints", ["Process Blueprint", "Transition Checklist"]);
    await navigate("/scoring");
    expectText("Scoring", ["Lead Scoring", "Assignment", "New Assignment Rule"]);
    await navigate("/territories");
    expectText("Territories", ["Territory Management", "Matched Pipeline"]);
    await navigate("/dataquality");
    expectText("Data Quality", ["Duplicate", "Quality"]);
    await navigate("/auditlogs");
    expectText("Audit Logs", ["Audit Events", "Risk", "Review"]);
    await navigate("/clientportal");
    expectText("Client Portal", ["Client Portal", "Invite"]);
  });

  await check("Documents, visits, projects, and price books", async () => {
    await navigate("/documents");
    expectText("Documents", ["Document Library", "Attach Document", "Linked module"]);
    await navigate("/visits");
    expectText("Visits", ["Website Visitors", "Follow Up", "Convert"]);
    await navigate("/projects");
    expectText("Projects", ["Delivery Projects", "Task"]);
    await navigate("/pricebooks");
    expectText("Price Books", ["Cover Missing Products", "List Price", "Discount"]);
  });

  await check("Utility drawer and setup shortcut", async () => {
    await navigate("/");
    document.querySelector('button[title="Reminders"]')?.click();
    await sleep(350);
    if (!/Activity Reminders|No activity reminders/.test(text())) throw new Error("Reminders drawer not visible.");
    document.querySelector('button[title="Recent Items"]')?.click();
    await sleep(350);
    expectText("Recent drawer", ["Recent Items"]);
    document.querySelector('button[title="Help and Accessibility"]')?.click();
    await sleep(350);
    expectText("Help drawer", ["Help and Accessibility"]);
    document.querySelector('button[title="Setup"]')?.click();
    await sleep(700);
    if (!window.location.pathname.includes("/usersadmin")) throw new Error("Setup did not route to Users Admin.");
    if (!/Users|Administrator access required|User Management/.test(text())) throw new Error("Setup page/access state not visible.");
  });

  const passed = results.filter((result) => result.status === "PASS").length;
  const failed = results.filter((result) => result.status === "FAIL").length;
  const summary = { passed, failed, runtimeErrors, results };

  console.table(results);
  console.info("Kiran CRM Chrome verification summary:", summary);

  if (failed > 0 || runtimeErrors.length > 0) {
    throw new Error(`Kiran CRM verification failed: ${failed} check(s), ${runtimeErrors.length} runtime error(s).`);
  }

  return summary;
})();
