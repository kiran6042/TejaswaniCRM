import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  FileText,
  Filter,
  LayoutDashboard,
  Mail,
  Menu,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Settings,
  SortAsc,
  Upload,
  Users,
} from "lucide-react";
import "./styles.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8090/api/crm/v1";

const modules = [
  { apiName: "Home", label: "Home", icon: LayoutDashboard },
  { apiName: "Leads", label: "Leads", icon: Users },
  { apiName: "Contacts", label: "Contacts", icon: Users },
  { apiName: "Accounts", label: "Accounts", icon: FileText },
  { apiName: "Deals", label: "Deals", icon: CircleDollarSign },
  { apiName: "Tasks", label: "Tasks", icon: CalendarDays },
  { apiName: "Meetings", label: "Meetings", icon: CalendarDays },
  { apiName: "Calls", label: "Calls", icon: Bell },
  { apiName: "Campaigns", label: "Campaigns", icon: Mail },
  { apiName: "Reports", label: "Reports", icon: BarChart3 },
];

const modulePathByName = modules.reduce((paths, module) => {
  paths[module.apiName] = module.apiName === "Home" ? "/" : `/${module.apiName.toLowerCase()}`;
  return paths;
}, {});

const moduleNameByPath = modules.reduce((paths, module) => {
  paths[modulePathByName[module.apiName]] = module.apiName;
  return paths;
}, {});
moduleNameByPath["/home"] = "Home";

function normalizePath(pathname) {
  const normalized = `/${pathname.replace(/^\/+|\/+$/g, "").toLowerCase()}`;
  return normalized === "/" ? "/" : normalized;
}

function moduleFromCurrentUrl() {
  return routeFromCurrentUrl().moduleName;
}

function routeFromCurrentUrl() {
  const normalizedPath = normalizePath(window.location.pathname);
  const [modulePath, recordId, ...extraSegments] = normalizedPath.split("/").filter(Boolean);
  const path = modulePath ? `/${modulePath}` : "/";
  const moduleName = moduleNameByPath[path];

  if (!moduleName || extraSegments.length > 0 || (recordId && moduleName === "Home")) {
    return { moduleName: "Home", recordId: null, isValid: false };
  }

  return {
    moduleName,
    recordId: recordId || null,
    isValid: true,
  };
}

function modulePath(moduleName) {
  return modulePathByName[moduleName] || "/";
}

function recordPath(moduleName, recordId) {
  return `${modulePath(moduleName)}/${recordId}`;
}

const moduleColumns = {
  Leads: ["Lead_Name", "Company", "Email", "Phone", "Lead_Source", "Lead_Status", "Owner"],
  Contacts: ["Contact_Name", "Account_Name", "Email", "Phone", "Mobile", "Owner"],
  Accounts: ["Account_Name", "Phone", "Website", "Industry", "Annual_Revenue", "Owner"],
  Deals: ["Deal_Name", "Account_Name", "Contact_Name", "Amount", "Stage", "Probability", "Closing_Date", "Owner"],
  Tasks: ["Subject", "Status", "Priority", "Due_Date", "Owner"],
  Meetings: ["Title", "Start_Time", "End_Time", "Location", "Related_Module", "Owner"],
  Calls: ["Subject", "Call_Type", "Call_Start_Time", "Call_Duration", "Related_Module", "Owner"],
  Campaigns: ["Campaign_Name", "Type", "Status", "Start_Date", "End_Date", "Owner"],
};

const dealStages = [
  { name: "Qualification", probability: 10 },
  { name: "Needs Analysis", probability: 20 },
  { name: "Value Proposition", probability: 40 },
  { name: "Negotiation", probability: 60 },
  { name: "Closed Won", probability: 100 },
  { name: "Closed Lost", probability: 0 },
];

const fallbackRecords = {
  Leads: [
    {
      id: 1001,
      Lead_Name: "Kiran Reddy",
      Company: "Test Company",
      Email: "kiran@example.com",
      Phone: "9999999999",
      Lead_Source: "Website",
      Lead_Status: "New",
      Owner: { name: "MAMILLA KIRANKUMAR REDDY" },
    },
  ],
  Contacts: [
    {
      id: 2001,
      Contact_Name: "Ravi kumar",
      Account_Name: "ZOHO",
      Email: "ravi@example.com",
      Phone: "(979) 190-5345",
      Mobile: "",
      Owner: { name: "MAMILLA KIRANKUMAR REDDY" },
    },
  ],
  Accounts: [
    {
      id: 3001,
      Account_Name: "ZOHO",
      Phone: "(979) 190-5345",
      Website: "zoho.com",
      Industry: "Software",
      Annual_Revenue: "0.00",
      Owner: { name: "MAMILLA KIRANKUMAR REDDY" },
    },
  ],
  Deals: [
    {
      id: 4001,
      Deal_Name: "ZOHO-",
      Account_Name: "ZOHO",
      Contact_Name: "Ravi kumar",
      Amount: "3420000.00",
      Stage: "Value Proposition",
      Probability: 40,
      Closing_Date: "2026-07-30",
      Owner: { name: "MAMILLA KIRANKUMAR REDDY" },
    },
  ],
  Tasks: [],
  Meetings: [],
  Calls: [],
  Campaigns: [],
};

function App() {
  const initialRoute = routeFromCurrentUrl();
  const [activeModule, setActiveModule] = useState(initialRoute.moduleName);
  const [records, setRecords] = useState(fallbackRecords);
  const [dashboard, setDashboard] = useState({
    openLeads: 1,
    accounts: 1,
    contacts: 1,
    deals: 1,
    pipelineAmount: 3420000,
  });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);
  const [createModule, setCreateModule] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [importModule, setImportModule] = useState(null);
  const [convertTarget, setConvertTarget] = useState(null);
  const [dealViewMode, setDealViewMode] = useState("kanban");
  const [reports, setReports] = useState(null);
  const [toast, setToast] = useState("");
  const [routeRecordId, setRouteRecordId] = useState(initialRoute.recordId);

  const clearTransientUi = () => {
    setSelectedRecord(null);
    setCreateModule(null);
    setEditing(null);
    setDeleteTarget(null);
    setImportModule(null);
    setConvertTarget(null);
  };

  const navigateToModule = (moduleName, { replace = false } = {}) => {
    const nextPath = modulePath(moduleName);
    if (window.location.pathname !== nextPath) {
      window.history[replace ? "replaceState" : "pushState"]({ moduleName }, "", nextPath);
    }
    setActiveModule(moduleName);
    setRouteRecordId(null);
    clearTransientUi();
  };

  const navigateToRecord = (moduleName, record) => {
    const nextPath = recordPath(moduleName, record.id);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ moduleName, recordId: String(record.id) }, "", nextPath);
    }
    setActiveModule(moduleName);
    setRouteRecordId(String(record.id));
    setSelectedRecord(record);
  };

  const loadDashboard = () => {
    return fetch(`${API_BASE}/dashboard`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Dashboard unavailable")))
      .then(setDashboard)
      .catch(() => {});
  };

  const loadModule = (moduleName) => {
    if (moduleName === "Home" || moduleName === "Reports") {
      return Promise.resolve();
    }
    return fetch(`${API_BASE}/${moduleName}?page=1&per_page=25`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Module unavailable")))
      .then((payload) => setRecords((current) => ({ ...current, [moduleName]: payload.data || [] })))
      .catch(() => {});
  };

  const loadReports = () => {
    return fetch(`${API_BASE}/reports`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Reports unavailable")))
      .then(setReports)
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const initialRoute = routeFromCurrentUrl();
    if (!initialRoute.isValid) {
      window.history.replaceState({ moduleName: initialRoute.moduleName }, "", modulePath(initialRoute.moduleName));
    }

    const handlePopState = () => {
      const route = routeFromCurrentUrl();
      setActiveModule(route.moduleName);
      setRouteRecordId(route.recordId);
      clearTransientUi();
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    loadModule(activeModule);
    if (activeModule === "Reports") {
      loadReports();
    }
  }, [activeModule]);

  useEffect(() => {
    if (!routeRecordId || activeModule === "Home" || activeModule === "Reports") {
      return;
    }

    const existingRecord = (records[activeModule] || []).find((record) => String(record.id) === String(routeRecordId));
    if (existingRecord) {
      setSelectedRecord(existingRecord);
      return;
    }

    fetch(`${API_BASE}/${activeModule}/${routeRecordId}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Record unavailable")))
      .then((payload) => {
        const record = payload.data?.[0];
        if (record) {
          setSelectedRecord(record);
        } else {
          setToast(`${singular(activeModule)} not found`);
          navigateToModule(activeModule, { replace: true });
          window.setTimeout(() => setToast(""), 3000);
        }
      })
      .catch(() => {
        setToast(`${singular(activeModule)} could not be loaded`);
        window.setTimeout(() => setToast(""), 3000);
      });
  }, [activeModule, routeRecordId, records]);

  useEffect(() => {
    const formModule = createModule || editing?.moduleName;
    if (formModule === "Contacts") {
      loadModule("Accounts");
    }
    if (formModule === "Deals") {
      loadModule("Accounts");
      loadModule("Contacts");
    }
  }, [createModule, editing]);

  const activeRecords = records[activeModule] || [];

  const openCreateLead = () => {
    navigateToModule("Leads");
    setCreateModule("Leads");
  };

  const handleRecordCreated = (moduleName) => {
    setToast(`${singular(moduleName)} created`);
    setCreateModule(null);
    loadModule(moduleName);
    loadDashboard();
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleRecordsImported = (moduleName, count) => {
    setToast(`${count} ${singular(moduleName).toLowerCase()}${count === 1 ? "" : "s"} imported`);
    setImportModule(null);
    loadModule(moduleName);
    loadDashboard();
    window.setTimeout(() => setToast(""), 3000);
  };

  const handleRecordUpdated = (moduleName) => {
    setToast(`${singular(moduleName)} updated`);
    setEditing(null);
    setSelectedRecord(null);
    loadModule(moduleName);
    loadDashboard();
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleRecordDeleted = () => {
    const target = deleteTarget;
    if (!target) return;
    fetch(`${API_BASE}/${target.moduleName}/${target.record.id}`, { method: "DELETE" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error(`${singular(target.moduleName)} could not be deleted.`)))
      .then(() => {
        setToast(`${singular(target.moduleName)} deleted`);
        setDeleteTarget(null);
        setSelectedRecord(null);
        loadModule(target.moduleName);
        loadDashboard();
        window.setTimeout(() => setToast(""), 2600);
      })
      .catch((deleteError) => {
        setToast(deleteError.message || `${singular(target.moduleName)} could not be deleted`);
        window.setTimeout(() => setToast(""), 3200);
      });
  };

  const handleLeadConverted = () => {
    setToast("Lead converted");
    setConvertTarget(null);
    setSelectedRecord(null);
    loadModule("Leads");
    loadModule("Accounts");
    loadModule("Contacts");
    loadModule("Deals");
    loadDashboard();
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleDealStageChanged = (deal, stage) => {
    fetch(`${API_BASE}/Deals/${deal.id}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Deal stage could not be updated.")))
      .then(() => {
        setToast("Deal stage updated");
        loadModule("Deals");
        loadDashboard();
        window.setTimeout(() => setToast(""), 2600);
      })
      .catch((stageError) => {
        setToast(stageError.message || "Deal stage could not be updated");
        window.setTimeout(() => setToast(""), 3200);
      });
  };

  return (
    <div className="app-shell">
      <aside className={isNavCollapsed ? "sidebar collapsed" : "sidebar"}>
        <div className="brand-row">
          <div className="brand-mark">K</div>
          {!isNavCollapsed && <strong>Kiran CRM</strong>}
          <button className="icon-button" onClick={() => setIsNavCollapsed(!isNavCollapsed)} title="Hide Menu">
            <Menu size={18} />
          </button>
        </div>
        <nav className="module-nav">
          {modules.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activeModule === item.apiName ? "nav-item active" : "nav-item"}
                key={item.apiName}
                onClick={() => navigateToModule(item.apiName)}
                title={item.label}
              >
                <Icon size={17} />
                {!isNavCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search records" />
          </div>
          <div className="top-actions">
            <button className="icon-button" title="Calendar"><CalendarDays size={18} /></button>
            <button className="icon-button" title="Settings"><Settings size={18} /></button>
            <div className="profile-dot">MR</div>
          </div>
        </header>

        {activeModule === "Home" ? (
          <Dashboard dashboard={dashboard} records={records} onCreateLead={openCreateLead} />
        ) : activeModule === "Reports" ? (
          <Reports dashboard={dashboard} reports={reports} />
        ) : (
          <ModuleView
            moduleName={activeModule}
            records={activeRecords}
            columns={moduleColumns[activeModule] || []}
            onSelect={(record) => navigateToRecord(activeModule, record)}
            onCreate={() => formConfigs[activeModule] ? setCreateModule(activeModule) : setToast(`${singular(activeModule)} create is next`)}
            onImport={() => formConfigs[activeModule] ? setImportModule(activeModule) : setToast(`${singular(activeModule)} import is next`)}
            dealViewMode={dealViewMode}
            onDealViewModeChange={setDealViewMode}
            onDealStageChange={handleDealStageChanged}
          />
        )}
      </main>

      {selectedRecord && (
        <DetailPanel
          moduleName={activeModule}
          record={selectedRecord}
          onClose={() => navigateToModule(activeModule)}
          onEdit={() => setEditing({ moduleName: activeModule, record: selectedRecord })}
          onDelete={() => setDeleteTarget({ moduleName: activeModule, record: selectedRecord })}
          onConvert={() => setConvertTarget(selectedRecord)}
        />
      )}

      {createModule && (
        <RecordFormModal
          moduleName={createModule}
          records={records}
          onClose={() => setCreateModule(null)}
          onCreated={() => handleRecordCreated(createModule)}
        />
      )}

      {editing && (
        <RecordFormModal
          moduleName={editing.moduleName}
          record={editing.record}
          records={records}
          onClose={() => setEditing(null)}
          onSaved={() => handleRecordUpdated(editing.moduleName)}
        />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          moduleName={deleteTarget.moduleName}
          record={deleteTarget.record}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleRecordDeleted}
        />
      )}

      {importModule && (
        <CsvImportModal
          moduleName={importModule}
          onClose={() => setImportModule(null)}
          onImported={(count) => handleRecordsImported(importModule, count)}
        />
      )}

      {convertTarget && (
        <LeadConvertModal
          lead={convertTarget}
          onClose={() => setConvertTarget(null)}
          onConverted={handleLeadConverted}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Dashboard({ dashboard, records, onCreateLead }) {
  const recentRecords = [...records.Leads, ...records.Contacts, ...records.Accounts, ...records.Deals].slice(0, 6);
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Welcome MAMILLA KIRANKUMAR REDDY</p>
          <h1>MAMILLA KIRANKUMAR REDDY's Home</h1>
        </div>
        <button className="primary-button" onClick={onCreateLead}><Plus size={16} /> Create Lead</button>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Open Leads" value={dashboard.openLeads} />
        <MetricCard label="Accounts" value={dashboard.accounts} />
        <MetricCard label="Contacts" value={dashboard.contacts} />
        <MetricCard label="Deals" value={dashboard.deals} />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-title">
            <h2>Amount by Stage</h2>
            <button className="icon-button"><MoreHorizontal size={18} /></button>
          </div>
          <div className="stage-chart">
            <div className="stage-bar" style={{ height: "56%" }} />
            <div className="stage-bar active" style={{ height: "82%" }} />
            <div className="stage-bar" style={{ height: "42%" }} />
            <div className="stage-bar" style={{ height: "68%" }} />
          </div>
          <p className="muted">Pipeline amount: Rs. {formatNumber(dashboard.pipelineAmount)}</p>
        </section>

        <section className="panel">
          <div className="panel-title">
            <h2>Recent Records</h2>
            <button className="text-button">View All</button>
          </div>
          <div className="compact-list">
            {recentRecords.map((record) => (
              <div className="compact-row" key={`${record.id}-${record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name}`}>
                <strong>{record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name}</strong>
                <span>{record.Company || record.Account_Name || record.Stage || record.Email || "CRM record"}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function MetricCard({ label, value }) {
  return (
    <section className="metric-card">
      <span>{label}</span>
      <strong>{typeof value === "number" ? formatNumber(value) : value}</strong>
    </section>
  );
}

function ModuleView({ moduleName, records, columns, onSelect, onCreate, onImport, dealViewMode, onDealViewModeChange, onDealStageChange }) {
  const isDealKanban = moduleName === "Deals" && dealViewMode === "kanban";

  return (
    <section className="page module-page">
      <div className="module-toolbar">
        <div>
          <button className="view-selector">All {moduleName} <ChevronDown size={16} /></button>
        </div>
        <div className="toolbar-actions">
          <button className="tool-button"><Filter size={16} /> Filter</button>
          <button className="tool-button"><SortAsc size={16} /> Sort</button>
          <button className="icon-button" title="Refresh Custom View"><RefreshCw size={16} /></button>
          <button className="tool-button" onClick={onImport}><Upload size={16} /> Import</button>
          <button className="primary-button" onClick={onCreate}><Plus size={16} /> Create {singular(moduleName)}</button>
          <button className="tool-button">More</button>
          <button className="tool-button">Actions</button>
        </div>
      </div>

      {moduleName === "Deals" && (
        <div className="view-mode-row">
          <div className="segmented-control" aria-label="Deal view mode">
            <button className={dealViewMode === "kanban" ? "active" : ""} onClick={() => onDealViewModeChange("kanban")}>Kanban</button>
            <button className={dealViewMode === "list" ? "active" : ""} onClick={() => onDealViewModeChange("list")}>List</button>
          </div>
        </div>
      )}

      {isDealKanban ? (
        <DealKanban records={records} onSelect={onSelect} onStageChange={onDealStageChange} />
      ) : (
      <div className="module-layout">
        <aside className="filter-panel">
          <h2>Filter {moduleName} by</h2>
          <FilterGroup title="System Defined Filters" items={["Activities", "Record Action", "Touched Records", "Untouched Records"]} />
          <FilterGroup title="Filter By Fields" items={columns.slice(0, 7)} />
          <FilterGroup title="Filter By Related Modules" items={["Notes", "Tasks", "Calls", "Meetings"]} />
        </aside>

        <section className="record-list">
          <table>
            <thead>
              <tr>
                {columns.map((column) => <th key={column}>{labelize(column)}</th>)}
                <th />
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1}>
                    <div className="empty-state">
                      <strong>No {moduleName} found.</strong>
                      <span>Create or import records to start working.</span>
                    </div>
                  </td>
                </tr>
              ) : records.map((record) => (
                <tr key={record.id} onClick={() => onSelect(record)}>
                  {columns.map((column) => (
                    <td key={column}>{renderValue(record[column])}</td>
                  ))}
                  <td><MoreHorizontal size={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <footer className="table-footer">Total Records {records.length}</footer>
        </section>
      </div>
      )}
    </section>
  );
}

function CsvImportModal({ moduleName, onClose, onImported }) {
  const config = formConfigs[moduleName];
  const [csvText, setCsvText] = useState("");
  const [error, setError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const csvHeaders = config.fields.map((field) => field.name).join(",");

  const loadFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text()
      .then(setCsvText)
      .catch(() => setError("CSV file could not be read."));
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    let rows;
    try {
      rows = parseCsv(csvText);
    } catch (parseError) {
      setError(parseError.message || "CSV could not be parsed.");
      return;
    }
    if (rows.length === 0) {
      setError("CSV must include at least one data row.");
      return;
    }

    const missing = rows.find((row) => config.fields.some((field) => field.required && !String(row[field.name] || "").trim()));
    if (missing) {
      setError("One or more required fields are missing.");
      return;
    }

    setIsImporting(true);
    Promise.all(rows.map((row) => {
      const form = config.fields.reduce((result, field) => {
        result[field.name] = row[field.name] ?? "";
        return result;
      }, {});
      return fetch(`${API_BASE}/${moduleName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalizePayload(form, config.fields)),
      }).then((response) => response.ok ? response.json() : Promise.reject(new Error(`${singular(moduleName)} import failed.`)));
    }))
      .then(() => onImported(rows.length))
      .catch((importError) => setError(importError.message || "Import failed."))
      .finally(() => setIsImporting(false));
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="record-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>Import {moduleName}</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>
        <div className="import-body">
          <label>
            <span>CSV File</span>
            <input type="file" accept=".csv,text/csv" onChange={loadFile} />
          </label>
          <label>
            <span>CSV Content</span>
            <textarea value={csvText} onChange={(event) => setCsvText(event.target.value)} placeholder={`${csvHeaders}\n`} />
          </label>
          <div className="import-hint">
            <strong>Expected headers</strong>
            <code>{csvHeaders}</code>
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <footer>
          <button type="button" className="tool-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={isImporting}>
            {isImporting ? "Importing..." : "Import CSV"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function DealKanban({ records, onSelect, onStageChange }) {
  const grouped = useMemo(() => {
    return dealStages.reduce((result, stage) => {
      result[stage.name] = records.filter((record) => (record.Stage || "Qualification") === stage.name);
      return result;
    }, {});
  }, [records]);

  if (records.length === 0) {
    return (
      <section className="record-list">
        <div className="empty-state">
          <strong>No Deals found.</strong>
          <span>Create or import deals to start working.</span>
        </div>
      </section>
    );
  }

  return (
    <section className="kanban-board" aria-label="Deals Kanban">
      {dealStages.map((stage) => {
        const stageRecords = grouped[stage.name] || [];
        const total = stageRecords.reduce((sum, record) => sum + Number(record.Amount || 0), 0);
        return (
          <div className="kanban-column" key={stage.name}>
            <header>
              <div>
                <h2>{stage.name}</h2>
                <span>{stageRecords.length} deals</span>
              </div>
              <strong>Rs. {formatNumber(total)}</strong>
            </header>
            <div className="kanban-card-list">
              {stageRecords.map((record) => (
                <article className="deal-card" key={record.id} onClick={() => onSelect(record)}>
                  <div>
                    <strong>{record.Deal_Name}</strong>
                    <span>{record.Account_Name || record.Contact_Name || "No account linked"}</span>
                  </div>
                  <div className="deal-card-meta">
                    <span>Rs. {formatNumber(record.Amount)}</span>
                    <span>{record.Probability ?? stage.probability}%</span>
                  </div>
                  <select
                    value={record.Stage || stage.name}
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => onStageChange(record, event.target.value)}
                    aria-label={`Change stage for ${record.Deal_Name}`}
                  >
                    {dealStages.map((option) => <option key={option.name} value={option.name}>{option.name}</option>)}
                  </select>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function RecordFormModal({ moduleName, record, records, onClose, onCreated, onSaved }) {
  const config = formConfigs[moduleName];
  const [form, setForm] = useState(() => initialForm(config.fields, record));
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    const missingField = config.fields.find((field) => field.required && !String(form[field.name] || "").trim());
    if (missingField) {
      setError(`${missingField.label} is required.`);
      return;
    }
    setIsSaving(true);
    const isEdit = Boolean(record?.id);
    fetch(`${API_BASE}/${moduleName}${isEdit ? `/${record.id}` : ""}`, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalizePayload(form, config.fields)),
    })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((payload) => {
        throw new Error(payload.message || `${singular(moduleName)} could not be created.`);
      }))
      .then(() => isEdit ? onSaved() : onCreated())
      .catch((saveError) => setError(saveError.message || `${singular(moduleName)} could not be saved.`))
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="record-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>{record?.id ? "Edit" : "Create"} {singular(moduleName)}</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>

        <div className="form-grid">
          {config.fields.map((field) => (
            <FieldInput
              key={field.name}
              field={field}
              value={form[field.name]}
              records={records}
              onChange={(value) => update(field.name, value)}
            />
          ))}
        </div>

        {error && <p className="form-error">{error}</p>}

        <footer>
          <button type="button" className="tool-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? "Saving..." : `Save ${singular(moduleName)}`}
          </button>
        </footer>
      </form>
    </div>
  );
}

function FieldInput({ field, value, records, onChange }) {
  if (field.type === "select") {
    return (
      <label>
        <span>{field.label}</span>
        <select required={field.required} value={value} onChange={(event) => onChange(event.target.value)}>
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    );
  }

  if (field.type === "record") {
    const options = records[field.module] || [];
    return (
      <label>
        <span>{field.label}</span>
        <select required={field.required} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">None</option>
          {options.map((record) => (
            <option key={record.id} value={record.id}>
              {record.Account_Name || record.Contact_Name || record.Lead_Name || record.Deal_Name}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label>
      <span>{field.label}</span>
      <input
        required={field.required}
        type={field.type || "text"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

const formConfigs = {
  Leads: {
    fields: [
      { name: "firstName", label: "First Name", sourceKey: "First_Name" },
      { name: "lastName", label: "Last Name", sourceKey: "Last_Name", required: true },
      { name: "company", label: "Company", sourceKey: "Company", required: true },
      { name: "email", label: "Email", sourceKey: "Email", type: "email" },
      { name: "phone", label: "Phone", sourceKey: "Phone" },
      { name: "leadSource", label: "Lead Source", sourceKey: "Lead_Source", type: "select", options: ["Website", "Advertisement", "Cold Call", "Employee Referral", "Partner"], defaultValue: "Website" },
      { name: "leadStatus", label: "Lead Status", sourceKey: "Lead_Status", type: "select", options: ["New", "Contacted", "Qualified", "Lost"], defaultValue: "New" },
    ],
  },
  Accounts: {
    fields: [
      { name: "accountName", label: "Account Name", sourceKey: "Account_Name", required: true },
      { name: "phone", label: "Phone", sourceKey: "Phone" },
      { name: "website", label: "Website", sourceKey: "Website" },
      { name: "industry", label: "Industry", sourceKey: "Industry" },
      { name: "accountType", label: "Account Type", sourceKey: "Account_Type", type: "select", options: ["", "Customer", "Partner", "Prospect", "Vendor"], defaultValue: "" },
      { name: "annualRevenue", label: "Annual Revenue", sourceKey: "Annual_Revenue", type: "number" },
      { name: "employees", label: "Employees", sourceKey: "Employees", type: "number" },
    ],
  },
  Contacts: {
    fields: [
      { name: "firstName", label: "First Name", sourceKey: "First_Name" },
      { name: "lastName", label: "Last Name", sourceKey: "Last_Name", required: true },
      { name: "accountId", label: "Account Name", sourceKey: "Account_Id", type: "record", module: "Accounts" },
      { name: "email", label: "Email", sourceKey: "Email", type: "email" },
      { name: "phone", label: "Phone", sourceKey: "Phone" },
      { name: "mobile", label: "Mobile", sourceKey: "Mobile" },
      { name: "title", label: "Title", sourceKey: "Title" },
      { name: "department", label: "Department", sourceKey: "Department" },
    ],
  },
  Deals: {
    fields: [
      { name: "dealName", label: "Deal Name", sourceKey: "Deal_Name", required: true },
      { name: "accountId", label: "Account Name", sourceKey: "Account_Id", type: "record", module: "Accounts" },
      { name: "contactId", label: "Contact Name", sourceKey: "Contact_Id", type: "record", module: "Contacts" },
      { name: "amount", label: "Amount", sourceKey: "Amount", type: "number" },
      { name: "stage", label: "Stage", sourceKey: "Stage", type: "select", options: ["Qualification", "Needs Analysis", "Value Proposition", "Negotiation", "Closed Won", "Closed Lost"], defaultValue: "Qualification" },
      { name: "probability", label: "Probability", sourceKey: "Probability", type: "number", defaultValue: "10" },
      { name: "closingDate", label: "Closing Date", sourceKey: "Closing_Date", type: "date" },
    ],
  },
  Tasks: {
    fields: [
      { name: "subject", label: "Subject", sourceKey: "Subject", required: true },
      { name: "status", label: "Status", sourceKey: "Status", type: "select", options: ["Not Started", "Deferred", "In Progress", "Completed"], defaultValue: "Not Started" },
      { name: "priority", label: "Priority", sourceKey: "Priority", type: "select", options: ["Low", "Normal", "High", "Highest"], defaultValue: "Normal" },
      { name: "dueDate", label: "Due Date", sourceKey: "Due_Date", type: "date" },
      { name: "relatedModule", label: "Related Module", sourceKey: "Related_Module", type: "select", options: ["", "Leads", "Contacts", "Accounts", "Deals"], defaultValue: "" },
      { name: "relatedRecordId", label: "Related Record ID", sourceKey: "Related_Record_Id", type: "number" },
    ],
  },
  Calls: {
    fields: [
      { name: "subject", label: "Subject", sourceKey: "Subject", required: true },
      { name: "callType", label: "Call Type", sourceKey: "Call_Type", type: "select", options: ["Outbound", "Inbound", "Missed"], defaultValue: "Outbound" },
      { name: "callStartTime", label: "Call Start Time", sourceKey: "Call_Start_Time", type: "datetime-local" },
      { name: "callDuration", label: "Call Duration", sourceKey: "Call_Duration" },
      { name: "relatedModule", label: "Related Module", sourceKey: "Related_Module", type: "select", options: ["", "Leads", "Contacts", "Accounts", "Deals"], defaultValue: "" },
      { name: "relatedRecordId", label: "Related Record ID", sourceKey: "Related_Record_Id", type: "number" },
    ],
  },
  Meetings: {
    fields: [
      { name: "title", label: "Title", sourceKey: "Title", required: true },
      { name: "startTime", label: "Start Time", sourceKey: "Start_Time", type: "datetime-local" },
      { name: "endTime", label: "End Time", sourceKey: "End_Time", type: "datetime-local" },
      { name: "location", label: "Location", sourceKey: "Location" },
      { name: "relatedModule", label: "Related Module", sourceKey: "Related_Module", type: "select", options: ["", "Leads", "Contacts", "Accounts", "Deals"], defaultValue: "" },
      { name: "relatedRecordId", label: "Related Record ID", sourceKey: "Related_Record_Id", type: "number" },
    ],
  },
  Campaigns: {
    fields: [
      { name: "campaignName", label: "Campaign Name", sourceKey: "Campaign_Name", required: true },
      { name: "type", label: "Type", sourceKey: "Type", type: "select", options: ["", "Advertisement", "Email", "Webinar", "Trade Show", "Public Relations"], defaultValue: "" },
      { name: "status", label: "Status", sourceKey: "Status", type: "select", options: ["Planning", "Active", "Inactive", "Completed"], defaultValue: "Planning" },
      { name: "startDate", label: "Start Date", sourceKey: "Start_Date", type: "date" },
      { name: "endDate", label: "End Date", sourceKey: "End_Date", type: "date" },
      { name: "budgetedCost", label: "Budgeted Cost", sourceKey: "Budgeted_Cost", type: "number" },
      { name: "actualCost", label: "Actual Cost", sourceKey: "Actual_Cost", type: "number" },
      { name: "expectedRevenue", label: "Expected Revenue", sourceKey: "Expected_Revenue", type: "number" },
    ],
  },
};

function initialForm(fields, record) {
  return fields.reduce((form, field) => {
    const rawValue = record ? record[field.sourceKey || field.name] : undefined;
    form[field.name] = formatFormValue(rawValue, field) || field.defaultValue || "";
    return form;
  }, {});
}

function normalizePayload(form, fields) {
  return fields.reduce((payload, field) => {
    const value = form[field.name];
    if (field.type === "number") {
      payload[field.name] = value === "" ? null : Number(value);
    } else if (field.type === "record") {
      payload[field.name] = value === "" ? null : Number(value);
    } else if (field.name === "relatedRecordId") {
      payload[field.name] = value === "" ? null : Number(value);
    } else if (field.name === "relatedModule") {
      payload[field.name] = value === "" ? null : value;
    } else {
      payload[field.name] = value;
    }
    return payload;
  }, {});
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let isQuoted = false;
  const input = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];
    if (char === '"' && isQuoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      isQuoted = !isQuoted;
    } else if (char === "," && !isQuoted) {
      row.push(value.trim());
      value = "";
    } else if (char === "\n" && !isQuoted) {
      row.push(value.trim());
      rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  if (value || row.length) {
    row.push(value.trim());
    rows.push(row);
  }
  if (isQuoted) {
    throw new Error("CSV has an unclosed quoted value.");
  }

  const nonEmptyRows = rows.filter((cells) => cells.some((cell) => cell !== ""));
  if (nonEmptyRows.length < 2) {
    return [];
  }
  const headers = nonEmptyRows[0].map((header) => header.trim());
  return nonEmptyRows.slice(1).map((cells) => {
    return headers.reduce((record, header, index) => {
      record[header] = cells[index] || "";
      return record;
    }, {});
  });
}

function formatFormValue(value, field) {
  if (value === null || value === undefined) return "";
  if (field.type === "datetime-local") return String(value).slice(0, 16);
  return String(value);
}

function FilterGroup({ title, items }) {
  return (
    <div className="filter-group">
      <h3>{title}</h3>
      {items.map((item) => (
        <label key={item}>
          <input type="checkbox" />
          <span>{labelize(item)}</span>
        </label>
      ))}
    </div>
  );
}

function ConfirmDeleteModal({ moduleName, record, onCancel, onConfirm }) {
  const title = recordTitle(record);
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="confirm-modal">
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>Delete {singular(moduleName)}</h2>
          </div>
        </header>
        <p>This will remove <strong>{title}</strong> from {moduleName}.</p>
        <footer>
          <button type="button" className="tool-button" onClick={onCancel}>Cancel</button>
          <button type="button" className="danger-button" onClick={onConfirm}>Delete</button>
        </footer>
      </section>
    </div>
  );
}

function LeadConvertModal({ lead, onClose, onConverted }) {
  const [form, setForm] = useState({
    accountName: lead.Company || "",
    createDeal: true,
    dealName: `${lead.Company || lead.Lead_Name || "New"} Deal`,
    dealAmount: "",
    closingDate: "",
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    fetch(`${API_BASE}/Leads/${lead.id}/actions/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountName: form.accountName,
        createDeal: form.createDeal,
        dealName: form.createDeal ? form.dealName : null,
        dealAmount: form.createDeal && form.dealAmount !== "" ? Number(form.dealAmount) : null,
        closingDate: form.createDeal && form.closingDate ? form.closingDate : null,
      }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Lead could not be converted.")))
      .then(onConverted)
      .catch((convertError) => setError(convertError.message || "Lead could not be converted."))
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="record-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="eyebrow">Leads</p>
            <h2>Convert Lead</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>
        <div className="form-grid">
          <label>
            <span>Account Name</span>
            <input required value={form.accountName} onChange={(event) => update("accountName", event.target.value)} />
          </label>
          <label>
            <span>Deal Name</span>
            <input disabled={!form.createDeal} value={form.dealName} onChange={(event) => update("dealName", event.target.value)} />
          </label>
          <label>
            <span>Deal Amount</span>
            <input disabled={!form.createDeal} type="number" value={form.dealAmount} onChange={(event) => update("dealAmount", event.target.value)} />
          </label>
          <label>
            <span>Closing Date</span>
            <input disabled={!form.createDeal} type="date" value={form.closingDate} onChange={(event) => update("closingDate", event.target.value)} />
          </label>
          <label className="checkbox-field">
            <input checked={form.createDeal} type="checkbox" onChange={(event) => update("createDeal", event.target.checked)} />
            <span>Create Deal</span>
          </label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <footer>
          <button type="button" className="tool-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={isSaving || lead.Converted}>
            {isSaving ? "Converting..." : "Convert"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function DetailPanel({ moduleName, record, onClose, onEdit, onDelete, onConvert }) {
  const title = recordTitle(record);
  const [activeTab, setActiveTab] = useState("Overview");
  const [relatedItems, setRelatedItems] = useState([]);
  const [noteBody, setNoteBody] = useState("");
  const [relatedError, setRelatedError] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);
  const relatedEndpoint = activeTab === "Open Activities" ? "OpenActivities" : activeTab;
  const canLoadRelated = ["Timeline", "Notes", "Open Activities"].includes(activeTab);

  const loadRelated = () => {
    if (!canLoadRelated) {
      setRelatedItems([]);
      setRelatedError("");
      return Promise.resolve();
    }
    return fetch(`${API_BASE}/${moduleName}/${record.id}/${relatedEndpoint}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error(`${activeTab} could not be loaded.`)))
      .then((payload) => {
        setRelatedItems(payload.data || []);
        setRelatedError("");
      })
      .catch((error) => {
        setRelatedItems([]);
        setRelatedError(error.message || `${activeTab} could not be loaded.`);
      });
  };

  useEffect(() => {
    setActiveTab("Overview");
    setRelatedItems([]);
    setNoteBody("");
    setRelatedError("");
  }, [moduleName, record.id]);

  useEffect(() => {
    loadRelated();
  }, [activeTab, moduleName, record.id]);

  const submitNote = (event) => {
    event.preventDefault();
    const body = noteBody.trim();
    if (!body) {
      setRelatedError("Note content is required.");
      return;
    }
    setIsSavingNote(true);
    fetch(`${API_BASE}/${moduleName}/${record.id}/Notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Note could not be saved.")))
      .then(() => {
        setNoteBody("");
        setActiveTab("Notes");
        return loadRelated();
      })
      .catch((error) => setRelatedError(error.message || "Note could not be saved."))
      .finally(() => setIsSavingNote(false));
  };

  return (
    <aside className="detail-panel">
      <header>
        <button className="text-button" onClick={onClose}>Back</button>
        <div>
          <h2>{title}</h2>
          <span>{singular(moduleName)} Details</span>
        </div>
      </header>
      <div className="detail-actions">
        <button className="primary-button">Send Email</button>
        {moduleName === "Leads" && <button className="tool-button" disabled={record.Converted} onClick={onConvert}>Convert</button>}
        <button className="tool-button" onClick={onEdit}>Edit</button>
        <button className="danger-button" onClick={onDelete}>Delete</button>
        <button className="icon-button"><MoreHorizontal size={18} /></button>
      </div>
      <nav className="related-tabs">
        {["Overview", "Timeline", "Notes", "Attachments", "Open Activities", "Emails"].map((tab) => (
          <button className={activeTab === tab ? "active" : ""} key={tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </nav>
      {activeTab === "Overview" ? (
        <>
          <section className="business-card">
            {Object.entries(record).slice(0, 8).map(([key, value]) => (
              <div key={key}>
                <span>{labelize(key)}</span>
                <strong>{renderValue(value) || "-"}</strong>
              </div>
            ))}
          </section>
          <section className="panel">
            <div className="panel-title">
              <h2>{singular(moduleName)} Information</h2>
            </div>
            <div className="field-grid">
              {Object.entries(record).map(([key, value]) => (
                <div key={key}>
                  <span>{labelize(key)}</span>
                  <strong>{renderValue(value) || "-"}</strong>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : activeTab === "Notes" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Notes</h2>
          </div>
          <form className="note-composer" onSubmit={submitNote}>
            <textarea
              maxLength={1200}
              placeholder="Add a note"
              value={noteBody}
              onChange={(event) => setNoteBody(event.target.value)}
            />
            <div>
              <span>{noteBody.length}/1200</span>
              <button type="submit" className="primary-button" disabled={isSavingNote}>
                {isSavingNote ? "Saving..." : "Add Note"}
              </button>
            </div>
          </form>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={relatedItems} emptyText="No notes yet.">
            {relatedItems.map((item) => (
              <article className="timeline-item" key={item.id}>
                <strong>{item.Note_Content}</strong>
                <span>{renderValue(item.Created_By)} - {formatDateTime(item.Created_Time)}</span>
              </article>
            ))}
          </RelatedListEmptyAware>
        </section>
      ) : canLoadRelated ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>{activeTab}</h2>
          </div>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={relatedItems} emptyText={`No ${activeTab.toLowerCase()} found.`}>
            {relatedItems.map((item) => (
              <article className="timeline-item" key={`${item.Activity_Type || "item"}-${item.id}`}>
                <div>
                  <strong>{item.Title || item.Note_Content || "Activity"}</strong>
                  <span>{item.Activity_Type || "Note"} - {item.Status || "Added"}</span>
                </div>
                <span>{formatDateTime(item.Due_Time || item.Created_Time)}</span>
              </article>
            ))}
          </RelatedListEmptyAware>
        </section>
      ) : (
        <section className="panel related-panel">
          <div className="empty-state">
            <strong>{activeTab} is next.</strong>
            <span>This related list is ready to be connected after the core workflow.</span>
          </div>
        </section>
      )}
    </aside>
  );
}

function RelatedListEmptyAware({ items, emptyText, children }) {
  if (items.length === 0) {
    return (
      <div className="empty-state related-empty">
        <strong>{emptyText}</strong>
      </div>
    );
  }
  return <div className="timeline-list">{children}</div>;
}

function recordTitle(record) {
  return record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name || record.Campaign_Name || record.Subject || record.Title || "Record";
}

function Reports({ dashboard, reports }) {
  const pipeline = reports?.salesPipeline;
  const leadStatusRows = Object.entries(reports?.leads?.byStatus || {});
  const leadSourceRows = Object.entries(reports?.leads?.bySource || {});
  const stageRows = pipeline?.byStage || [];
  const activityRows = reports?.activities || [];
  const campaignRows = reports?.campaigns || [];

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Reports</p>
          <h1>Sales Reports</h1>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Pipeline" value={`Rs. ${formatNumber(pipeline?.totalAmount ?? dashboard.pipelineAmount)}`} />
        <MetricCard label="Expected Revenue" value={`Rs. ${formatNumber(pipeline?.expectedRevenue || 0)}`} />
        <MetricCard label="Lead Count" value={dashboard.openLeads} />
        <MetricCard label="Deal Count" value={dashboard.deals} />
      </div>

      <div className="reports-grid">
        <ReportTable
          title="Sales Pipeline by Stage"
          columns={["Stage", "Deals", "Amount", "Expected Revenue"]}
          rows={stageRows.map((row) => [row.name, row.count, `Rs. ${formatNumber(row.amount)}`, `Rs. ${formatNumber(row.expectedRevenue)}`])}
          emptyText="No deal stages found."
        />
        <ReportTable
          title="Leads by Status"
          columns={["Status", "Leads"]}
          rows={leadStatusRows.map(([name, count]) => [name, count])}
          emptyText="No lead statuses found."
        />
        <ReportTable
          title="Leads by Source"
          columns={["Source", "Leads"]}
          rows={leadSourceRows.map(([name, count]) => [name, count])}
          emptyText="No lead sources found."
        />
        <ReportTable
          title="Activities by Type"
          columns={["Activity", "Count"]}
          rows={activityRows.map((row) => [row.name, row.count])}
          emptyText="No activities found."
        />
        <ReportTable
          title="Campaign Performance"
          columns={["Campaign", "Status", "Budget", "Actual", "Expected"]}
          rows={campaignRows.map((row) => [
            row.name,
            row.status || "-",
            `Rs. ${formatNumber(row.budgetedCost)}`,
            `Rs. ${formatNumber(row.actualCost)}`,
            `Rs. ${formatNumber(row.expectedRevenue)}`,
          ])}
          emptyText="No campaigns found."
        />
      </div>
    </section>
  );
}

function ReportTable({ title, columns, rows, emptyText }) {
  return (
    <section className="panel report-panel">
      <div className="panel-title">
        <h2>{title}</h2>
      </div>
      <table>
        <thead>
          <tr>
            {columns.map((column) => <th key={column}>{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty-state report-empty">
                  <strong>{emptyText}</strong>
                </div>
              </td>
            </tr>
          ) : rows.map((row, index) => (
            <tr key={`${title}-${index}`}>
              {row.map((cell, cellIndex) => <td key={`${title}-${index}-${cellIndex}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function singular(moduleName) {
  if (moduleName === "Leads") return "Lead";
  if (moduleName === "Contacts") return "Contact";
  if (moduleName === "Accounts") return "Account";
  if (moduleName === "Deals") return "Deal";
  if (moduleName === "Tasks") return "Task";
  if (moduleName === "Meetings") return "Meeting";
  if (moduleName === "Calls") return "Call";
  if (moduleName === "Campaigns") return "Campaign";
  return moduleName;
}

function labelize(value) {
  return String(value).replaceAll("_", " ");
}

function renderValue(value) {
  if (value && typeof value === "object") {
    return value.name || value.id || "";
  }
  return value ?? "";
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

function formatNumber(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN").format(number);
}

createRoot(document.getElementById("root")).render(<App />);

