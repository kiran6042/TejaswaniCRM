import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Columns3,
  Eye,
  FileText,
  Filter,
  Folder,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  Mail,
  Map,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Package,
  Plus,
  RefreshCw,
  ReceiptText,
  Search,
  Settings,
  ShoppingCart,
  SortAsc,
  Target,
  Truck,
  Upload,
  Users,
  X,
} from "lucide-react";
import "./styles.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8090/api/crm/v1";
const AUTH_STORAGE_KEY = "kiran-crm-user";
const CUSTOM_VIEWS_STORAGE_KEY = "kiran-crm-custom-views";
const HOME_WIDGET_STORAGE_KEY = "kiran-crm-home-widget";
const UTILITY_STATE_STORAGE_KEY = "kiran-crm-utility-state";
const PREVIEW_USER = {
  id: "preview",
  name: "MAMILLA KIRANKUMAR REDDY",
  email: "admin@kirancrm.local",
  role: "Administrator",
  status: "Active",
};

function storedUser() {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function storedCustomViews() {
  try {
    return JSON.parse(window.localStorage.getItem(CUSTOM_VIEWS_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function storedHomeWidget() {
  try {
    return JSON.parse(window.localStorage.getItem(HOME_WIDGET_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function storedUtilityState() {
  try {
    return JSON.parse(window.localStorage.getItem(UTILITY_STATE_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function apiFetch(url, options = {}) {
  const user = storedUser();
  const headers = new Headers(options.headers || {});
  if (user?.email) {
    headers.set("X-CRM-USER", user.email);
  }
  return fetch(url, { ...options, headers });
}

const modules = [
  { apiName: "Home", label: "Home", icon: LayoutDashboard },
  { apiName: "Leads", label: "Leads", icon: Users },
  { apiName: "Contacts", label: "Contacts", icon: Users },
  { apiName: "Accounts", label: "Accounts", icon: FileText },
  { apiName: "Deals", label: "Deals", icon: CircleDollarSign },
  { apiName: "Tasks", label: "Tasks", icon: CalendarDays },
  { apiName: "Meetings", label: "Meetings", icon: CalendarDays },
  { apiName: "Calls", label: "Calls", icon: Bell },
  { apiName: "Feeds", label: "Feeds", icon: MessageSquare },
  { apiName: "Campaigns", label: "Campaigns", icon: Mail },
  { apiName: "Documents", label: "Documents", icon: Folder },
  { apiName: "Visits", label: "Visits", icon: Eye },
  { apiName: "Projects", label: "Projects", icon: Briefcase },
  { apiName: "Products", label: "Products", icon: Package },
  { apiName: "PriceBooks", label: "Price Books", icon: BookOpen },
  { apiName: "Vendors", label: "Vendors", icon: Truck },
  { apiName: "Quotes", label: "Quotes", icon: ReceiptText },
  { apiName: "SalesOrders", label: "Sales Orders", icon: ShoppingCart },
  { apiName: "PurchaseOrders", label: "Purchase Orders", icon: Truck },
  { apiName: "Invoices", label: "Invoices", icon: ReceiptText },
  { apiName: "Cases", label: "Cases", icon: HelpCircle },
  { apiName: "Solutions", label: "Solutions", icon: Lightbulb },
  { apiName: "Forecasts", label: "Forecasts", icon: Target },
  { apiName: "Automations", label: "Automations", icon: RefreshCw },
  { apiName: "Blueprints", label: "Blueprints", icon: Columns3 },
  { apiName: "Scoring", label: "Scoring", icon: SortAsc },
  { apiName: "Territories", label: "Territories", icon: Map },
  { apiName: "DataQuality", label: "Data Quality", icon: CheckCircle2 },
  { apiName: "AuditLogs", label: "Audit Logs", icon: Eye },
  { apiName: "ClientPortal", label: "Client Portal", icon: Users },
  { apiName: "Reports", label: "Reports", icon: BarChart3 },
  { apiName: "ApiExplorer", label: "APIs", icon: FileText },
  { apiName: "Approvals", label: "Approvals", icon: CheckCircle2 },
  { apiName: "UsersAdmin", label: "Users", icon: Settings, adminOnly: true },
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

function isAdmin(user) {
  return user?.role === "Administrator";
}

function recordPath(moduleName, recordId) {
  return `${modulePath(moduleName)}/${recordId}`;
}

const moduleColumns = {
  Leads: ["Lead_Name", "Company", "Email", "Phone", "Mobile", "Lead_Source", "Lead_Status", "Industry", "City", "Owner"],
  Contacts: ["Contact_Name", "Account_Name", "Email", "Phone", "Mobile", "Title", "Department", "Lead_Source", "Owner"],
  Accounts: ["Account_Name", "Phone", "Website", "Industry", "Account_Type", "Annual_Revenue", "Employees", "Billing_City", "Owner"],
  Deals: ["Deal_Name", "Account_Name", "Contact_Name", "Amount", "Stage", "Probability", "Closing_Date", "Type", "Next_Step", "Owner"],
  Tasks: ["Subject", "Status", "Priority", "Due_Date", "Owner"],
  Meetings: ["Title", "Start_Time", "End_Time", "Location", "Related_Module", "Owner"],
  Calls: ["Subject", "Call_Type", "Call_Start_Time", "Call_Duration", "Related_Module", "Owner"],
  Campaigns: ["Campaign_Name", "Type", "Status", "Start_Date", "End_Date", "Owner"],
};

const savedViews = {
  Leads: ["All Leads", "My Leads", "Open Leads", "Converted Leads"],
  Contacts: ["All Contacts", "My Contacts"],
  Accounts: ["All Accounts", "My Accounts"],
  Deals: ["All Deals", "My Deals", "Open Deals", "Won Deals"],
  Tasks: ["All Tasks", "My Tasks", "Open Tasks", "Completed Tasks"],
  Meetings: ["All Meetings", "My Meetings"],
  Calls: ["All Calls", "My Calls"],
  Campaigns: ["All Campaigns", "My Campaigns", "Active Campaigns"],
};

function defaultListOptions(moduleName) {
  const columns = moduleColumns[moduleName] || [];
  return {
    page: 1,
    perPage: 25,
    sortBy: "Created_Time",
    sortOrder: "desc",
    view: savedViews[moduleName]?.[0] || `All ${moduleName}`,
    filterField: columns[0] || "",
    filterOperator: "contains",
    filterValue: "",
    relatedFilter: "All",
    advancedCriteria: "",
    visibleColumns: columns,
  };
}

const filterOperatorOptions = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "starts_with", label: "Starts with" },
  { value: "is_empty", label: "Is empty" },
  { value: "is_not_empty", label: "Is not empty" },
];

const relatedFilterOptions = {
  Leads: ["All", "Has Notes", "Has Open Activities", "Has Campaigns"],
  Contacts: ["All", "Has Deals", "Has Open Activities", "Has Campaigns", "Has Reporting Contacts"],
  Accounts: ["All", "Has Contacts", "Has Deals", "Has Member Accounts", "Has Campaigns"],
  Deals: ["All", "Has Contacts", "Has Open Activities", "Has Campaigns", "Has Competitors"],
  Campaigns: ["All", "Has Leads", "Has Contacts", "Has Deals"],
};

function customViewFromMetadata(moduleName, view) {
  const columns = moduleColumns[moduleName] || [];
  const visibleColumns = Array.isArray(view.fields) && view.fields.length ? view.fields : columns.slice(0, 5);
  return {
    id: view.id,
    persistedId: view.system_defined ? null : view.id,
    name: view.display_value || view.api_name,
    filterField: view.filter_field || view.criteria?.field || columns[0] || "",
    filterOperator: view.filter_operator || view.criteria?.comparator || "contains",
    filterValue: view.filter_value ?? view.criteria?.value ?? "",
    relatedFilter: view.related_filter || "All",
    advancedCriteria: view.criteria_expression || "",
    sortBy: view.sort_by || "Created_Time",
    sortOrder: view.sort_order || "asc",
    perPage: view.per_page || 25,
    visibleColumns,
  };
}

function saveCustomViewsLocally(viewsByModule) {
  window.localStorage.setItem(CUSTOM_VIEWS_STORAGE_KEY, JSON.stringify(viewsByModule));
}

function criteriaRowsFromExpression(expression, columns) {
  if (!expression?.trim()) {
    return [{ field: columns[0] || "", operator: "equals", value: "" }];
  }
  const joiner = /\s+or\s+/i.test(expression) ? /\s+or\s+/i : /\s+and\s+/i;
  const rows = expression.split(joiner).map((clause) => {
    const cleanClause = clause.trim().replace(/^\(|\)$/g, "");
    const [field = columns[0] || "", operator = "equals", value = ""] = cleanClause.split(":");
    return {
      field: columns.includes(field.trim()) ? field.trim() : columns[0] || "",
      operator: filterOperatorOptions.some((option) => option.value === operator.trim()) ? operator.trim() : "equals",
      value: value.trim(),
    };
  }).filter((row) => row.field);
  return rows.length ? rows : [{ field: columns[0] || "", operator: "equals", value: "" }];
}

function buildCriteriaExpression(rows, matchMode) {
  const clauses = rows
    .filter((row) => row.field && (["is_empty", "is_not_empty"].includes(row.operator) || String(row.value || "").trim()))
    .map((row) => `(${row.field}:${row.operator}:${String(row.value || "").trim()})`);
  return clauses.join(` ${matchMode === "or" ? "or" : "and"} `);
}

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

const initialFeedPosts = [
  {
    id: 1,
    author: "Sales Rep One",
    body: "Qualified a website lead and scheduled first discovery call.",
    module: "Leads",
    createdAt: "Today 10:15 AM",
  },
  {
    id: 2,
    author: "MAMILLA KIRANKUMAR REDDY",
    body: "Pipeline review completed for open negotiation deals.",
    module: "Deals",
    createdAt: "Yesterday 5:40 PM",
  },
];

const initialDocuments = [
  { id: 1, name: "Proposal - UrbanNest.pdf", module: "Deals", relatedRecord: "UrbanNest Expansion", owner: "Sales Rep One", type: "PDF", size: "248 KB", updatedAt: "Today" },
  { id: 2, name: "Lead qualification notes.docx", module: "Leads", relatedRecord: "Kiran Reddy", owner: "MAMILLA KIRANKUMAR REDDY", type: "DOCX", size: "86 KB", updatedAt: "Yesterday" },
  { id: 3, name: "Campaign budget.xlsx", module: "Campaigns", relatedRecord: "Website nurture campaign", owner: "Sales Rep One", type: "XLSX", size: "112 KB", updatedAt: "May 29" },
];

const initialVisits = [
  { id: 1, visitor: "Anonymous visitor", company: "UrbanNest", page: "/pricing", source: "Google Ads", status: "Hot", lastSeen: "2 min ago" },
  { id: 2, visitor: "neha@urbannest.example", company: "UrbanNest", page: "/demo", source: "Email Campaign", status: "Known", lastSeen: "18 min ago" },
  { id: 3, visitor: "Anonymous visitor", company: "Unknown", page: "/features", source: "Direct", status: "New", lastSeen: "1 hr ago" },
];

const initialProjects = [
  {
    id: 1,
    name: "UrbanNest CRM rollout",
    account: "UrbanNest",
    deal: "UrbanNest Expansion",
    owner: "Sales Rep One",
    status: "In Progress",
    dueDate: "2026-06-20",
    progress: 62,
    milestones: [
      { name: "Kickoff completed", status: "Completed", dueDate: "2026-06-02" },
      { name: "Data migration", status: "In Progress", dueDate: "2026-06-10" },
      { name: "Training", status: "Not Started", dueDate: "2026-06-18" },
    ],
  },
  {
    id: 2,
    name: "Campaign analytics setup",
    account: "Acme Retail",
    deal: "Campaign Retainer",
    owner: "MAMILLA KIRANKUMAR REDDY",
    status: "Planning",
    dueDate: "2026-07-04",
    progress: 18,
    milestones: [
      { name: "Scope", status: "Completed", dueDate: "2026-06-04" },
      { name: "Dashboards", status: "Planning", dueDate: "2026-06-20" },
      { name: "Handoff", status: "Not Started", dueDate: "2026-07-04" },
    ],
  },
];

const initialProducts = [
  {
    id: 1,
    name: "CRM Implementation Package",
    code: "CRM-IMPL",
    category: "Services",
    vendor: "Kiran CRM",
    unitPrice: 125000,
    taxRate: 18,
    stock: "Unlimited",
    status: "Active",
  },
  {
    id: 2,
    name: "Sales Automation Seats",
    code: "SA-SEAT",
    category: "Subscription",
    vendor: "Kiran CRM",
    unitPrice: 2400,
    taxRate: 18,
    stock: "250",
    status: "Active",
  },
  {
    id: 3,
    name: "Data Migration Sprint",
    code: "DATA-MIG",
    category: "Services",
    vendor: "Partner Network",
    unitPrice: 60000,
    taxRate: 18,
    stock: "Unlimited",
    status: "Inactive",
  },
];

const initialPriceBooks = [
  {
    id: 1,
    name: "Standard Price Book",
    owner: "MAMILLA KIRANKUMAR REDDY",
    currency: "INR",
    status: "Active",
    description: "Default selling prices for direct sales.",
    entries: [
      { product: "CRM Implementation Package", listPrice: 125000, discount: 0 },
      { product: "Sales Automation Seats", listPrice: 2400, discount: 0 },
      { product: "Data Migration Sprint", listPrice: 60000, discount: 0 },
    ],
  },
  {
    id: 2,
    name: "Enterprise Expansion",
    owner: "Sales Rep One",
    currency: "INR",
    status: "Active",
    description: "Volume pricing for larger account expansions.",
    entries: [
      { product: "CRM Implementation Package", listPrice: 118750, discount: 5 },
      { product: "Sales Automation Seats", listPrice: 2040, discount: 15 },
      { product: "Data Migration Sprint", listPrice: 54000, discount: 10 },
    ],
  },
  {
    id: 3,
    name: "Partner Services",
    owner: "MAMILLA KIRANKUMAR REDDY",
    currency: "INR",
    status: "Inactive",
    description: "Legacy partner price list retained for reference.",
    entries: [
      { product: "Data Migration Sprint", listPrice: 51000, discount: 15 },
      { product: "CRM Implementation Package", listPrice: 112500, discount: 10 },
    ],
  },
];

const initialVendors = [
  {
    id: 1,
    name: "Partner Network",
    category: "Services",
    owner: "MAMILLA KIRANKUMAR REDDY",
    email: "partners@example.com",
    phone: "(040) 555-0198",
    status: "Active",
    openPurchaseOrders: 1,
    spend: 60000,
  },
  {
    id: 2,
    name: "Cloud Fulfillment India",
    category: "Subscription",
    owner: "Sales Rep One",
    email: "ops@example.com",
    phone: "(080) 555-0122",
    status: "Active",
    openPurchaseOrders: 1,
    spend: 48000,
  },
  {
    id: 3,
    name: "Legacy Data Services",
    category: "Implementation",
    owner: "MAMILLA KIRANKUMAR REDDY",
    email: "billing@example.com",
    phone: "(022) 555-0144",
    status: "Inactive",
    openPurchaseOrders: 0,
    spend: 18000,
  },
];

const initialQuotes = [
  {
    id: 1,
    subject: "UrbanNest expansion quote",
    account: "UrbanNest",
    deal: "UrbanNest Expansion",
    stage: "Draft",
    validUntil: "2026-06-18",
    owner: "Sales Rep One",
    discount: 5,
    lineItems: [
      { product: "CRM Implementation Package", quantity: 1, unitPrice: 125000, taxRate: 18 },
      { product: "Sales Automation Seats", quantity: 20, unitPrice: 2400, taxRate: 18 },
    ],
  },
  {
    id: 2,
    subject: "Acme campaign services",
    account: "Acme Retail",
    deal: "Campaign Retainer",
    stage: "Sent",
    validUntil: "2026-06-12",
    owner: "MAMILLA KIRANKUMAR REDDY",
    discount: 0,
    lineItems: [
      { product: "Data Migration Sprint", quantity: 1, unitPrice: 60000, taxRate: 18 },
    ],
  },
];

const initialSalesOrders = [
  {
    id: 1,
    subject: "SO-UrbanNest-2026-001",
    account: "UrbanNest",
    quote: "UrbanNest expansion quote",
    status: "Confirmed",
    dueDate: "2026-06-25",
    owner: "Sales Rep One",
    fulfillment: "Implementation scheduled",
    amount: 204140,
  },
  {
    id: 2,
    subject: "SO-Acme-2026-002",
    account: "Acme Retail",
    quote: "Acme campaign services",
    status: "Created",
    dueDate: "2026-07-02",
    owner: "MAMILLA KIRANKUMAR REDDY",
    fulfillment: "Awaiting confirmation",
    amount: 70800,
  },
];

const initialPurchaseOrders = [
  {
    id: 1,
    subject: "PO-PartnerNetwork-2026-001",
    vendor: "Partner Network",
    status: "Approved",
    dueDate: "2026-06-14",
    owner: "MAMILLA KIRANKUMAR REDDY",
    amount: 60000,
    received: 0,
    products: ["Data Migration Sprint"],
  },
  {
    id: 2,
    subject: "PO-CloudFulfillment-2026-002",
    vendor: "Cloud Fulfillment India",
    status: "Created",
    dueDate: "2026-06-22",
    owner: "Sales Rep One",
    amount: 48000,
    received: 0,
    products: ["Sales Automation Seats"],
  },
];

const initialInvoices = [
  {
    id: 1,
    subject: "INV-UrbanNest-2026-001",
    account: "UrbanNest",
    salesOrder: "SO-UrbanNest-2026-001",
    status: "Partially Paid",
    dueDate: "2026-06-30",
    owner: "Sales Rep One",
    amount: 204140,
    balance: 102070,
  },
  {
    id: 2,
    subject: "INV-Acme-2026-002",
    account: "Acme Retail",
    salesOrder: "SO-Acme-2026-002",
    status: "Draft",
    dueDate: "2026-07-09",
    owner: "MAMILLA KIRANKUMAR REDDY",
    amount: 70800,
    balance: 70800,
  },
];

const initialCases = [
  {
    id: 1,
    subject: "Portal login not working",
    account: "UrbanNest",
    contact: "Neha Sharma",
    channel: "Email",
    priority: "High",
    status: "New",
    owner: "Sales Rep One",
    dueDate: "2026-06-02",
    ageHours: 7,
    slaDue: "Today 4:00 PM",
    topic: "Access",
  },
  {
    id: 2,
    subject: "Need invoice tax breakup",
    account: "Acme Retail",
    contact: "Ravi Kumar",
    channel: "Phone",
    priority: "Medium",
    status: "Working",
    owner: "MAMILLA KIRANKUMAR REDDY",
    dueDate: "2026-06-05",
    ageHours: 19,
    slaDue: "Tomorrow 11:30 AM",
    topic: "Billing",
  },
  {
    id: 3,
    subject: "Implementation checklist request",
    account: "UrbanNest",
    contact: "Neha Sharma",
    channel: "Web",
    priority: "Low",
    status: "Closed",
    owner: "Sales Rep One",
    dueDate: "2026-05-29",
    ageHours: 4,
    slaDue: "Met",
    topic: "Onboarding",
    solution: "Implementation kickoff checklist",
  },
];

const initialSolutions = [
  {
    id: 1,
    title: "Reset a user password",
    category: "Access",
    status: "Published",
    owner: "MAMILLA KIRANKUMAR REDDY",
    usedInCases: 3,
    helpfulVotes: 12,
    summary: "Verify the user email, send the password reset link, and confirm access after reset.",
    updatedAt: "2026-05-30",
  },
  {
    id: 2,
    title: "Prepare quote tax breakup",
    category: "Billing",
    status: "Draft",
    owner: "Sales Rep One",
    usedInCases: 1,
    helpfulVotes: 3,
    summary: "Explain CGST, SGST, discount, and final amount lines before sending invoices.",
    updatedAt: "2026-05-28",
  },
  {
    id: 3,
    title: "Implementation kickoff checklist",
    category: "Onboarding",
    status: "Published",
    owner: "MAMILLA KIRANKUMAR REDDY",
    usedInCases: 5,
    helpfulVotes: 18,
    summary: "Share kickoff scope, migration checklist, training plan, and owner responsibilities.",
    updatedAt: "2026-05-27",
  },
];

const initialApprovalRules = [
  {
    id: 1,
    name: "High value deal review",
    moduleName: "Deals",
    condition: "Amount above Rs. 100,000",
    approver: "Administrator",
    active: true,
  },
  {
    id: 2,
    name: "New lead quality check",
    moduleName: "Leads",
    condition: "Lead source is Website",
    approver: "Sales Manager",
    active: true,
  },
  {
    id: 3,
    name: "Contact data approval",
    moduleName: "Contacts",
    condition: "Email or phone changed",
    approver: "Data Steward",
    active: false,
  },
];

const forecastCategories = ["Pipeline", "Best Case", "Commit", "Omitted"];

const initialWorkflowRules = [
  {
    id: 1,
    name: "Website lead follow-up",
    moduleName: "Leads",
    trigger: "Record Created",
    condition: "Lead source is Website",
    action: "Create follow-up task",
    active: true,
    runs: 2,
    lastRun: "Today 10:15 AM",
  },
  {
    id: 2,
    name: "High value deal alert",
    moduleName: "Deals",
    trigger: "Stage Updated",
    condition: "Amount above Rs. 100,000",
    action: "Notify owner",
    active: true,
    runs: 1,
    lastRun: "Yesterday 5:40 PM",
  },
  {
    id: 3,
    name: "Case escalation reminder",
    moduleName: "Cases",
    trigger: "SLA Risk",
    condition: "Priority is High",
    action: "Escalate record",
    active: false,
    runs: 0,
    lastRun: "Never",
  },
];

const initialWorkflowLogs = [
  { id: 1, ruleName: "Website lead follow-up", moduleName: "Leads", recordName: "Kiran Reddy", result: "Task queued", time: "Today 10:15 AM" },
  { id: 2, ruleName: "High value deal alert", moduleName: "Deals", recordName: "ZOHO-", result: "Owner notified", time: "Yesterday 5:40 PM" },
];

const initialBlueprints = [
  {
    id: "deal-sales-process",
    name: "Deal Sales Process",
    moduleName: "Deals",
    owner: "Sales Manager",
    active: true,
    stages: ["Qualification", "Needs Analysis", "Value Proposition", "Negotiation", "Closed Won"],
    checklist: ["Decision maker identified", "Budget confirmed", "Next step captured"],
  },
  {
    id: "lead-qualification",
    name: "Lead Qualification",
    moduleName: "Leads",
    owner: "Sales Manager",
    active: true,
    stages: ["New", "Contacted", "Qualified", "Converted"],
    checklist: ["Company verified", "Email or phone available", "Lead source reviewed"],
  },
  {
    id: "case-resolution",
    name: "Case Resolution",
    moduleName: "Cases",
    owner: "Support Manager",
    active: false,
    stages: ["New", "Working", "Escalated", "Closed"],
    checklist: ["Customer updated", "Solution linked", "SLA reviewed"],
  },
];

const initialBlueprintTransitions = [
  { id: 1, blueprintName: "Deal Sales Process", recordName: "ZOHO-", from: "Needs Analysis", to: "Value Proposition", user: "MAMILLA KIRANKUMAR REDDY", time: "Yesterday 5:40 PM" },
  { id: 2, blueprintName: "Lead Qualification", recordName: "Kiran Reddy", from: "New", to: "Contacted", user: "Sales Rep One", time: "Today 10:15 AM" },
];

const initialScoringRules = [
  { id: 1, name: "Website source", field: "Lead_Source", operator: "equals", value: "Website", score: 25, active: true },
  { id: 2, name: "Email available", field: "Email", operator: "is present", value: "", score: 15, active: true },
  { id: 3, name: "Company captured", field: "Company", operator: "is present", value: "", score: 20, active: true },
  { id: 4, name: "Qualified status", field: "Lead_Status", operator: "equals", value: "Qualified", score: 30, active: true },
];

const initialAssignmentRules = [
  { id: 1, name: "Hot website leads", condition: "Score above 50", owner: "Sales Rep One", active: true },
  { id: 2, name: "Unqualified leads", condition: "Status is New", owner: "MAMILLA KIRANKUMAR REDDY", active: true },
];

const initialAssignmentLogs = [
  { id: 1, leadName: "Kiran Reddy", ruleName: "Hot website leads", owner: "Sales Rep One", time: "Today 10:15 AM" },
];

const initialTerritories = [
  {
    id: 1,
    name: "India Enterprise",
    region: "India",
    owner: "MAMILLA KIRANKUMAR REDDY",
    rule: "Industry is Software",
    target: 5000000,
    active: true,
  },
  {
    id: 2,
    name: "Growth Accounts",
    region: "APAC",
    owner: "Sales Rep One",
    rule: "Annual revenue below Rs. 1,000,000",
    target: 1500000,
    active: true,
  },
  {
    id: 3,
    name: "Support Expansion",
    region: "Existing Customers",
    owner: "Support Manager",
    rule: "Has open cases",
    target: 750000,
    active: false,
  },
];

const initialTerritoryLogs = [
  { id: 1, recordName: "ZOHO", territoryName: "India Enterprise", owner: "MAMILLA KIRANKUMAR REDDY", time: "Yesterday 5:40 PM" },
];

const initialDataQualityLogs = [
  { id: 1, moduleName: "Leads", subject: "Lead source normalized", action: "Standardized", time: "Today 9:20 AM" },
  { id: 2, moduleName: "Accounts", subject: "Duplicate account review", action: "Reviewed", time: "Yesterday 4:10 PM" },
];

const initialAuditEvents = [
  {
    id: 1,
    moduleName: "Leads",
    action: "Record Created",
    actor: "Sales Rep One",
    recordName: "Kiran Reddy",
    time: "Today 10:15 AM",
    risk: "Low",
    detail: "Lead created from website source.",
  },
  {
    id: 2,
    moduleName: "Deals",
    action: "Stage Updated",
    actor: "MAMILLA KIRANKUMAR REDDY",
    recordName: "ZOHO-",
    time: "Yesterday 5:40 PM",
    risk: "Medium",
    detail: "Deal moved to Value Proposition.",
  },
  {
    id: 3,
    moduleName: "Users",
    action: "Permission Changed",
    actor: "Administrator",
    recordName: "Sales Rep One",
    time: "May 30 6:05 PM",
    risk: "High",
    detail: "User role and active access reviewed.",
  },
  {
    id: 4,
    moduleName: "Data Quality",
    action: "Duplicate Merged",
    actor: "Data Steward",
    recordName: "ZOHO",
    time: "May 30 4:10 PM",
    risk: "Medium",
    detail: "Duplicate account candidate marked merged.",
  },
];

const initialPortalUsers = [
  {
    id: 1,
    contactName: "Neha Sharma",
    account: "UrbanNest",
    email: "neha@urbannest.example",
    status: "Invited",
    access: ["Cases", "Invoices", "Documents"],
    lastLogin: "Never",
  },
  {
    id: 2,
    contactName: "Ravi Kumar",
    account: "Acme Retail",
    email: "ravi@example.com",
    status: "Active",
    access: ["Cases", "Documents"],
    lastLogin: "Today 8:45 AM",
  },
];

const initialPortalActivity = [
  { id: 1, contactName: "Ravi Kumar", action: "Viewed invoice", item: "INV-Acme-2026-002", time: "Today 8:45 AM" },
  { id: 2, contactName: "Neha Sharma", action: "Invitation sent", item: "Client Portal", time: "Yesterday 3:20 PM" },
];

const demoNames = ["UrbanNest", "Acme Retail", "Northwind Labs", "BluePeak Health", "MetroBuild", "EduCore", "FinTrust", "GreenRoute", "CloudNova", "Vertex Foods"];
const demoOwners = ["MAMILLA KIRANKUMAR REDDY", "Sales Rep One", "Support Manager", "Data Steward"];
const demoCities = ["Hyderabad", "Bengaluru", "Pune", "Mumbai", "Chennai", "Delhi", "Kochi", "Ahmedabad"];

function demoNumber(index) {
  return String(index).padStart(3, "0");
}

function expandToCount(base, count, factory) {
  const items = [...base];
  for (let index = items.length + 1; index <= count; index += 1) {
    items.push(factory(index, items));
  }
  return items;
}

function demoAccount(index) {
  return `${demoNames[index % demoNames.length]} ${demoCities[index % demoCities.length]}`;
}

function demoProductName(index) {
  const products = ["CRM Implementation Package", "Sales Automation Seats", "Data Migration Sprint", "Support Desk Add-on", "Analytics Dashboard Pack", "Portal Access Bundle"];
  return `${products[index % products.length]} ${demoNumber(index)}`;
}

function demoLineItems(index) {
  return [
    { product: demoProductName(index), quantity: 1 + (index % 5), unitPrice: 18000 + index * 750, taxRate: 18 },
    { product: demoProductName(index + 1), quantity: 2 + (index % 8), unitPrice: 2400 + index * 90, taxRate: 18 },
  ];
}

function demoAmountFromLines(lineItems, discount = 0) {
  const gross = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice * (1 + item.taxRate / 100), 0);
  return Math.round(gross * (1 - discount / 100));
}

function buildDemoLocalData() {
  const products = expandToCount(initialProducts, 100, (index) => ({
    id: index,
    name: demoProductName(index),
    code: `SKU-${demoNumber(index)}`,
    category: ["Services", "Subscription", "Implementation", "Support"][index % 4],
    vendor: ["Kiran CRM", "Partner Network", "Cloud Fulfillment India", "Legacy Data Services"][index % 4],
    unitPrice: 2400 + index * 1250,
    taxRate: 18,
    stock: index % 3 === 0 ? "Unlimited" : String(40 + index * 3),
    status: index % 7 === 0 ? "Inactive" : "Active",
  }));

  const vendors = expandToCount(initialVendors, 100, (index) => ({
    id: index,
    name: `Demo Vendor ${demoNumber(index)} ${demoCities[index % demoCities.length]}`,
    category: ["Services", "Subscription", "Implementation", "Training"][index % 4],
    owner: demoOwners[index % demoOwners.length],
    email: `vendor${demoNumber(index)}@kirandemo.example`,
    phone: `(0${index % 9}${index % 7}) 555-${String(1000 + index).slice(-4)}`,
    status: index % 8 === 0 ? "Inactive" : "Active",
    openPurchaseOrders: index % 5,
    spend: 25000 + index * 3200,
  }));

  const quotes = expandToCount(initialQuotes, 100, (index) => {
    const discount = index % 6;
    return {
      id: index,
      subject: `Demo quote ${demoNumber(index)} - ${demoAccount(index)}`,
      account: demoAccount(index),
      deal: `Kiran Demo Deal ${demoNumber(index)}`,
      stage: ["Draft", "Sent", "Accepted", "Rejected"][index % 4],
      validUntil: `2026-${String(6 + (index % 6)).padStart(2, "0")}-${String(10 + (index % 18)).padStart(2, "0")}`,
      owner: demoOwners[index % demoOwners.length],
      discount,
      lineItems: demoLineItems(index),
    };
  });

  const salesOrders = expandToCount(initialSalesOrders, 100, (index) => ({
    id: index,
    subject: `SO-DEMO-2026-${demoNumber(index)}`,
    account: demoAccount(index),
    quote: `Demo quote ${demoNumber(index)} - ${demoAccount(index)}`,
    status: ["Created", "Confirmed", "Packed", "Delivered"][index % 4],
    dueDate: `2026-${String(6 + (index % 6)).padStart(2, "0")}-${String(12 + (index % 16)).padStart(2, "0")}`,
    owner: demoOwners[index % demoOwners.length],
    fulfillment: index % 2 === 0 ? "Implementation scheduled" : "Awaiting customer confirmation",
    amount: demoAmountFromLines(demoLineItems(index), index % 6),
  }));

  const purchaseOrders = expandToCount(initialPurchaseOrders, 100, (index) => ({
    id: index,
    subject: `PO-DEMO-2026-${demoNumber(index)}`,
    vendor: vendors[(index - 1) % vendors.length].name,
    status: ["Created", "Approved", "Partially Received", "Received"][index % 4],
    dueDate: `2026-${String(6 + (index % 6)).padStart(2, "0")}-${String(8 + (index % 20)).padStart(2, "0")}`,
    owner: demoOwners[index % demoOwners.length],
    amount: 18000 + index * 2100,
    received: index % 4,
    products: [products[(index - 1) % products.length].name],
  }));

  const invoices = expandToCount(initialInvoices, 100, (index) => {
    const amount = salesOrders[(index - 1) % salesOrders.length].amount;
    const paid = index % 4 === 0;
    return {
      id: index,
      subject: `INV-DEMO-2026-${demoNumber(index)}`,
      account: demoAccount(index),
      salesOrder: `SO-DEMO-2026-${demoNumber(index)}`,
      status: paid ? "Paid" : index % 3 === 0 ? "Partially Paid" : "Draft",
      dueDate: `2026-${String(7 + (index % 5)).padStart(2, "0")}-${String(5 + (index % 20)).padStart(2, "0")}`,
      owner: demoOwners[index % demoOwners.length],
      amount,
      balance: paid ? 0 : Math.round(amount / (index % 3 === 0 ? 2 : 1)),
    };
  });

  return {
    feedPosts: expandToCount(initialFeedPosts, 100, (index) => ({
      id: index,
      author: demoOwners[index % demoOwners.length],
      body: `Demo activity ${demoNumber(index)}: ${demoAccount(index)} moved forward with a CRM workflow update.`,
      module: ["Leads", "Deals", "Cases", "Invoices"][index % 4],
      record: index % 2 === 0 ? `Kiran Demo Deal ${demoNumber(index)}` : demoAccount(index),
      createdAt: `${index % 12 + 1} hrs ago`,
    })),
    documents: expandToCount(initialDocuments, 100, (index) => ({
      id: index,
      name: `Demo-${demoNumber(index)}-${["proposal", "invoice", "scope", "case-note"][index % 4]}.${["pdf", "xlsx", "docx"][index % 3]}`,
      module: ["Deals", "Accounts", "Cases", "Projects"][index % 4],
      relatedRecord: demoAccount(index),
      owner: demoOwners[index % demoOwners.length],
      type: ["PDF", "XLSX", "DOCX"][index % 3],
      size: `${80 + index * 4} KB`,
      updatedAt: `${index % 28 + 1} days ago`,
    })),
    visits: expandToCount(initialVisits, 100, (index) => ({
      id: index,
      visitor: index % 2 === 0 ? `visitor${demoNumber(index)}@kirandemo.example` : "Anonymous visitor",
      company: demoAccount(index),
      page: ["/pricing", "/demo", "/features", "/support"][index % 4],
      source: ["Google Ads", "Email Campaign", "Direct", "Partner"][index % 4],
      status: ["Hot", "Known", "New", "Nurture"][index % 4],
      lastSeen: `${index % 59 + 1} min ago`,
    })),
    projects: expandToCount(initialProjects, 100, (index) => ({
      id: index,
      name: `${demoAccount(index)} rollout ${demoNumber(index)}`,
      account: demoAccount(index),
      deal: `Kiran Demo Deal ${demoNumber(index)}`,
      owner: demoOwners[index % demoOwners.length],
      status: ["Planning", "In Progress", "At Risk", "Completed"][index % 4],
      dueDate: `2026-${String(7 + (index % 5)).padStart(2, "0")}-${String(8 + (index % 20)).padStart(2, "0")}`,
      progress: (index * 7) % 100,
      milestones: [
        { name: "Kickoff", status: "Completed", dueDate: "2026-06-08" },
        { name: "Data migration", status: index % 2 === 0 ? "In Progress" : "Planning", dueDate: "2026-06-18" },
        { name: "Training", status: "Not Started", dueDate: "2026-07-02" },
      ],
    })),
    products,
    priceBooks: expandToCount(initialPriceBooks, 100, (index) => ({
      id: index,
      name: `Demo Price Book ${demoNumber(index)}`,
      owner: demoOwners[index % demoOwners.length],
      currency: "INR",
      status: index % 9 === 0 ? "Inactive" : "Active",
      description: `Segment pricing for ${demoAccount(index)} scenarios.`,
      entries: [0, 1, 2].map((offset) => {
        const product = products[(index + offset) % products.length];
        return { product: product.name, listPrice: product.unitPrice, discount: (index + offset) % 12 };
      }),
    })),
    vendors,
    quotes,
    salesOrders,
    purchaseOrders,
    invoices,
    cases: expandToCount(initialCases, 100, (index) => ({
      id: index,
      subject: `Demo case ${demoNumber(index)} - ${["Portal access", "Invoice query", "Data migration", "Automation rule"][index % 4]}`,
      account: demoAccount(index),
      contact: `Contact ${demoNumber(index)}`,
      channel: ["Email", "Phone", "Web", "Chat"][index % 4],
      priority: ["High", "Medium", "Low"][index % 3],
      status: ["New", "Working", "Escalated", "Closed"][index % 4],
      owner: demoOwners[index % demoOwners.length],
      dueDate: `2026-06-${String(5 + (index % 23)).padStart(2, "0")}`,
      ageHours: 2 + index,
      slaDue: index % 4 === 3 ? "Met" : `${index % 8 + 1} hrs`,
      topic: ["Access", "Billing", "Onboarding", "Automation"][index % 4],
      solution: index % 4 === 3 ? "Implementation kickoff checklist" : undefined,
    })),
    solutions: expandToCount(initialSolutions, 100, (index) => ({
      id: index,
      title: `Demo solution ${demoNumber(index)} - ${["Access", "Billing", "Onboarding", "Automation"][index % 4]}`,
      category: ["Access", "Billing", "Onboarding", "Automation"][index % 4],
      status: index % 5 === 0 ? "Draft" : "Published",
      owner: demoOwners[index % demoOwners.length],
      usedInCases: index % 17,
      helpfulVotes: 4 + index,
      summary: `Step-by-step knowledge article for recurring ${demoAccount(index)} support scenarios.`,
      updatedAt: `2026-05-${String(1 + (index % 28)).padStart(2, "0")}`,
    })),
    approvalRules: expandToCount(initialApprovalRules, 100, (index) => ({
      id: index,
      name: `Demo approval rule ${demoNumber(index)}`,
      moduleName: ["Deals", "Leads", "Contacts", "Invoices"][index % 4],
      condition: ["Amount above Rs. 100,000", "Lead source is Website", "Email changed", "Discount above 10%"][index % 4],
      approver: ["Administrator", "Sales Manager", "Data Steward"][index % 3],
      active: index % 6 !== 0,
    })),
    workflowRules: expandToCount(initialWorkflowRules, 100, (index) => ({
      id: index,
      name: `Demo workflow ${demoNumber(index)}`,
      moduleName: ["Leads", "Deals", "Cases", "Tasks"][index % 4],
      trigger: ["Record Created", "Stage Updated", "SLA Risk", "Field Updated"][index % 4],
      condition: ["Source is Website", "Amount is high", "Priority is High", "Due date is today"][index % 4],
      action: ["Create follow-up task", "Notify owner", "Escalate record", "Send email"][index % 4],
      active: index % 7 !== 0,
      runs: index % 23,
      lastRun: index % 5 === 0 ? "Never" : `${index % 12 + 1} hrs ago`,
    })),
    workflowLogs: expandToCount(initialWorkflowLogs, 100, (index) => ({
      id: index,
      ruleName: `Demo workflow ${demoNumber(index)}`,
      moduleName: ["Leads", "Deals", "Cases", "Tasks"][index % 4],
      recordName: index % 2 === 0 ? `Kiran Demo Deal ${demoNumber(index)}` : demoAccount(index),
      result: ["Task queued", "Owner notified", "Record escalated", "Email sent"][index % 4],
      time: `${index % 24 + 1} hrs ago`,
    })),
    blueprints: expandToCount(initialBlueprints, 100, (index) => ({
      id: `demo-blueprint-${demoNumber(index)}`,
      name: `Demo Blueprint ${demoNumber(index)}`,
      moduleName: ["Deals", "Leads", "Cases", "Projects"][index % 4],
      owner: ["Sales Manager", "Support Manager", "Administrator"][index % 3],
      active: index % 6 !== 0,
      stages: ["New", "Qualified", "Proposal", "Approval", "Closed"],
      checklist: ["Owner assigned", "Next step captured", "Customer updated"],
    })),
    blueprintTransitions: expandToCount(initialBlueprintTransitions, 100, (index) => ({
      id: index,
      blueprintName: `Demo Blueprint ${demoNumber(index)}`,
      recordName: index % 2 === 0 ? `Kiran Demo Deal ${demoNumber(index)}` : demoAccount(index),
      from: ["New", "Qualified", "Proposal"][index % 3],
      to: ["Qualified", "Proposal", "Approval"][index % 3],
      user: demoOwners[index % demoOwners.length],
      time: `${index % 18 + 1} hrs ago`,
    })),
    scoringRules: expandToCount(initialScoringRules, 100, (index) => ({
      id: index,
      name: `Demo scoring rule ${demoNumber(index)}`,
      field: ["Lead_Source", "Email", "Company", "Lead_Status", "Industry"][index % 5],
      operator: index % 2 === 0 ? "equals" : "is present",
      value: index % 2 === 0 ? ["Website", "Qualified", "Software"][index % 3] : "",
      score: 5 + (index % 9) * 5,
      active: index % 8 !== 0,
    })),
    assignmentRules: expandToCount(initialAssignmentRules, 100, (index) => ({
      id: index,
      name: `Demo assignment rule ${demoNumber(index)}`,
      condition: ["Score above 50", "Region is South", "Status is New", "Industry is Software"][index % 4],
      owner: demoOwners[index % demoOwners.length],
      active: index % 6 !== 0,
    })),
    assignmentLogs: expandToCount(initialAssignmentLogs, 100, (index) => ({
      id: index,
      leadName: `Lead${demoNumber(index)} Prospect`,
      ruleName: `Demo assignment rule ${demoNumber(index)}`,
      owner: demoOwners[index % demoOwners.length],
      time: `${index % 20 + 1} hrs ago`,
    })),
    territories: expandToCount(initialTerritories, 100, (index) => ({
      id: index,
      name: `Demo Territory ${demoNumber(index)}`,
      region: demoCities[index % demoCities.length],
      owner: demoOwners[index % demoOwners.length],
      rule: ["Industry is Software", "Billing state is Telangana", "Annual revenue above Rs. 1,000,000", "Has open cases"][index % 4],
      target: 500000 + index * 75000,
      active: index % 7 !== 0,
    })),
    territoryLogs: expandToCount(initialTerritoryLogs, 100, (index) => ({
      id: index,
      recordName: demoAccount(index),
      territoryName: `Demo Territory ${demoNumber(index)}`,
      owner: demoOwners[index % demoOwners.length],
      time: `${index % 16 + 1} hrs ago`,
    })),
    dataQualityLogs: expandToCount(initialDataQualityLogs, 100, (index) => ({
      id: index,
      moduleName: ["Leads", "Accounts", "Contacts", "Deals"][index % 4],
      subject: `Demo quality check ${demoNumber(index)}`,
      action: ["Standardized", "Reviewed", "Merged", "Dismissed"][index % 4],
      time: `${index % 14 + 1} hrs ago`,
    })),
    auditEvents: expandToCount(initialAuditEvents, 100, (index) => ({
      id: index,
      moduleName: ["Leads", "Deals", "Users", "Data Quality", "Invoices"][index % 5],
      action: ["Record Created", "Stage Updated", "Permission Changed", "Duplicate Merged", "Export Requested"][index % 5],
      actor: demoOwners[index % demoOwners.length],
      recordName: index % 2 === 0 ? `Kiran Demo Deal ${demoNumber(index)}` : demoAccount(index),
      time: `${index % 22 + 1} hrs ago`,
      risk: ["Low", "Medium", "High"][index % 3],
      detail: `Seeded audit trail event ${demoNumber(index)} for compliance demos.`,
    })),
    portalUsers: expandToCount(initialPortalUsers, 100, (index) => ({
      id: index,
      contactName: `Portal Contact ${demoNumber(index)}`,
      account: demoAccount(index),
      email: `portal${demoNumber(index)}@kirandemo.example`,
      status: ["Invited", "Active", "Disabled"][index % 3],
      access: index % 2 === 0 ? ["Cases", "Invoices", "Documents"] : ["Cases", "Documents"],
      lastLogin: index % 3 === 0 ? "Never" : `${index % 10 + 1} days ago`,
    })),
    portalActivity: expandToCount(initialPortalActivity, 100, (index) => ({
      id: index,
      contactName: `Portal Contact ${demoNumber(index)}`,
      action: ["Viewed invoice", "Created case", "Downloaded document", "Invitation sent"][index % 4],
      item: index % 2 === 0 ? `INV-DEMO-2026-${demoNumber(index)}` : "Client Portal",
      time: `${index % 12 + 1} hrs ago`,
    })),
  };
}

function App() {
  const demoLocalData = useMemo(() => buildDemoLocalData(), []);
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
  const [createPrefill, setCreatePrefill] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [importModule, setImportModule] = useState(null);
  const [convertTarget, setConvertTarget] = useState(null);
  const [emailTarget, setEmailTarget] = useState(null);
  const [massEmailTarget, setMassEmailTarget] = useState(null);
  const [dealViewMode, setDealViewMode] = useState("kanban");
  const [taskViewMode, setTaskViewMode] = useState("kanban");
  const [meetingViewMode, setMeetingViewMode] = useState("calendar");
  const [callViewMode, setCallViewMode] = useState("timeline");
  const [utilityPanel, setUtilityPanel] = useState(null);
  const [utilityState, setUtilityState] = useState(() => storedUtilityState() || {
    dismissedReminders: [],
    stickyNotes: [
      { id: 1, body: "Review hot leads before the next sales call.", createdAt: "Pinned" },
    ],
  });
  const [homeWidget, setHomeWidget] = useState(() => storedHomeWidget() || {
    moduleName: "Leads",
    pageSize: 5,
    sortField: "Created_Time",
  });
  const [reports, setReports] = useState(null);
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [feedPosts, setFeedPosts] = useState(demoLocalData.feedPosts);
  const [documents, setDocuments] = useState(demoLocalData.documents);
  const [visits, setVisits] = useState(demoLocalData.visits);
  const [projects, setProjects] = useState(demoLocalData.projects);
  const [products, setProducts] = useState(demoLocalData.products);
  const [priceBooks, setPriceBooks] = useState(demoLocalData.priceBooks);
  const [vendors, setVendors] = useState(demoLocalData.vendors);
  const [quotes, setQuotes] = useState(demoLocalData.quotes);
  const [salesOrders, setSalesOrders] = useState(demoLocalData.salesOrders);
  const [purchaseOrders, setPurchaseOrders] = useState(demoLocalData.purchaseOrders);
  const [invoices, setInvoices] = useState(demoLocalData.invoices);
  const [cases, setCases] = useState(demoLocalData.cases);
  const [solutions, setSolutions] = useState(demoLocalData.solutions);
  const [approvalDecisions, setApprovalDecisions] = useState({});
  const [approvalRules, setApprovalRules] = useState(demoLocalData.approvalRules);
  const [forecastCategoriesByDeal, setForecastCategoriesByDeal] = useState({});
  const [forecastTargets, setForecastTargets] = useState({
    "MAMILLA KIRANKUMAR REDDY": 4200000,
    "Sales Rep One": 900000,
  });
  const [workflowRules, setWorkflowRules] = useState(demoLocalData.workflowRules);
  const [workflowLogs, setWorkflowLogs] = useState(demoLocalData.workflowLogs);
  const [blueprints, setBlueprints] = useState(demoLocalData.blueprints);
  const [blueprintState, setBlueprintState] = useState({});
  const [blueprintTransitions, setBlueprintTransitions] = useState(demoLocalData.blueprintTransitions);
  const [scoringRules, setScoringRules] = useState(demoLocalData.scoringRules);
  const [assignmentRules, setAssignmentRules] = useState(demoLocalData.assignmentRules);
  const [assignmentOverrides, setAssignmentOverrides] = useState({});
  const [assignmentLogs, setAssignmentLogs] = useState(demoLocalData.assignmentLogs);
  const [territories, setTerritories] = useState(demoLocalData.territories);
  const [territoryOverrides, setTerritoryOverrides] = useState({});
  const [territoryLogs, setTerritoryLogs] = useState(demoLocalData.territoryLogs);
  const [resolvedDuplicateGroups, setResolvedDuplicateGroups] = useState({});
  const [dismissedQualityIssues, setDismissedQualityIssues] = useState({});
  const [dataQualityLogs, setDataQualityLogs] = useState(demoLocalData.dataQualityLogs);
  const [auditEvents, setAuditEvents] = useState(demoLocalData.auditEvents);
  const [auditReviews, setAuditReviews] = useState({});
  const [auditExports, setAuditExports] = useState([]);
  const [portalUsers, setPortalUsers] = useState(demoLocalData.portalUsers);
  const [portalActivity, setPortalActivity] = useState(demoLocalData.portalActivity);
  const [toast, setToast] = useState("");
  const [currentUser, setCurrentUser] = useState(() => storedUser());
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [routeRecordId, setRouteRecordId] = useState(initialRoute.recordId);
  const [detailStatus, setDetailStatus] = useState({ state: "idle", message: "" });
  const [listOptions, setListOptions] = useState(() => {
    return Object.keys(moduleColumns).reduce((options, moduleName) => {
      options[moduleName] = defaultListOptions(moduleName);
      return options;
    }, {});
  });
  const [moduleInfo, setModuleInfo] = useState({});
  const [customViews, setCustomViews] = useState(() => storedCustomViews());
  const [viewDesigner, setViewDesigner] = useState(null);

  const clearTransientUi = () => {
    setSelectedRecord(null);
    setCreateModule(null);
    setCreatePrefill(null);
    setEditing(null);
    setDeleteTarget(null);
    setImportModule(null);
    setConvertTarget(null);
    setEmailTarget(null);
    setMassEmailTarget(null);
    setViewDesigner(null);
    setUtilityPanel(null);
    setDetailStatus({ state: "idle", message: "" });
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
    setDetailStatus({ state: "idle", message: "" });
  };

  const loadDashboard = () => {
    return apiFetch(`${API_BASE}/dashboard`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Dashboard unavailable")))
      .then(setDashboard)
      .catch(() => {});
  };

  const loadModule = (moduleName, optionsOverride) => {
    if (!moduleColumns[moduleName]) {
      return Promise.resolve();
    }
    const options = optionsOverride || listOptions[moduleName] || defaultListOptions(moduleName);
    const params = new URLSearchParams({
      page: String(options.page),
      per_page: String(options.perPage),
      sort_by: options.sortBy,
      sort_order: options.sortOrder,
      view: options.view,
    });
    const requestedFields = (options.visibleColumns || [])
      .filter((field) => moduleColumns[moduleName].includes(field));
    if (requestedFields.length) {
      params.set("fields", requestedFields.join(","));
    }
    const filterOperator = options.filterOperator || "contains";
    if (options.filterField && (options.filterValue.trim() || ["is_empty", "is_not_empty"].includes(filterOperator))) {
      params.set("filter_field", options.filterField);
      params.set("filter_operator", filterOperator);
      if (options.filterValue.trim()) {
        params.set("filter_value", options.filterValue.trim());
      }
    }
    if (options.relatedFilter && options.relatedFilter !== "All") {
      params.set("related_filter", options.relatedFilter);
    }
    if (options.advancedCriteria?.trim()) {
      params.set("criteria", options.advancedCriteria.trim());
    }
    return apiFetch(`${API_BASE}/${moduleName}?${params.toString()}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Module unavailable")))
      .then((payload) => {
        setRecords((current) => ({ ...current, [moduleName]: payload.data || [] }));
        setModuleInfo((current) => ({ ...current, [moduleName]: payload.info || {} }));
      })
      .catch(() => {});
  };

  const loadCustomViews = (moduleName) => {
    if (!moduleColumns[moduleName]) {
      return Promise.resolve();
    }
    const params = new URLSearchParams({ module: moduleName });
    return apiFetch(`${API_BASE}/settings/custom_views?${params.toString()}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Custom views unavailable")))
      .then((payload) => {
        const savedCustomViews = (payload.custom_views || [])
          .filter((view) => !view.system_defined)
          .map((view) => customViewFromMetadata(moduleName, view));
        setCustomViews((current) => {
          const next = { ...current, [moduleName]: savedCustomViews };
          saveCustomViewsLocally(next);
          return next;
        });
      })
      .catch(() => {});
  };

  const updateListOptions = (moduleName, changes) => {
    setListOptions((current) => {
      const nextOptions = {
        ...(current[moduleName] || defaultListOptions(moduleName)),
        ...changes,
      };
      if (!Object.prototype.hasOwnProperty.call(changes, "page")) {
        nextOptions.page = 1;
      }
      loadModule(moduleName, nextOptions);
      return { ...current, [moduleName]: nextOptions };
    });
  };

  const allViewNames = (moduleName) => [
    ...(savedViews[moduleName] || [`All ${moduleName}`]),
    ...(customViews[moduleName] || []).map((view) => view.name),
  ];

  const handleViewChange = (moduleName, viewName) => {
    const customView = (customViews[moduleName] || []).find((view) => view.name === viewName);
    if (customView) {
      updateListOptions(moduleName, {
        view: viewName,
        filterField: customView.filterField,
        filterOperator: customView.filterOperator || "contains",
        filterValue: customView.filterValue,
        relatedFilter: customView.relatedFilter || "All",
        advancedCriteria: customView.advancedCriteria || "",
        sortBy: customView.sortBy,
        sortOrder: customView.sortOrder,
        perPage: customView.perPage,
        visibleColumns: customView.visibleColumns,
      });
      return;
    }
    updateListOptions(moduleName, { ...defaultListOptions(moduleName), view: viewName });
  };

  const applySavedCustomView = (moduleName, normalizedView) => {
    const viewToStore = {
      ...normalizedView,
      name: normalizedView.name.trim(),
      visibleColumns: normalizedView.visibleColumns?.length ? normalizedView.visibleColumns : [moduleColumns[moduleName][0]],
      relatedFilter: normalizedView.relatedFilter || "All",
      advancedCriteria: normalizedView.advancedCriteria || "",
    };
    setCustomViews((current) => {
      const nextModuleViews = [
        ...(current[moduleName] || []).filter((item) => item.name !== viewToStore.name),
        viewToStore,
      ].sort((first, second) => first.name.localeCompare(second.name));
      const next = { ...current, [moduleName]: nextModuleViews };
      saveCustomViewsLocally(next);
      return next;
    });
    setViewDesigner(null);
    setToast(`Custom view ${viewToStore.name} saved`);
    updateListOptions(moduleName, {
      view: viewToStore.name,
      filterField: viewToStore.filterField,
      filterOperator: viewToStore.filterOperator || "contains",
      filterValue: viewToStore.filterValue,
      relatedFilter: viewToStore.relatedFilter || "All",
      advancedCriteria: viewToStore.advancedCriteria || "",
      sortBy: viewToStore.sortBy,
      sortOrder: viewToStore.sortOrder,
      perPage: viewToStore.perPage,
      visibleColumns: viewToStore.visibleColumns,
    });
    window.setTimeout(() => setToast(""), 2600);
  };

  const saveCustomView = (moduleName, view) => {
    const normalizedView = {
      ...view,
      name: view.name.trim(),
      visibleColumns: view.visibleColumns.length ? view.visibleColumns : [moduleColumns[moduleName][0]],
      relatedFilter: view.relatedFilter || "All",
      advancedCriteria: view.advancedCriteria || "",
    };
    return apiFetch(`${API_BASE}/settings/custom_views?${new URLSearchParams({ module: moduleName }).toString()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: normalizedView.name,
        filterField: normalizedView.filterField,
        filterOperator: normalizedView.filterOperator || "contains",
        filterValue: normalizedView.filterValue,
        relatedFilter: normalizedView.relatedFilter,
        criteriaExpression: normalizedView.advancedCriteria,
        sortBy: normalizedView.sortBy,
        sortOrder: normalizedView.sortOrder,
        perPage: normalizedView.perPage,
        visibleColumns: normalizedView.visibleColumns,
      }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Custom view save unavailable")))
      .then((payload) => {
        const savedView = customViewFromMetadata(moduleName, payload.custom_views?.[0] || {});
        applySavedCustomView(moduleName, savedView.name ? savedView : normalizedView);
      })
      .catch(() => applySavedCustomView(moduleName, normalizedView));
  };

  const deleteCustomView = (moduleName, viewName) => {
    const view = (customViews[moduleName] || []).find((item) => item.name === viewName);
    const removeView = () => {
      setCustomViews((current) => {
        const nextModuleViews = (current[moduleName] || []).filter((item) => item.name !== viewName);
        const next = { ...current, [moduleName]: nextModuleViews };
        saveCustomViewsLocally(next);
        return next;
      });
      if (listOptions[moduleName]?.view === viewName) {
        updateListOptions(moduleName, defaultListOptions(moduleName));
      }
      setToast(`Custom view ${viewName} deleted`);
      window.setTimeout(() => setToast(""), 2600);
    };
    if (view?.persistedId) {
      apiFetch(`${API_BASE}/settings/custom_views/${view.persistedId}`, { method: "DELETE" })
        .then((response) => response.ok ? response.json() : Promise.reject(new Error("Custom view delete unavailable")))
        .then(removeView)
        .catch(removeView);
      return;
    }
    removeView();
  };

  const loadReports = () => {
    return apiFetch(`${API_BASE}/reports`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Reports unavailable")))
      .then(setReports)
      .catch(() => {});
  };

  const loadUsers = () => {
    if (!isAdmin(currentUser)) return Promise.resolve();
    return apiFetch(`${API_BASE}/auth/users`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Users unavailable")))
      .then(setUsers)
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (isAdmin(currentUser)) {
      loadUsers();
    }
  }, [currentUser?.email]);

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
    loadCustomViews(activeModule);
    if (activeModule === "Reports") {
      loadReports();
    }
    if (activeModule === "UsersAdmin") {
      loadUsers();
    }
  }, [activeModule, currentUser?.email]);

  useEffect(() => {
    if (!routeRecordId || activeModule === "Home" || activeModule === "Reports" || activeModule === "UsersAdmin") {
      setDetailStatus({ state: "idle", message: "" });
      return;
    }

    const existingRecord = (records[activeModule] || []).find((record) => String(record.id) === String(routeRecordId));
    if (existingRecord) {
      setSelectedRecord(existingRecord);
      setDetailStatus({ state: "idle", message: "" });
      return;
    }

    setSelectedRecord(null);
    setDetailStatus({ state: "loading", message: `Loading ${singular(activeModule).toLowerCase()}...` });
    apiFetch(`${API_BASE}/${activeModule}/${routeRecordId}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Record unavailable")))
      .then((payload) => {
        const record = payload.data?.[0];
        if (record) {
          setSelectedRecord(record);
          setDetailStatus({ state: "idle", message: "" });
        } else {
          setDetailStatus({ state: "not-found", message: `${singular(activeModule)} ${routeRecordId} was not found.` });
        }
      })
      .catch(() => {
        setDetailStatus({ state: "error", message: `${singular(activeModule)} ${routeRecordId} could not be loaded.` });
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
  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (term.length < 2) return [];
    return Object.keys(moduleColumns)
      .flatMap((moduleName) => (records[moduleName] || []).map((record) => ({ moduleName, record })))
      .filter(({ record }) => Object.entries(record).some(([key, value]) => {
        if (key === "id" || value == null) return false;
        return String(renderValue(value)).toLowerCase().includes(term);
      }))
      .slice(0, 8);
  }, [records, searchQuery]);

  const openCreateLead = () => {
    navigateToModule("Leads");
    setCreatePrefill(null);
    setCreateModule("Leads");
  };

  const openSearchResult = (moduleName, record) => {
    setSearchQuery("");
    navigateToRecord(moduleName, record);
  };

  const updateHomeWidget = (changes) => {
    setHomeWidget((current) => {
      const next = { ...current, ...changes };
      window.localStorage.setItem(HOME_WIDGET_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const updateUtilityState = (updater) => {
    setUtilityState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      window.localStorage.setItem(UTILITY_STATE_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const dismissReminder = (reminderId) => {
    updateUtilityState((current) => ({
      ...current,
      dismissedReminders: [...new Set([...(current.dismissedReminders || []), reminderId])],
    }));
    setToast("Reminder dismissed");
    window.setTimeout(() => setToast(""), 2200);
  };

  const addStickyNote = (body) => {
    const noteBody = body.trim();
    if (!noteBody) return;
    updateUtilityState((current) => ({
      ...current,
      stickyNotes: [
        { id: Date.now(), body: noteBody, createdAt: "Just now" },
        ...(current.stickyNotes || []),
      ].slice(0, 8),
    }));
    setToast("Sticky note saved");
    window.setTimeout(() => setToast(""), 2200);
  };

  const deleteStickyNote = (noteId) => {
    updateUtilityState((current) => ({
      ...current,
      stickyNotes: (current.stickyNotes || []).filter((note) => note.id !== noteId),
    }));
  };

  const handleRecordCreated = (moduleName) => {
    setToast(`${singular(moduleName)} created`);
    setCreateModule(null);
    setCreatePrefill(null);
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
    apiFetch(`${API_BASE}/${target.moduleName}/${target.record.id}`, { method: "DELETE" })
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
    apiFetch(`${API_BASE}/Deals/${deal.id}/stage`, {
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

  const handleTaskStatusChanged = (task, status) => {
    return apiFetch(`${API_BASE}/Tasks/actions/bulk`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [task.id], action: "status", status }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Task status could not be updated.")))
      .then(() => {
        setToast("Task status updated");
        loadModule("Tasks");
        loadDashboard();
        window.setTimeout(() => setToast(""), 2600);
      })
      .catch((statusError) => {
        setToast(statusError.message || "Task status could not be updated");
        window.setTimeout(() => setToast(""), 3200);
      });
  };

  const handleBulkAction = (moduleName, payload) => {
    return apiFetch(`${API_BASE}/${moduleName}/actions/bulk`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body.message || "Bulk action could not be completed.");
      }))
      .then(() => {
        setToast(`${payload.ids.length} ${moduleName.toLowerCase()} updated`);
        loadModule(moduleName);
        loadDashboard();
        window.setTimeout(() => setToast(""), 2600);
      });
  };

  const handleUserSaved = () => {
    setEditingUser(null);
    loadUsers();
    setToast("User saved");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleFeedPost = (body) => {
    setFeedPosts((current) => [{
      id: Date.now(),
      author: currentUser.name,
      body,
      module: activeModule === "Feeds" ? "General" : activeModule,
      createdAt: "Just now",
    }, ...current]);
    setToast("Feed post published");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleDocumentAdded = (document) => {
    setDocuments((current) => [{ ...document, id: Date.now(), updatedAt: "Just now" }, ...current]);
    setToast("Document added");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleVisitConverted = (visitId) => {
    const visit = visits.find((item) => item.id === visitId);
    const visitorEmail = visit?.visitor?.includes("@") ? visit.visitor : "";
    const visitorName = visitorEmail ? visit.visitor.split("@")[0].replace(/[._-]+/g, " ") : visit?.visitor || "";
    const [firstName = "", ...lastNameParts] = visitorName.split(" ").filter(Boolean);
    setVisits((current) => current.map((item) => item.id === visitId ? { ...item, status: "Lead Created" } : item));
    setCreatePrefill({
      firstName,
      lastName: lastNameParts.join(" ") || "Website Visitor",
      company: visit?.company === "Unknown" ? "" : visit?.company || "",
      email: visitorEmail,
      leadSource: visit?.source || "Website Visit",
      leadStatus: visit?.status === "Hot" ? "Qualified" : "New",
      title: `Visited ${visit?.page || "website"}`,
      description: `Converted from Visits. Last seen: ${visit?.lastSeen || "recently"}. Source page: ${visit?.page || "unknown"}.`,
    });
    setCreateModule("Leads");
    setToast("Visitor converted into a prefilled lead");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleVisitFollowUpTask = (visit) => {
    const visitorLabel = visit.visitor?.includes("@") ? visit.visitor : `${visit.company || "Website visitor"} visitor`;
    setCreatePrefill({
      subject: `Follow up with ${visitorLabel}`,
      status: "Not Started",
      priority: visit.status === "Hot" ? "High" : "Normal",
      dueDate: toDateInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      relatedModule: "Leads",
      relatedRecordId: "",
    });
    setCreateModule("Tasks");
    setToast("Visitor follow-up task prefilled");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleProjectStatusChange = (projectId, status) => {
    setProjects((current) => current.map((project) => project.id === projectId ? { ...project, status } : project));
  };

  const handleProjectMilestoneStatusChange = (projectId, milestoneName, status) => {
    setProjects((current) => current.map((project) => {
      if (project.id !== projectId) return project;
      return {
        ...project,
        milestones: project.milestones.map((milestone) => {
          const normalizedMilestone = normalizeMilestone(milestone);
          return normalizedMilestone.name === milestoneName ? { ...normalizedMilestone, status } : normalizedMilestone;
        }),
      };
    }));
    setToast("Milestone updated");
    window.setTimeout(() => setToast(""), 2200);
  };

  const handleProjectMilestoneTask = (project, milestone) => {
    const normalizedMilestone = normalizeMilestone(milestone);
    setCreatePrefill({
      subject: `${normalizedMilestone.name} - ${project.name}`,
      status: "Not Started",
      priority: normalizedMilestone.status === "Blocked" || project.status === "On Hold" ? "High" : "Normal",
      dueDate: normalizedMilestone.dueDate || project.dueDate,
      relatedModule: "Deals",
      relatedRecordId: project.id,
    });
    setCreateModule("Tasks");
    setToast("Milestone task prefilled");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleProductStatusChange = (productId, status) => {
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, status } : product));
  };

  const handlePriceBookChange = (priceBookId, changes) => {
    setPriceBooks((current) => current.map((priceBook) => (
      priceBook.id === priceBookId ? {
        ...priceBook,
        ...changes,
        entries: changes.entries || priceBook.entries,
      } : priceBook
    )));
    setToast("Price book updated");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleVendorStatusChange = (vendorId, status) => {
    setVendors((current) => current.map((vendor) => vendor.id === vendorId ? { ...vendor, status } : vendor));
  };

  const handleQuoteStageChange = (quoteId, stage) => {
    setQuotes((current) => current.map((quote) => quote.id === quoteId ? { ...quote, stage } : quote));
  };

  const handleCreateSalesOrderFromQuote = (quote) => {
    const amount = quoteTotal(quote);
    const existingOrder = salesOrders.find((order) => order.quote === quote.subject);
    setQuotes((current) => current.map((item) => item.id === quote.id ? { ...item, stage: "Accepted" } : item));
    if (existingOrder) {
      setToast("Sales order already exists for this quote");
    } else {
      setSalesOrders((current) => [{
        id: Date.now(),
        subject: `SO-${quote.account.replace(/\s+/g, "")}-${new Date().getFullYear()}-${String(current.length + 1).padStart(3, "0")}`,
        account: quote.account,
        quote: quote.subject,
        status: "Confirmed",
        dueDate: toDateInputValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
        owner: quote.owner,
        fulfillment: "Created from accepted quote",
        amount,
      }, ...current]);
      setToast("Sales order created from quote");
    }
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleSalesOrderStatusChange = (orderId, status) => {
    setSalesOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
  };

  const handlePurchaseOrderStatusChange = (orderId, status) => {
    setPurchaseOrders((current) => current.map((order) => {
      if (order.id !== orderId) return order;
      return { ...order, status, received: status === "Received" ? order.amount : order.received };
    }));
  };

  const handleCreateInvoiceFromOrder = (order) => {
    const existingInvoice = invoices.find((invoice) => invoice.salesOrder === order.subject);
    if (existingInvoice) {
      setToast("Invoice already exists for this sales order");
    } else {
      setInvoices((current) => [{
        id: Date.now(),
        subject: `INV-${order.account.replace(/\s+/g, "")}-${new Date().getFullYear()}-${String(current.length + 1).padStart(3, "0")}`,
        account: order.account,
        salesOrder: order.subject,
        status: "Sent",
        dueDate: toDateInputValue(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
        owner: order.owner,
        amount: order.amount,
        balance: order.amount,
      }, ...current]);
      setSalesOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: "Delivered" } : item));
      setToast("Invoice created from sales order");
    }
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleInvoiceStatusChange = (invoiceId, status) => {
    setInvoices((current) => current.map((invoice) => invoice.id === invoiceId ? { ...invoice, status } : invoice));
  };

  const handleInvoicePayment = (invoiceId, paymentAmount) => {
    setInvoices((current) => current.map((invoice) => {
      if (invoice.id !== invoiceId) return invoice;
      const nextBalance = Math.max(0, Number(invoice.balance || 0) - paymentAmount);
      return {
        ...invoice,
        balance: nextBalance,
        status: nextBalance === 0 ? "Paid" : "Partially Paid",
      };
    }));
    setToast("Payment recorded");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleCaseStatusChange = (caseId, status) => {
    setCases((current) => current.map((supportCase) => supportCase.id === caseId ? { ...supportCase, status } : supportCase));
  };

  const handleCaseEscalation = (caseId) => {
    setCases((current) => current.map((supportCase) => supportCase.id === caseId ? {
      ...supportCase,
      status: "Escalated",
      priority: supportCase.priority === "Low" ? "Medium" : supportCase.priority,
      escalatedTo: "Support Manager",
    } : supportCase));
    setToast("Case escalated");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleCaseSolutionApplied = (caseId, solutionTitle) => {
    setCases((current) => current.map((supportCase) => supportCase.id === caseId ? {
      ...supportCase,
      solution: solutionTitle,
      status: supportCase.status === "New" ? "Working" : supportCase.status,
    } : supportCase));
    setSolutions((current) => current.map((solution) => solution.title === solutionTitle ? {
      ...solution,
      usedInCases: solution.usedInCases + 1,
      updatedAt: toDateInputValue(new Date()),
    } : solution));
    setToast("Solution linked to case");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleSolutionStatusChange = (solutionId, status) => {
    setSolutions((current) => current.map((solution) => solution.id === solutionId ? { ...solution, status } : solution));
  };

  const handleSolutionHelpful = (solutionId) => {
    setSolutions((current) => current.map((solution) => solution.id === solutionId ? {
      ...solution,
      helpfulVotes: solution.helpfulVotes + 1,
      updatedAt: toDateInputValue(new Date()),
    } : solution));
    setToast("Solution marked helpful");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleApprovalDecision = (key, decision, note = "") => {
    setApprovalDecisions((current) => ({
      ...current,
      [key]: {
        status: decision,
        note: note.trim(),
        decidedAt: "Just now",
        reviewer: currentUser?.name || "Current User",
      },
    }));
    setToast(`Record ${decision.toLowerCase()}`);
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleApprovalRuleToggle = (ruleId) => {
    setApprovalRules((current) => current.map((rule) => rule.id === ruleId ? { ...rule, active: !rule.active } : rule));
  };

  const handleApprovalRuleSave = (ruleDraft) => {
    setApprovalRules((current) => {
      if (ruleDraft.id) {
        return current.map((rule) => rule.id === ruleDraft.id ? { ...rule, ...ruleDraft } : rule);
      }
      return [{ ...ruleDraft, id: Date.now(), active: true }, ...current];
    });
    setToast("Approval rule saved");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleForecastCategoryChange = (dealId, category) => {
    setForecastCategoriesByDeal((current) => ({ ...current, [dealId]: category }));
  };

  const handleForecastTargetChange = (owner, target) => {
    setForecastTargets((current) => ({ ...current, [owner]: target }));
  };

  const handleWorkflowRuleToggle = (ruleId) => {
    setWorkflowRules((current) => current.map((rule) => rule.id === ruleId ? { ...rule, active: !rule.active } : rule));
  };

  const handleWorkflowRuleSave = (ruleDraft) => {
    setWorkflowRules((current) => {
      if (ruleDraft.id) {
        return current.map((rule) => rule.id === ruleDraft.id ? { ...rule, ...ruleDraft } : rule);
      }
      return [{ ...ruleDraft, id: Date.now(), active: true, runs: 0, lastRun: "Never" }, ...current];
    });
    setToast("Workflow rule saved");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleWorkflowRun = (rule) => {
    const sourceRecords = workflowRecordsForModule(rule.moduleName, records, cases);
    const matchedRecord = sourceRecords.find((record) => workflowRuleMatches(rule, record));
    const recordName = matchedRecord ? recordTitle(matchedRecord) : "No matching record";
    const result = matchedRecord ? workflowActionResult(rule.action) : "Skipped";
    setWorkflowRules((current) => current.map((item) => item.id === rule.id ? { ...item, runs: item.runs + 1, lastRun: "Just now" } : item));
    setWorkflowLogs((current) => [{
      id: Date.now(),
      ruleName: rule.name,
      moduleName: rule.moduleName,
      recordName,
      result,
      time: "Just now",
    }, ...current].slice(0, 12));
    if (matchedRecord && rule.action === "Create follow-up task") {
      setRecords((current) => ({
        ...current,
        Tasks: [{
          id: Date.now(),
          Subject: `Workflow follow-up: ${recordName}`,
          Status: "Not Started",
          Priority: "High",
          Due_Date: toDateInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
          Related_Module: rule.moduleName,
          Related_Record_Id: matchedRecord.id,
          Owner: matchedRecord.Owner,
        }, ...(current.Tasks || [])],
      }));
    }
    setToast(matchedRecord ? "Workflow executed" : "No matching record found");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleBlueprintToggle = (blueprintId) => {
    setBlueprints((current) => current.map((blueprint) => blueprint.id === blueprintId ? { ...blueprint, active: !blueprint.active } : blueprint));
  };

  const handleBlueprintTransition = (blueprint, record, nextStage) => {
    const key = blueprintRecordKey(blueprint.id, record.id);
    const currentStage = blueprintRecordStage(blueprint, record, blueprintState);
    setBlueprintState((current) => ({ ...current, [key]: nextStage }));
    setBlueprintTransitions((current) => [{
      id: Date.now(),
      blueprintName: blueprint.name,
      recordName: recordTitle(record),
      from: currentStage,
      to: nextStage,
      user: currentUser?.name || "Current User",
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Blueprint transition completed");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleScoringRuleToggle = (ruleId) => {
    setScoringRules((current) => current.map((rule) => rule.id === ruleId ? { ...rule, active: !rule.active } : rule));
  };

  const handleAssignmentRuleToggle = (ruleId) => {
    setAssignmentRules((current) => current.map((rule) => rule.id === ruleId ? { ...rule, active: !rule.active } : rule));
  };

  const handleAssignmentRuleSave = (ruleDraft) => {
    setAssignmentRules((current) => {
      if (ruleDraft.id) {
        return current.map((rule) => rule.id === ruleDraft.id ? { ...rule, ...ruleDraft } : rule);
      }
      return [{ ...ruleDraft, id: Date.now(), active: true }, ...current];
    });
    setToast("Assignment rule saved");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleLeadAssigned = (lead, owner, ruleName) => {
    setAssignmentOverrides((current) => ({ ...current, [lead.id]: owner }));
    setAssignmentLogs((current) => [{
      id: Date.now(),
      leadName: recordTitle(lead),
      ruleName,
      owner,
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Lead assignment updated");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleTerritoryToggle = (territoryId) => {
    setTerritories((current) => current.map((territory) => territory.id === territoryId ? { ...territory, active: !territory.active } : territory));
  };

  const handleTerritorySave = (territoryDraft) => {
    setTerritories((current) => {
      if (territoryDraft.id) {
        return current.map((territory) => territory.id === territoryDraft.id ? { ...territory, ...territoryDraft } : territory);
      }
      return [{ ...territoryDraft, id: Date.now(), active: true }, ...current];
    });
    setToast("Territory saved");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleTerritoryAssigned = (record, territory) => {
    setTerritoryOverrides((current) => ({ ...current, [territoryRecordKey(record)]: territory.id }));
    setTerritoryLogs((current) => [{
      id: Date.now(),
      recordName: recordTitle(record),
      territoryName: territory.name,
      owner: territory.owner,
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Territory assigned");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleDuplicateGroupResolved = (group) => {
    setResolvedDuplicateGroups((current) => ({ ...current, [group.id]: true }));
    setDataQualityLogs((current) => [{
      id: Date.now(),
      moduleName: group.moduleName,
      subject: group.label,
      action: "Merged",
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Duplicate group marked merged");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleQualityIssueDismissed = (issue) => {
    setDismissedQualityIssues((current) => ({ ...current, [issue.id]: true }));
    setDataQualityLogs((current) => [{
      id: Date.now(),
      moduleName: issue.moduleName,
      subject: issue.label,
      action: "Dismissed",
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Quality issue dismissed");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleAuditReviewed = (eventId, note = "") => {
    setAuditReviews((current) => ({
      ...current,
      [eventId]: {
        note: note.trim(),
        reviewedBy: currentUser?.name || "Current User",
        reviewedAt: "Just now",
      },
    }));
    setToast("Audit event reviewed");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleAuditExport = (summary) => {
    setAuditExports((current) => [{
      id: Date.now(),
      label: summary,
      createdBy: currentUser?.name || "Current User",
      createdAt: "Just now",
    }, ...current].slice(0, 8));
    setToast("Audit export prepared");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handlePortalInvite = (portalUser) => {
    setPortalUsers((current) => current.map((user) => user.id === portalUser.id ? { ...user, status: "Invited" } : user));
    setPortalActivity((current) => [{
      id: Date.now(),
      contactName: portalUser.contactName,
      action: "Invitation sent",
      item: "Client Portal",
      time: "Just now",
    }, ...current].slice(0, 12));
    setToast("Portal invitation sent");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handlePortalStatusChange = (portalUserId, status) => {
    const portalUser = portalUsers.find((user) => user.id === portalUserId);
    setPortalUsers((current) => current.map((user) => user.id === portalUserId ? { ...user, status } : user));
    if (portalUser) {
      setPortalActivity((current) => [{
        id: Date.now(),
        contactName: portalUser.contactName,
        action: `Portal ${status.toLowerCase()}`,
        item: "Access",
        time: "Just now",
      }, ...current].slice(0, 12));
    }
    setToast("Portal access updated");
    window.setTimeout(() => setToast(""), 2600);
  };

  const handleEmailComposed = (payload = {}, isMassEmail = false) => {
    setEmailTarget(null);
    setMassEmailTarget(null);
    const actionLabel = payload.action === "draft" ? "saved as draft" : payload.action === "schedule" ? "scheduled" : "sent";
    setToast(isMassEmail ? `${payload.recipientCount || 0} emails ${actionLabel}` : `Email ${actionLabel}`);
    window.setTimeout(() => setToast(""), 2600);
  };

  const openQuickActivity = (activityModule, parentModule, parentRecord) => {
    setCreatePrefill(buildQuickActivityPrefill(activityModule, parentModule, parentRecord));
    setCreateModule(activityModule);
  };

  const handleLogin = (user) => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    setCurrentUser(user);
    loadDashboard();
    loadModule(activeModule);
    Object.keys(moduleColumns).forEach((moduleName) => loadModule(moduleName));
  };

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentUser(null);
    setIsProfileMenuOpen(false);
    setIsLogoutConfirmOpen(false);
    clearTransientUi();
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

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
          {modules.filter((item) => !item.adminOnly || isAdmin(currentUser)).map((item) => {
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
            <input
              placeholder="Search records"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery.trim().length >= 2 && (
              <SearchResults
                query={searchQuery}
                results={searchResults}
                onSelect={openSearchResult}
              />
            )}
          </div>
          <div className="top-actions">
            <button className="icon-button" title="Reminders" onClick={() => setUtilityPanel(utilityPanel === "reminders" ? null : "reminders")}><Bell size={18} /></button>
            <button className="icon-button" title="Recent Items" onClick={() => setUtilityPanel(utilityPanel === "recent" ? null : "recent")}><CalendarDays size={18} /></button>
            <button className="icon-button" title="Help and Accessibility" onClick={() => setUtilityPanel(utilityPanel === "help" ? null : "help")}><HelpCircle size={18} /></button>
            <button className="icon-button" title="Setup" onClick={() => navigateToModule("UsersAdmin")}><Settings size={18} /></button>
            <div className="profile-menu">
              <button className="profile-chip" onClick={() => setIsProfileMenuOpen((open) => !open)} title="Account menu">
                <span className="profile-dot">{initials(currentUser.name)}</span>
                <span>{currentUser.name}</span>
                <ChevronDown size={15} />
              </button>
              {isProfileMenuOpen && (
                <div className="profile-menu-panel">
                  <div>
                    <strong>{currentUser.name}</strong>
                    <span>{currentUser.role}</span>
                  </div>
                  <button
                    type="button"
                    className="danger-menu-item"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsLogoutConfirmOpen(true);
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        {utilityPanel && (
          <UtilityDrawer
            view={utilityPanel}
            records={records}
            utilityState={utilityState}
            onClose={() => setUtilityPanel(null)}
            onOpenRecord={(moduleName, record) => {
              setUtilityPanel(null);
              navigateToRecord(moduleName, record);
            }}
            onCompleteTask={(record) => handleTaskStatusChanged(record, "Completed")}
            onDismissReminder={dismissReminder}
            onAddStickyNote={addStickyNote}
            onDeleteStickyNote={deleteStickyNote}
            onOpenSetup={() => {
              setUtilityPanel(null);
              navigateToModule("UsersAdmin");
            }}
          />
        )}

        {activeModule === "Home" ? (
          <Dashboard
            dashboard={dashboard}
            records={records}
            user={currentUser}
            widget={homeWidget}
            onWidgetChange={updateHomeWidget}
            onCreateLead={openCreateLead}
          />
        ) : activeModule === "Reports" ? (
          <Reports dashboard={dashboard} reports={reports} />
        ) : activeModule === "ApiExplorer" ? (
          <ApiExplorer />
        ) : activeModule === "Feeds" ? (
          <FeedsPage posts={feedPosts} onPost={handleFeedPost} />
        ) : activeModule === "Documents" ? (
          <DocumentsPage
            documents={documents}
            records={records}
            onAddDocument={handleDocumentAdded}
            onOpenRecord={navigateToRecord}
          />
        ) : activeModule === "Visits" ? (
          <VisitsPage visits={visits} onConvert={handleVisitConverted} onCreateFollowUp={handleVisitFollowUpTask} />
        ) : activeModule === "Projects" ? (
          <ProjectsPage
            projects={projects}
            onStatusChange={handleProjectStatusChange}
            onMilestoneStatusChange={handleProjectMilestoneStatusChange}
            onCreateMilestoneTask={handleProjectMilestoneTask}
          />
        ) : activeModule === "Products" ? (
          <ProductsPage products={products} onStatusChange={handleProductStatusChange} />
        ) : activeModule === "PriceBooks" ? (
          <PriceBooksPage priceBooks={priceBooks} products={products} onChange={handlePriceBookChange} />
        ) : activeModule === "Vendors" ? (
          <VendorsPage vendors={vendors} onStatusChange={handleVendorStatusChange} />
        ) : activeModule === "Quotes" ? (
          <QuotesPage quotes={quotes} onStageChange={handleQuoteStageChange} onCreateSalesOrder={handleCreateSalesOrderFromQuote} />
        ) : activeModule === "SalesOrders" ? (
          <SalesOrdersPage orders={salesOrders} onStatusChange={handleSalesOrderStatusChange} onCreateInvoice={handleCreateInvoiceFromOrder} />
        ) : activeModule === "PurchaseOrders" ? (
          <PurchaseOrdersPage orders={purchaseOrders} onStatusChange={handlePurchaseOrderStatusChange} />
        ) : activeModule === "Invoices" ? (
          <InvoicesPage invoices={invoices} onStatusChange={handleInvoiceStatusChange} onRecordPayment={handleInvoicePayment} />
        ) : activeModule === "Cases" ? (
          <CasesPage
            cases={cases}
            solutions={solutions}
            onStatusChange={handleCaseStatusChange}
            onEscalate={handleCaseEscalation}
            onApplySolution={handleCaseSolutionApplied}
          />
        ) : activeModule === "Solutions" ? (
          <SolutionsPage solutions={solutions} onStatusChange={handleSolutionStatusChange} onHelpful={handleSolutionHelpful} />
        ) : activeModule === "Forecasts" ? (
          <ForecastsPage
            deals={records.Deals || []}
            categoriesByDeal={forecastCategoriesByDeal}
            targets={forecastTargets}
            onCategoryChange={handleForecastCategoryChange}
            onTargetChange={handleForecastTargetChange}
          />
        ) : activeModule === "Automations" ? (
          <AutomationsPage
            rules={workflowRules}
            logs={workflowLogs}
            records={records}
            cases={cases}
            onToggle={handleWorkflowRuleToggle}
            onSave={handleWorkflowRuleSave}
            onRun={handleWorkflowRun}
          />
        ) : activeModule === "Blueprints" ? (
          <BlueprintsPage
            blueprints={blueprints}
            records={records}
            cases={cases}
            blueprintState={blueprintState}
            transitions={blueprintTransitions}
            onToggle={handleBlueprintToggle}
            onTransition={handleBlueprintTransition}
          />
        ) : activeModule === "Scoring" ? (
          <ScoringPage
            leads={records.Leads || []}
            users={users}
            scoringRules={scoringRules}
            assignmentRules={assignmentRules}
            assignmentOverrides={assignmentOverrides}
            assignmentLogs={assignmentLogs}
            onScoringRuleToggle={handleScoringRuleToggle}
            onAssignmentRuleToggle={handleAssignmentRuleToggle}
            onAssignmentRuleSave={handleAssignmentRuleSave}
            onAssign={handleLeadAssigned}
          />
        ) : activeModule === "Territories" ? (
          <TerritoriesPage
            territories={territories}
            accounts={records.Accounts || []}
            deals={records.Deals || []}
            cases={cases}
            overrides={territoryOverrides}
            logs={territoryLogs}
            onToggle={handleTerritoryToggle}
            onSave={handleTerritorySave}
            onAssign={handleTerritoryAssigned}
          />
        ) : activeModule === "DataQuality" ? (
          <DataQualityPage
            records={records}
            resolvedDuplicateGroups={resolvedDuplicateGroups}
            dismissedIssues={dismissedQualityIssues}
            logs={dataQualityLogs}
            onResolveDuplicate={handleDuplicateGroupResolved}
            onDismissIssue={handleQualityIssueDismissed}
          />
        ) : activeModule === "AuditLogs" ? (
          <AuditLogsPage
            events={auditEvents}
            reviews={auditReviews}
            exports={auditExports}
            onReview={handleAuditReviewed}
            onExport={handleAuditExport}
          />
        ) : activeModule === "ClientPortal" ? (
          <ClientPortalPage
            portalUsers={portalUsers}
            cases={cases}
            invoices={invoices}
            documents={documents}
            activity={portalActivity}
            onInvite={handlePortalInvite}
            onStatusChange={handlePortalStatusChange}
          />
        ) : activeModule === "Approvals" ? (
          <ApprovalsPage
            records={records}
            decisions={approvalDecisions}
            rules={approvalRules}
            onDecision={handleApprovalDecision}
            onRuleToggle={handleApprovalRuleToggle}
            onRuleSave={handleApprovalRuleSave}
          />
        ) : activeModule === "UsersAdmin" && isAdmin(currentUser) ? (
          <UsersAdmin users={users} onRefresh={loadUsers} onEdit={setEditingUser} onCreate={() => setEditingUser({})} />
        ) : activeModule === "UsersAdmin" ? (
          <AccessDenied />
        ) : (
          <ModuleView
            moduleName={activeModule}
            records={activeRecords}
            allRecords={records}
            columns={listOptions[activeModule]?.visibleColumns || moduleColumns[activeModule] || []}
            allColumns={moduleColumns[activeModule] || []}
            listOptions={listOptions[activeModule] || defaultListOptions(activeModule)}
            viewNames={allViewNames(activeModule)}
            pageInfo={moduleInfo[activeModule]}
            onListOptionsChange={(changes) => updateListOptions(activeModule, changes)}
            onViewChange={(viewName) => handleViewChange(activeModule, viewName)}
            onRefresh={() => loadModule(activeModule)}
            onSelect={(record) => navigateToRecord(activeModule, record)}
            onEdit={(record) => setEditing({ moduleName: activeModule, record })}
            onDelete={(record) => setDeleteTarget({ moduleName: activeModule, record })}
            onCreate={() => {
              setCreatePrefill(null);
              formConfigs[activeModule] ? setCreateModule(activeModule) : setToast(`${singular(activeModule)} create is next`);
            }}
            onImport={() => formConfigs[activeModule] ? setImportModule(activeModule) : setToast(`${singular(activeModule)} import is next`)}
            onCreateView={() => setViewDesigner({ moduleName: activeModule, mode: "create" })}
            onManageViews={() => setViewDesigner({ moduleName: activeModule, mode: "manage" })}
            dealViewMode={dealViewMode}
            onDealViewModeChange={setDealViewMode}
            onDealStageChange={handleDealStageChanged}
            taskViewMode={taskViewMode}
            onTaskViewModeChange={setTaskViewMode}
            onTaskStatusChange={handleTaskStatusChanged}
            meetingViewMode={meetingViewMode}
            onMeetingViewModeChange={setMeetingViewMode}
            callViewMode={callViewMode}
            onCallViewModeChange={setCallViewMode}
            currentUser={currentUser}
            users={users}
            onBulkAction={(payload) => handleBulkAction(activeModule, payload)}
            onMassEmail={(selectedRecords) => setMassEmailTarget({ moduleName: activeModule, records: selectedRecords })}
          />
        )}
      </main>

      {selectedRecord && (
        <DetailPanel
          moduleName={activeModule}
          record={selectedRecord}
          currentUser={currentUser}
          onClose={() => navigateToModule(activeModule)}
          onEmail={() => setEmailTarget({ moduleName: activeModule, record: selectedRecord })}
          onEdit={() => setEditing({ moduleName: activeModule, record: selectedRecord })}
          onDelete={() => setDeleteTarget({ moduleName: activeModule, record: selectedRecord })}
          onConvert={() => setConvertTarget(selectedRecord)}
          onClone={() => {
            setCreatePrefill(buildClonePrefill(activeModule, selectedRecord));
            setCreateModule(activeModule);
          }}
          onQuickActivity={(activityModule) => openQuickActivity(activityModule, activeModule, selectedRecord)}
          onRelatedCreate={(targetModule, parentModule, parentRecord) => {
            if (!formConfigs[targetModule]) {
              setToast(`${singular(targetModule)} create is next`);
              window.setTimeout(() => setToast(""), 2600);
              return;
            }
            setCreatePrefill(buildRelatedCreatePrefill(targetModule, parentModule, parentRecord));
            setCreateModule(targetModule);
          }}
          onRelatedEdit={(targetModule, relatedRecord) => {
            if (!formConfigs[targetModule]) {
              setToast(`${singular(targetModule)} edit is next`);
              window.setTimeout(() => setToast(""), 2600);
              return;
            }
            setEditing({ moduleName: targetModule, record: relatedRecord });
          }}
          moduleRecords={records[activeModule] || []}
        />
      )}
      {viewDesigner && (
        <CustomViewModal
          moduleName={viewDesigner.moduleName}
          mode={viewDesigner.mode}
          allColumns={moduleColumns[viewDesigner.moduleName] || []}
          listOptions={listOptions[viewDesigner.moduleName] || defaultListOptions(viewDesigner.moduleName)}
          relatedOptions={relatedFilterOptions[viewDesigner.moduleName] || ["All"]}
          customViews={customViews[viewDesigner.moduleName] || []}
          onClose={() => setViewDesigner(null)}
          onSave={(view) => saveCustomView(viewDesigner.moduleName, view)}
          onApply={(viewName) => {
            handleViewChange(viewDesigner.moduleName, viewName);
            setViewDesigner(null);
          }}
          onDelete={(viewName) => deleteCustomView(viewDesigner.moduleName, viewName)}
        />
      )}

      {!selectedRecord && routeRecordId && detailStatus.state !== "idle" && (
        <DetailStatusPanel
          moduleName={activeModule}
          status={detailStatus}
          onClose={() => navigateToModule(activeModule)}
        />
      )}

      {createModule && (
        <RecordFormModal
          moduleName={createModule}
          initialValues={createPrefill}
          records={records}
          onClose={() => {
            setCreateModule(null);
            setCreatePrefill(null);
          }}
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
          existingRecords={records[importModule] || []}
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

      {emailTarget && (
        <EmailComposerModal
          moduleName={emailTarget.moduleName}
          records={[emailTarget.record]}
          onClose={() => setEmailTarget(null)}
          onPrepared={handleEmailComposed}
        />
      )}

      {massEmailTarget && (
        <EmailComposerModal
          moduleName={massEmailTarget.moduleName}
          records={massEmailTarget.records}
          isMassEmail
          onClose={() => setMassEmailTarget(null)}
          onPrepared={(payload) => handleEmailComposed(payload, true)}
        />
      )}

      {isLogoutConfirmOpen && (
        <ConfirmLogoutModal
          user={currentUser}
          onCancel={() => setIsLogoutConfirmOpen(false)}
          onConfirm={handleLogout}
        />
      )}

      {editingUser && (
        <UserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSaved={handleUserSaved}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    setError("");
    setIsSigningIn(true);
    fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Invalid email or password.")))
      .then((payload) => onLogin(payload.user))
      .catch((loginError) => setError(loginError.message || "Sign in failed."))
      .finally(() => setIsSigningIn(false));
  };

  return (
    <main className="login-page">
      <form className="login-panel" onSubmit={submit}>
        <div className="brand-row login-brand">
          <div className="brand-mark">K</div>
          <strong>Kiran CRM</strong>
        </div>
        <div>
          <p className="eyebrow">CRM Access</p>
          <h1>Sign in</h1>
        </div>
        <label>
          <span>Email</span>
          <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit" disabled={isSigningIn}>
          {isSigningIn ? "Signing in..." : "Sign in"}
        </button>
        <button className="tool-button full-width-button" type="button" onClick={() => onLogin(PREVIEW_USER)}>
          Preview sample CRM
        </button>
        <p className="muted">Use your CRM email and password to continue.</p>
      </form>
    </main>
  );
}

function SearchResults({ query, results, onSelect }) {
  return (
    <div className="search-results">
      {results.length === 0 ? (
        <div className="search-empty">No records found for "{query.trim()}".</div>
      ) : results.map(({ moduleName, record }) => (
        <button key={`${moduleName}-${record.id}`} type="button" onClick={() => onSelect(moduleName, record)}>
          <strong>{recordTitle(record)}</strong>
          <span>{moduleName} · {renderValue(record.Owner) || "No owner"}</span>
        </button>
      ))}
    </div>
  );
}

function UtilityDrawer({
  view,
  records,
  utilityState,
  onClose,
  onOpenRecord,
  onCompleteTask,
  onDismissReminder,
  onAddStickyNote,
  onDeleteStickyNote,
  onOpenSetup,
}) {
  const [noteDraft, setNoteDraft] = useState("");
  const recentItems = ["Leads", "Contacts", "Accounts", "Deals"]
    .flatMap((moduleName) => (records[moduleName] || []).map((record) => ({ moduleName, record })))
    .slice(0, 8);
  const dismissedReminders = new Set(utilityState.dismissedReminders || []);
  const stickyNotes = utilityState.stickyNotes || [];
  const reminders = [
    ...(records.Tasks || []).map((record) => ({
      id: `task-${record.id}`,
      title: record.Subject,
      meta: record.Due_Date ? `Due ${formatDateTime(record.Due_Date)}` : "Task reminder",
      moduleName: "Tasks",
      record,
      canComplete: record.Status !== "Completed",
    })),
    ...(records.Meetings || []).map((record) => ({
      id: `meeting-${record.id}`,
      title: record.Title,
      meta: record.Start_Time ? formatDateTime(record.Start_Time) : "Meeting reminder",
      moduleName: "Meetings",
      record,
    })),
    ...(records.Calls || []).map((record) => ({
      id: `call-${record.id}`,
      title: record.Subject,
      meta: record.Call_Start_Time ? formatDateTime(record.Call_Start_Time) : "Call reminder",
      moduleName: "Calls",
      record,
    })),
  ].filter((item) => !dismissedReminders.has(item.id)).slice(0, 8);
  const title = view === "recent" ? "Recent Items" : view === "help" ? "Help and Accessibility" : "Activity Reminders";
  const submitStickyNote = (event) => {
    event.preventDefault();
    onAddStickyNote(noteDraft);
    setNoteDraft("");
  };

  return (
    <aside className="utility-drawer">
      <header>
        <div>
          <p className="eyebrow">Utility</p>
          <h2>{title}</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} title="Close"><X size={16} /></button>
      </header>
      {view === "help" ? (
        <div className="utility-list">
          <article className="utility-row">
            <strong>Accessibility</strong>
            <span>Dense tables, keyboard-focus controls, and readable contrast are enabled in this workspace.</span>
          </article>
          <article className="utility-row">
            <strong>Setup Shortcut</strong>
            <span>Use the setup icon to manage users and administration settings.</span>
            <div className="utility-row-actions">
              <button type="button" className="tool-button" onClick={onOpenSetup}><Settings size={14} /> Open Setup</button>
            </div>
          </article>
          <form className="utility-note-form" onSubmit={submitStickyNote}>
            <label>
              <span>Sticky Note</span>
              <textarea
                rows="3"
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder="Add a private CRM note"
              />
            </label>
            <button type="submit" className="primary-button"><Plus size={14} /> Add Note</button>
          </form>
          <RelatedListEmptyAware items={stickyNotes} emptyText="No sticky notes saved.">
            <div className="utility-list compact">
              {stickyNotes.map((note) => (
                <article className="utility-row" key={note.id}>
                  <strong>{note.body}</strong>
                  <span>{note.createdAt}</span>
                  <div className="utility-row-actions">
                    <button type="button" className="tool-button" onClick={() => onDeleteStickyNote(note.id)}><X size={14} /> Remove</button>
                  </div>
                </article>
              ))}
            </div>
          </RelatedListEmptyAware>
        </div>
      ) : (
        <div className="utility-list">
          {(view === "recent" ? recentItems : reminders).length === 0 ? (
            <div className="empty-state related-empty">
              <strong>No {title.toLowerCase()} found.</strong>
            </div>
          ) : (view === "recent" ? recentItems : reminders).map((item) => {
            const record = item.record;
            return (
              <article className="utility-row" key={`${item.moduleName}-${record.id}`}>
                <strong>{item.title || recordTitle(record)}</strong>
                <span>{item.meta || `${item.moduleName} - ${renderValue(record.Owner) || "CRM record"}`}</span>
                <div className="utility-row-actions">
                  <button type="button" className="tool-button" onClick={() => onOpenRecord(item.moduleName, record)}>Open</button>
                  {view === "reminders" && item.canComplete && (
                    <button type="button" className="tool-button" onClick={() => onCompleteTask(record)}><CheckCircle2 size={14} /> Complete</button>
                  )}
                  {view === "reminders" && (
                    <button type="button" className="tool-button" onClick={() => onDismissReminder(item.id)}><X size={14} /> Dismiss</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </aside>
  );
}

function Dashboard({ dashboard, records, user, widget, onWidgetChange, onCreateLead }) {
  const widgetModules = ["Leads", "Contacts", "Accounts", "Deals"];
  const widgetModule = widgetModules.includes(widget.moduleName) ? widget.moduleName : "Leads";
  const widgetRows = [...(records[widgetModule] || [])]
    .sort((first, second) => String(renderValue(second[widget.sortField]) || "").localeCompare(String(renderValue(first[widget.sortField]) || "")))
    .slice(0, widget.pageSize);
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Welcome {user.name}</p>
          <h1>{user.name}'s Home</h1>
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
            <h2>{widgetModule} Widget</h2>
            <div className="home-widget-controls">
              <select value={widgetModule} onChange={(event) => onWidgetChange({ moduleName: event.target.value })}>
                {widgetModules.map((moduleName) => <option key={moduleName} value={moduleName}>{moduleName}</option>)}
              </select>
              <select value={widget.pageSize} onChange={(event) => onWidgetChange({ pageSize: Number(event.target.value) })}>
                {[3, 5, 8].map((size) => <option key={size} value={size}>{size} rows</option>)}
              </select>
            </div>
          </div>
          <div className="compact-list">
            {widgetRows.map((record) => (
              <div className="compact-row" key={`${record.id}-${record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name}`}>
                <strong>{record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name}</strong>
                <span>{record.Company || record.Account_Name || record.Stage || record.Email || "CRM record"}</span>
              </div>
            ))}
            {widgetRows.length === 0 && (
              <div className="empty-state related-empty">
                <strong>No {widgetModule.toLowerCase()} available.</strong>
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function FeedsPage({ posts, onPost }) {
  const [body, setBody] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    onPost(text);
    setBody("");
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Feeds</p>
          <h1>Team Feed</h1>
        </div>
      </div>
      <div className="feed-layout">
        <form className="panel feed-composer" onSubmit={submit}>
          <textarea
            maxLength={600}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Have something to share? Start writing!"
          />
          <footer>
            <span>{body.length}/600</span>
            <button className="primary-button" type="submit">Post</button>
          </footer>
        </form>
        <section className="panel feed-list">
          <div className="panel-title">
            <h2>All Feeds</h2>
          </div>
          {posts.map((post) => (
            <article className="feed-item" key={post.id}>
              <div className="profile-dot">{initials(post.author)}</div>
              <div>
                <strong>{post.author}</strong>
                <span>{post.module} · {post.createdAt}</span>
                <p>{post.body}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </section>
  );
}

function DocumentsPage({ documents, records, onAddDocument, onOpenRecord }) {
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [ownerFilter, setOwnerFilter] = useState("All");
  const [draft, setDraft] = useState({ name: "", module: "Leads", relatedRecordId: "", type: "PDF" });
  const modulesForDocs = ["All", "Leads", "Contacts", "Accounts", "Deals", "Campaigns"];
  const linkedRecords = records[draft.module] || [];
  const typeOptions = ["All", ...Array.from(new Set(documents.map((document) => document.type))).sort()];
  const ownerOptions = ["All", ...Array.from(new Set(documents.map((document) => document.owner))).sort()];
  const visibleDocuments = documents.filter((document) => {
    const matchesModule = moduleFilter === "All" || document.module === moduleFilter;
    const matchesType = typeFilter === "All" || document.type === typeFilter;
    const matchesOwner = ownerFilter === "All" || document.owner === ownerFilter;
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery = !normalizedQuery || [document.name, document.module, document.relatedRecord, document.owner, document.type]
      .some((value) => String(value || "").toLowerCase().includes(normalizedQuery));
    return matchesModule && matchesType && matchesOwner && matchesQuery;
  });

  const submit = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) return;
    const linkedRecord = linkedRecords.find((record) => String(record.id) === String(draft.relatedRecordId));
    onAddDocument({
      name,
      module: draft.module,
      relatedRecordId: linkedRecord?.id || null,
      relatedRecord: linkedRecord ? recordTitle(linkedRecord) : "Unlinked record",
      type: draft.type,
      owner: "Current User",
      size: "New",
    });
    setDraft({ name: "", module: "Leads", relatedRecordId: "", type: "PDF" });
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Documents</p>
          <h1>Document Library</h1>
        </div>
      </div>
      <div className="documents-layout">
        <form className="panel document-uploader" onSubmit={submit}>
          <div className="panel-title">
            <h2>Attach Document</h2>
          </div>
          <label>
            <span>File name</span>
            <input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Example proposal.pdf" />
          </label>
          <label>
            <span>Linked module</span>
            <select value={draft.module} onChange={(event) => setDraft((current) => ({ ...current, module: event.target.value, relatedRecordId: "" }))}>
              {modulesForDocs.filter((item) => item !== "All").map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>Related record</span>
            <select value={draft.relatedRecordId} onChange={(event) => setDraft((current) => ({ ...current, relatedRecordId: event.target.value }))}>
              <option value="">Unlinked record</option>
              {linkedRecords.map((record) => <option value={record.id} key={record.id}>{recordTitle(record)}</option>)}
            </select>
          </label>
          <label>
            <span>File type</span>
            <select value={draft.type} onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value }))}>
              {["PDF", "DOCX", "XLSX", "PNG", "TXT"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button className="primary-button" type="submit">Add Document</button>
        </form>
        <section className="panel documents-panel">
          <div className="document-controls">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {modulesForDocs.map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              {typeOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
              {ownerOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="document-list">
            {visibleDocuments.length === 0 ? (
              <div className="empty-state related-empty">
                <strong>No documents match these filters.</strong>
              </div>
            ) : visibleDocuments.map((document) => {
              const linkedRecord = document.relatedRecordId
                ? (records[document.module] || []).find((record) => String(record.id) === String(document.relatedRecordId))
                : null;
              return (
                <article className="document-row" key={document.id}>
                  <FileText size={18} />
                  <div>
                    <strong>{document.name}</strong>
                    <span>{document.module} · {document.relatedRecord || "Unlinked record"} · {document.type} · {document.size}</span>
                    <span>Owner: {document.owner}</span>
                  </div>
                  <div className="document-row-actions">
                    <span>{document.updatedAt}</span>
                    {linkedRecord && (
                      <button type="button" className="tool-button" onClick={() => onOpenRecord(document.module, linkedRecord)}>
                        Open
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}

function VisitsPage({ visits, onConvert, onCreateFollowUp }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleVisits = visits.filter((visit) => statusFilter === "All" || visit.status === statusFilter);
  const hotCount = visits.filter((visit) => visit.status === "Hot").length;
  const knownCount = visits.filter((visit) => visit.status === "Known").length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Visits</p>
          <h1>Website Visitors</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Hot", "Known", "New", "Lead Created"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Active Visitors" value={visits.length} />
        <MetricCard label="Hot Visitors" value={hotCount} />
        <MetricCard label="Known Visitors" value={knownCount} />
        <MetricCard label="Converted" value={visits.filter((visit) => visit.status === "Lead Created").length} />
      </div>
      <section className="panel visits-panel">
        {visibleVisits.map((visit) => (
          <article className="visit-row" key={visit.id}>
            <div>
              <strong>{visit.visitor}</strong>
              <span>{visit.company} · {visit.source} · {visit.lastSeen}</span>
            </div>
            <div>
              <span>Page</span>
              <strong>{visit.page}</strong>
            </div>
            <span className={`status-pill ${visit.status.toLowerCase().replaceAll(" ", "-")}`}>{visit.status}</span>
            <div className="visit-actions">
              <button className="tool-button" type="button" onClick={() => onCreateFollowUp(visit)}>Follow Up</button>
              <button className="tool-button" type="button" disabled={visit.status === "Lead Created"} onClick={() => onConvert(visit.id)}>Convert</button>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}

function ProjectsPage({ projects, onStatusChange, onMilestoneStatusChange, onCreateMilestoneTask }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleProjects = projects.filter((project) => statusFilter === "All" || project.status === statusFilter);
  const avgProgress = Math.round(projects.reduce((sum, project) => sum + project.progress, 0) / Math.max(projects.length, 1));

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Projects</p>
          <h1>Delivery Projects</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Planning", "In Progress", "On Hold", "Completed"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Projects" value={projects.length} />
        <MetricCard label="In Progress" value={projects.filter((project) => project.status === "In Progress").length} />
        <MetricCard label="Avg Progress" value={`${avgProgress}%`} />
        <MetricCard label="Due Soon" value={projects.length} />
      </div>
      <div className="projects-grid">
        {visibleProjects.map((project) => (
          <article className="project-card" key={project.id}>
            <header>
              <div>
                <h2>{project.name}</h2>
                <span>{project.account} · {project.deal}</span>
              </div>
              <select value={project.status} onChange={(event) => onStatusChange(project.id, event.target.value)}>
                {["Planning", "In Progress", "On Hold", "Completed"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </header>
            <div className="progress-track">
              <span style={{ width: `${project.progress}%` }} />
            </div>
            <div className="project-meta">
              <span>Owner: {project.owner}</span>
              <span>Due: {project.dueDate}</span>
            </div>
            <div className="milestone-list">
              {project.milestones.map((milestone) => {
                const normalizedMilestone = normalizeMilestone(milestone);
                return (
                  <article className="milestone-row" key={normalizedMilestone.name}>
                    <div>
                      <strong>{normalizedMilestone.name}</strong>
                      <span>{normalizedMilestone.dueDate || project.dueDate}</span>
                    </div>
                    <select
                      value={normalizedMilestone.status}
                      onChange={(event) => onMilestoneStatusChange(project.id, normalizedMilestone.name, event.target.value)}
                    >
                      {["Not Started", "Planning", "In Progress", "Blocked", "Completed"].map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <button type="button" className="tool-button" onClick={() => onCreateMilestoneTask(project, normalizedMilestone)} title="Create task from milestone">
                      <Plus size={14} /> Task
                    </button>
                  </article>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProductsPage({ products, onStatusChange }) {
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = categoryFilter === "All" || product.category === categoryFilter;
    const matchesStatus = statusFilter === "All" || product.status === statusFilter;
    const matchesSearch = !normalizedSearch || [product.name, product.code, product.vendor, product.category]
      .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    return matchesCategory && matchesStatus && matchesSearch;
  });
  const activeCount = products.filter((product) => product.status === "Active").length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Products</p>
          <h1>Product Catalog</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Search size={16} />
            <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search catalog" />
          </label>
          <label className="compact-control">
            <Filter size={16} />
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              {["All", "Services", "Subscription"].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <CheckCircle2 size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Products" value={products.length} />
        <MetricCard label="Active" value={activeCount} />
        <MetricCard label="Services" value={products.filter((product) => product.category === "Services").length} />
        <MetricCard label="Catalog Value" value={`Rs. ${formatNumber(products.reduce((sum, product) => sum + product.unitPrice, 0))}`} />
      </div>
      <section className="panel commerce-panel">
        <div className="commerce-list">
          {visibleProducts.map((product) => (
            <article className="commerce-row" key={product.id}>
              <Package size={18} />
              <div>
                <strong>{product.name}</strong>
                <span>{product.code} · {product.category} · {product.vendor}</span>
              </div>
              <div>
                <span>Unit Price</span>
                <strong>Rs. {formatNumber(product.unitPrice)}</strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>{product.taxRate}%</strong>
              </div>
              <select value={product.status} onChange={(event) => onStatusChange(product.id, event.target.value)}>
                {["Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function PriceBooksPage({ priceBooks, products, onChange }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const normalizedSearch = searchText.trim().toLowerCase();
  const visiblePriceBooks = priceBooks.filter((priceBook) => {
    const matchesStatus = statusFilter === "All" || priceBook.status === statusFilter;
    const matchesSearch = !normalizedSearch || [
      priceBook.name,
      priceBook.owner,
      priceBook.currency,
      priceBook.description,
      ...priceBook.entries.map((entry) => entry.product),
    ].some((value) => String(value).toLowerCase().includes(normalizedSearch));
    return matchesStatus && matchesSearch;
  });
  const activeCount = priceBooks.filter((priceBook) => priceBook.status === "Active").length;
  const assignedProducts = new Set(priceBooks.flatMap((priceBook) => priceBook.entries.map((entry) => entry.product))).size;
  const averageDiscount = Math.round(priceBooks.reduce((sum, priceBook) => (
    sum + priceBook.entries.reduce((entrySum, entry) => entrySum + Number(entry.discount || 0), 0)
  ), 0) / Math.max(priceBooks.reduce((sum, priceBook) => sum + priceBook.entries.length, 0), 1));
  const addMissingProducts = (priceBook) => {
    const existingProducts = new Set(priceBook.entries.map((entry) => entry.product));
    const missingEntries = products
      .filter((product) => !existingProducts.has(product.name))
      .map((product) => ({
        product: product.name,
        listPrice: product.unitPrice,
        discount: priceBook.name.toLowerCase().includes("enterprise") ? 10 : 0,
      }));
    if (missingEntries.length === 0) return;
    onChange(priceBook.id, { entries: [...priceBook.entries, ...missingEntries] });
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Inventory</p>
          <h1>Price Books</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Search size={16} />
            <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search price books" />
          </label>
          <label className="compact-control">
            <CheckCircle2 size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Price Books" value={priceBooks.length} />
        <MetricCard label="Active" value={activeCount} />
        <MetricCard label="Products Covered" value={`${assignedProducts}/${products.length}`} />
        <MetricCard label="Avg Discount" value={`${averageDiscount}%`} />
      </div>
      <section className="price-book-grid">
        {visiblePriceBooks.map((priceBook) => {
          const totalListPrice = priceBook.entries.reduce((sum, entry) => sum + Number(entry.listPrice || 0), 0);
          const totalNetPrice = priceBook.entries.reduce((sum, entry) => {
            const price = Number(entry.listPrice || 0);
            return sum + price - (price * Number(entry.discount || 0) / 100);
          }, 0);

          return (
            <article className="price-book-card" key={priceBook.id}>
              <header>
                <div>
                  <h2>{priceBook.name}</h2>
                  <span>{priceBook.owner} · {priceBook.currency}</span>
                </div>
                <select value={priceBook.status} onChange={(event) => onChange(priceBook.id, { status: event.target.value })}>
                  {["Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
                </select>
              </header>
              <p>{priceBook.description}</p>
              <div className="price-book-summary">
                <div>
                  <span>List Value</span>
                  <strong>Rs. {formatNumber(totalListPrice)}</strong>
                </div>
                <div>
                  <span>Net Value</span>
                  <strong>Rs. {formatNumber(Math.round(totalNetPrice))}</strong>
                </div>
                <div>
                  <span>Entries</span>
                  <strong>{priceBook.entries.length}</strong>
                </div>
              </div>
              <div className="commerce-actions">
                <button
                  type="button"
                  className="tool-button"
                  disabled={priceBook.entries.length >= products.length}
                  onClick={() => addMissingProducts(priceBook)}
                >
                  <Plus size={16} /> Cover Missing Products
                </button>
                <span className="muted">{Math.max(products.length - priceBook.entries.length, 0)} uncovered</span>
              </div>
              <div className="price-book-entry-list">
                {priceBook.entries.map((entry) => (
                  <div className="price-book-entry" key={`${priceBook.id}-${entry.product}`}>
                    <Package size={16} />
                    <div>
                      <strong>{entry.product}</strong>
                      <span>Rs. {formatNumber(entry.listPrice)} · {entry.discount}% discount</span>
                    </div>
                    <label>
                      <span>List Price</span>
                      <input
                        type="number"
                        min="0"
                        value={entry.listPrice}
                        onChange={(event) => onChange(priceBook.id, {
                          entries: priceBook.entries.map((item) => (
                            item.product === entry.product ? { ...item, listPrice: Number(event.target.value || 0) } : item
                          )),
                        })}
                      />
                    </label>
                    <label>
                      <span>Discount</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={entry.discount}
                        onChange={(event) => onChange(priceBook.id, {
                          entries: priceBook.entries.map((item) => (
                            item.product === entry.product ? { ...item, discount: Number(event.target.value || 0) } : item
                          )),
                        })}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </section>
  );
}

function VendorsPage({ vendors, onStatusChange }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleVendors = vendors.filter((vendor) => {
    const matchesStatus = statusFilter === "All" || vendor.status === statusFilter;
    const matchesSearch = !normalizedSearch || [vendor.name, vendor.category, vendor.email, vendor.owner]
      .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    return matchesStatus && matchesSearch;
  });
  const activeCount = vendors.filter((vendor) => vendor.status === "Active").length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Vendors</p>
          <h1>Vendor Network</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Search size={16} />
            <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search vendors" />
          </label>
          <label className="compact-control">
            <CheckCircle2 size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Vendors" value={vendors.length} />
        <MetricCard label="Active" value={activeCount} />
        <MetricCard label="Open POs" value={vendors.reduce((sum, vendor) => sum + vendor.openPurchaseOrders, 0)} />
        <MetricCard label="Vendor Spend" value={`Rs. ${formatNumber(vendors.reduce((sum, vendor) => sum + vendor.spend, 0))}`} />
      </div>
      <section className="panel commerce-panel">
        <div className="commerce-list">
          {visibleVendors.map((vendor) => (
            <article className="commerce-row vendor-row" key={vendor.id}>
              <Truck size={18} />
              <div>
                <strong>{vendor.name}</strong>
                <span>{vendor.category} · Owner: {vendor.owner}</span>
              </div>
              <div>
                <span>Email</span>
                <strong>{vendor.email}</strong>
              </div>
              <div>
                <span>Open POs</span>
                <strong>{vendor.openPurchaseOrders}</strong>
              </div>
              <select value={vendor.status} onChange={(event) => onStatusChange(vendor.id, event.target.value)}>
                {["Active", "Inactive"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function QuotesPage({ quotes, onStageChange, onCreateSalesOrder }) {
  const [stageFilter, setStageFilter] = useState("All");
  const visibleQuotes = quotes.filter((quote) => stageFilter === "All" || quote.stage === stageFilter);
  const sentCount = quotes.filter((quote) => quote.stage === "Sent").length;
  const totalValue = quotes.reduce((sum, quote) => sum + quoteTotal(quote), 0);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Quotes</p>
          <h1>Quote Builder</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
            {["All", "Draft", "Sent", "Accepted", "Declined"].map((stage) => <option key={stage}>{stage}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Quotes" value={quotes.length} />
        <MetricCard label="Sent" value={sentCount} />
        <MetricCard label="Accepted" value={quotes.filter((quote) => quote.stage === "Accepted").length} />
        <MetricCard label="Quoted Value" value={`Rs. ${formatNumber(totalValue)}`} />
      </div>
      <div className="commerce-grid">
        {visibleQuotes.map((quote) => (
          <article className="commerce-card" key={quote.id}>
            <header>
              <div>
                <h2>{quote.subject}</h2>
                <span>{quote.account} · {quote.deal}</span>
              </div>
              <select value={quote.stage} onChange={(event) => onStageChange(quote.id, event.target.value)}>
                {["Draft", "Sent", "Accepted", "Declined"].map((stage) => <option key={stage}>{stage}</option>)}
              </select>
            </header>
            <LineItemsTable items={quote.lineItems} discount={quote.discount} />
            <footer>
              <span>Valid until {quote.validUntil}</span>
              <div className="commerce-actions">
                <strong>Rs. {formatNumber(quoteTotal(quote))}</strong>
                <button type="button" className="primary-button" onClick={() => onCreateSalesOrder(quote)}>
                  Create Sales Order
                </button>
              </div>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}

function SalesOrdersPage({ orders, onStatusChange, onCreateInvoice }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleOrders = orders.filter((order) => statusFilter === "All" || order.status === statusFilter);
  const confirmedCount = orders.filter((order) => order.status === "Confirmed").length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Sales Orders</p>
          <h1>Order Fulfillment</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Created", "Confirmed", "Delivered", "Cancelled"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Orders" value={orders.length} />
        <MetricCard label="Confirmed" value={confirmedCount} />
        <MetricCard label="Due Soon" value={orders.length} />
        <MetricCard label="Order Value" value={`Rs. ${formatNumber(orders.reduce((sum, order) => sum + order.amount, 0))}`} />
      </div>
      <TransactionList
        items={visibleOrders}
        statusOptions={["Created", "Confirmed", "Delivered", "Cancelled"]}
        onStatusChange={onStatusChange}
        secondaryLabel="Quote"
        secondaryKey="quote"
        actionLabel="Create Invoice"
        onAction={onCreateInvoice}
      />
    </section>
  );
}

function PurchaseOrdersPage({ orders, onStatusChange }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleOrders = orders.filter((order) => statusFilter === "All" || order.status === statusFilter);
  const openValue = orders
    .filter((order) => order.status !== "Received" && order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.amount, 0);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Purchase Orders</p>
          <h1>Procurement Tracking</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Created", "Approved", "Received", "Cancelled"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Purchase Orders" value={orders.length} />
        <MetricCard label="Approved" value={orders.filter((order) => order.status === "Approved").length} />
        <MetricCard label="Open Value" value={`Rs. ${formatNumber(openValue)}`} />
        <MetricCard label="Received" value={`Rs. ${formatNumber(orders.reduce((sum, order) => sum + order.received, 0))}`} />
      </div>
      <section className="panel commerce-panel">
        <div className="commerce-list">
          {visibleOrders.map((order) => (
            <article className="commerce-row purchase-order-row" key={order.id}>
              <Truck size={18} />
              <div>
                <strong>{order.subject}</strong>
                <span>{order.vendor} · {order.products.join(", ")}</span>
              </div>
              <div>
                <span>Amount</span>
                <strong>Rs. {formatNumber(order.amount)}</strong>
              </div>
              <div>
                <span>Due Date</span>
                <strong>{order.dueDate}</strong>
              </div>
              <div className="transaction-actions">
                <select value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value)}>
                  {["Created", "Approved", "Received", "Cancelled"].map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function InvoicesPage({ invoices, onStatusChange, onRecordPayment }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleInvoices = invoices.filter((invoice) => statusFilter === "All" || invoice.status === statusFilter);
  const outstanding = invoices.reduce((sum, invoice) => sum + invoice.balance, 0);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Invoices</p>
          <h1>Invoice Tracking</h1>
        </div>
        <label className="compact-control">
          <Filter size={16} />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {["All", "Draft", "Sent", "Partially Paid", "Paid", "Overdue"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Invoices" value={invoices.length} />
        <MetricCard label="Outstanding" value={`Rs. ${formatNumber(outstanding)}`} />
        <MetricCard label="Paid" value={invoices.filter((invoice) => invoice.status === "Paid").length} />
        <MetricCard label="Overdue" value={invoices.filter((invoice) => invoice.status === "Overdue").length} />
      </div>
      <TransactionList
        items={visibleInvoices}
        statusOptions={["Draft", "Sent", "Partially Paid", "Paid", "Overdue"]}
        onStatusChange={onStatusChange}
        secondaryLabel="Sales Order"
        secondaryKey="salesOrder"
        showBalance
        actionLabel="Record Payment"
        onAction={(invoice) => onRecordPayment(invoice.id, Number(invoice.balance || invoice.amount || 0))}
      />
    </section>
  );
}

function CasesPage({ cases, solutions, onStatusChange, onEscalate, onApplySolution }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [channelFilter, setChannelFilter] = useState("All");
  const visibleCases = cases.filter((supportCase) => {
    const matchesStatus = statusFilter === "All" || supportCase.status === statusFilter;
    const matchesPriority = priorityFilter === "All" || supportCase.priority === priorityFilter;
    const matchesChannel = channelFilter === "All" || supportCase.channel === channelFilter;
    return matchesStatus && matchesPriority && matchesChannel;
  });
  const openCases = cases.filter((supportCase) => supportCase.status !== "Closed").length;
  const breachedCases = cases.filter((supportCase) => supportCase.status !== "Closed" && supportCase.ageHours >= 18).length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Cases</p>
          <h1>Support Cases</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Filter size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "New", "Working", "Escalated", "Closed"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <Bell size={16} />
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
              {["All", "High", "Medium", "Low"].map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <MessageSquare size={16} />
            <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value)}>
              {["All", "Email", "Phone", "Web"].map((channel) => <option key={channel}>{channel}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Open Cases" value={openCases} />
        <MetricCard label="High Priority" value={cases.filter((supportCase) => supportCase.priority === "High" && supportCase.status !== "Closed").length} />
        <MetricCard label="SLA Breach Risk" value={breachedCases} />
        <MetricCard label="Closed" value={cases.filter((supportCase) => supportCase.status === "Closed").length} />
      </div>
      <section className="panel commerce-panel">
        <div className="case-board">
          {["New", "Working", "Escalated", "Closed"].map((status) => (
            <div className="case-column" key={status}>
              <header>
                <h2>{status}</h2>
                <span>{visibleCases.filter((supportCase) => supportCase.status === status).length}</span>
              </header>
              <div className="case-list">
                {visibleCases.filter((supportCase) => supportCase.status === status).map((supportCase) => (
                  <CaseCard
                    key={supportCase.id}
                    supportCase={supportCase}
                    solutions={solutions}
                    onStatusChange={onStatusChange}
                    onEscalate={onEscalate}
                    onApplySolution={onApplySolution}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function CaseCard({ supportCase, solutions, onStatusChange, onEscalate, onApplySolution }) {
  const suggestedSolution = solutions.find((solution) => solution.category === supportCase.topic && solution.status === "Published");

  return (
    <article className="case-card">
      <div>
        <strong>{supportCase.subject}</strong>
        <span>{supportCase.account} · {supportCase.contact}</span>
      </div>
      <div className="deal-card-meta">
        <span>{supportCase.priority} priority</span>
        <span>Due {supportCase.dueDate}</span>
      </div>
      <div className="case-sla-row">
        <span>{supportCase.channel}</span>
        <strong>{supportCase.slaDue}</strong>
      </div>
      {supportCase.escalatedTo && <span>Escalated to {supportCase.escalatedTo}</span>}
      <div className="case-solution-row">
        <span>{supportCase.solution ? "Linked Solution" : "Suggested Solution"}</span>
        <strong>{supportCase.solution || suggestedSolution?.title || "No published match"}</strong>
        {suggestedSolution && !supportCase.solution && (
          <button type="button" className="text-button" onClick={() => onApplySolution(supportCase.id, suggestedSolution.title)}>
            Use
          </button>
        )}
      </div>
      <select value={supportCase.status} onChange={(event) => onStatusChange(supportCase.id, event.target.value)}>
        {["New", "Working", "Escalated", "Closed"].map((caseStatus) => <option key={caseStatus}>{caseStatus}</option>)}
      </select>
      <button
        type="button"
        className="tool-button"
        onClick={() => onEscalate(supportCase.id)}
        disabled={supportCase.status === "Closed" || supportCase.status === "Escalated"}
      >
        Escalate
      </button>
    </article>
  );
}

function SolutionsPage({ solutions, onStatusChange, onHelpful }) {
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [selectedSolutionId, setSelectedSolutionId] = useState(solutions[0]?.id || null);
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleSolutions = solutions.filter((solution) => {
    const matchesCategory = categoryFilter === "All" || solution.category === categoryFilter;
    const matchesSearch = !normalizedSearch || [solution.title, solution.category, solution.owner, solution.summary]
      .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    return matchesCategory && matchesSearch;
  });
  const selectedSolution = solutions.find((solution) => solution.id === selectedSolutionId) || visibleSolutions[0];

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Solutions</p>
          <h1>Knowledge Base</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Search size={16} />
            <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search solutions" />
          </label>
          <label className="compact-control">
            <Filter size={16} />
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              {["All", "Access", "Billing", "Onboarding"].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Articles" value={solutions.length} />
        <MetricCard label="Published" value={solutions.filter((solution) => solution.status === "Published").length} />
        <MetricCard label="Drafts" value={solutions.filter((solution) => solution.status === "Draft").length} />
        <MetricCard label="Helpful Votes" value={solutions.reduce((sum, solution) => sum + solution.helpfulVotes, 0)} />
      </div>
      {selectedSolution && (
        <section className="panel solution-preview">
          <div>
            <p className="eyebrow">{selectedSolution.category} · {selectedSolution.status}</p>
            <h2>{selectedSolution.title}</h2>
            <p>{selectedSolution.summary}</p>
          </div>
          <div>
            <span>{selectedSolution.usedInCases} case uses</span>
            <span>{selectedSolution.helpfulVotes} helpful votes</span>
            <button type="button" className="tool-button" onClick={() => onHelpful(selectedSolution.id)}>Mark Helpful</button>
          </div>
        </section>
      )}
      <section className="panel commerce-panel">
        <div className="commerce-list">
          {visibleSolutions.map((solution) => (
            <article className="commerce-row solution-row" key={solution.id}>
              <Lightbulb size={18} />
              <div>
                <strong>{solution.title}</strong>
                <span>{solution.category} · Owner: {solution.owner}</span>
                <span>{solution.summary}</span>
              </div>
              <div>
                <span>Used in Cases</span>
                <strong>{solution.usedInCases}</strong>
              </div>
              <div>
                <span>Updated</span>
                <strong>{solution.updatedAt}</strong>
              </div>
              <select value={solution.status} onChange={(event) => onStatusChange(solution.id, event.target.value)}>
                {["Draft", "Published", "Archived"].map((status) => <option key={status}>{status}</option>)}
              </select>
              <button type="button" className="text-button" onClick={() => setSelectedSolutionId(solution.id)}>Preview</button>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function LineItemsTable({ items, discount }) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = items.reduce((sum, item) => sum + item.quantity * item.unitPrice * (item.taxRate / 100), 0);
  const discountAmount = subtotal * (discount / 100);

  return (
    <div className="line-items">
      {items.map((item) => (
        <div className="line-item-row" key={item.product}>
          <span>{item.product}</span>
          <span>{item.quantity} x Rs. {formatNumber(item.unitPrice)}</span>
          <strong>Rs. {formatNumber(item.quantity * item.unitPrice)}</strong>
        </div>
      ))}
      <div className="line-item-summary">
        <span>Subtotal Rs. {formatNumber(subtotal)}</span>
        <span>Tax Rs. {formatNumber(tax)}</span>
        <span>Discount Rs. {formatNumber(discountAmount)}</span>
      </div>
    </div>
  );
}

function TransactionList({ items, statusOptions, onStatusChange, secondaryLabel, secondaryKey, showBalance = false, actionLabel, onAction }) {
  return (
    <section className="panel commerce-panel">
      <div className="commerce-list">
        {items.map((item) => (
          <article className="commerce-row transaction-row" key={item.id}>
            <ReceiptText size={18} />
            <div>
              <strong>{item.subject}</strong>
              <span>{item.account} · {secondaryLabel}: {item[secondaryKey]}</span>
            </div>
            <div>
              <span>{showBalance ? "Balance" : "Amount"}</span>
              <strong>Rs. {formatNumber(showBalance ? item.balance : item.amount)}</strong>
            </div>
            <div>
              <span>Due Date</span>
              <strong>{item.dueDate}</strong>
            </div>
            <div className="transaction-actions">
              <select value={item.status} onChange={(event) => onStatusChange(item.id, event.target.value)}>
                {statusOptions.map((status) => <option key={status}>{status}</option>)}
              </select>
              {onAction && (
                <button
                  type="button"
                  className="tool-button"
                  onClick={() => onAction(item)}
                  disabled={showBalance && Number(item.balance || 0) === 0}
                >
                  {actionLabel}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ForecastsPage({ deals, categoriesByDeal, targets, onCategoryChange, onTargetChange }) {
  const [period, setPeriod] = useState("Current Quarter");
  const [ownerFilter, setOwnerFilter] = useState("All");
  const owners = Array.from(new Set(deals.map((deal) => renderValue(deal.Owner) || "Unassigned")));
  const forecastDeals = deals.map((deal) => {
    const amount = Number(deal.Amount || 0);
    const probability = Number(deal.Probability ?? stageProbability(deal.Stage));
    const category = categoriesByDeal[deal.id] || defaultForecastCategory(deal);
    return {
      ...deal,
      amount,
      probability,
      category,
      ownerName: renderValue(deal.Owner) || "Unassigned",
      weightedAmount: Math.round(amount * (probability / 100)),
    };
  }).filter((deal) => ownerFilter === "All" || deal.ownerName === ownerFilter);
  const includedDeals = forecastDeals.filter((deal) => deal.category !== "Omitted");
  const commitAmount = includedDeals.filter((deal) => deal.category === "Commit").reduce((sum, deal) => sum + deal.amount, 0);
  const bestCaseAmount = includedDeals.filter((deal) => ["Commit", "Best Case"].includes(deal.category)).reduce((sum, deal) => sum + deal.amount, 0);
  const pipelineAmount = includedDeals.reduce((sum, deal) => sum + deal.amount, 0);
  const weightedAmount = includedDeals.reduce((sum, deal) => sum + deal.weightedAmount, 0);
  const targetAmount = ownerFilter === "All"
    ? owners.reduce((sum, owner) => sum + Number(targets[owner] || 0), 0)
    : Number(targets[ownerFilter] || 0);
  const attainment = targetAmount > 0 ? Math.round((weightedAmount / targetAmount) * 100) : 0;
  const ownerRows = owners.map((owner) => {
    const ownerDeals = forecastDeals.filter((deal) => deal.ownerName === owner && deal.category !== "Omitted");
    const ownerWeighted = ownerDeals.reduce((sum, deal) => sum + deal.weightedAmount, 0);
    const ownerTarget = Number(targets[owner] || 0);
    return {
      owner,
      deals: ownerDeals.length,
      target: ownerTarget,
      commit: ownerDeals.filter((deal) => deal.category === "Commit").reduce((sum, deal) => sum + deal.amount, 0),
      weighted: ownerWeighted,
      attainment: ownerTarget > 0 ? Math.round((ownerWeighted / ownerTarget) * 100) : 0,
    };
  });
  const stageRows = dealStages.map((stage) => {
    const stageDeals = includedDeals.filter((deal) => deal.Stage === stage.name);
    return {
      name: stage.name,
      deals: stageDeals.length,
      amount: stageDeals.reduce((sum, deal) => sum + deal.amount, 0),
      weighted: stageDeals.reduce((sum, deal) => sum + deal.weightedAmount, 0),
    };
  }).filter((row) => row.deals > 0);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Forecasts</p>
          <h1>Sales Forecast</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <CalendarDays size={16} />
            <select value={period} onChange={(event) => setPeriod(event.target.value)}>
              {["Current Quarter", "Next Quarter", "Current Month"].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <Users size={16} />
            <select value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
              {["All", ...owners].map((owner) => <option key={owner}>{owner}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Target" value={`Rs. ${formatNumber(targetAmount)}`} />
        <MetricCard label="Weighted Forecast" value={`Rs. ${formatNumber(weightedAmount)}`} />
        <MetricCard label="Commit" value={`Rs. ${formatNumber(commitAmount)}`} />
        <MetricCard label="Attainment" value={`${attainment}%`} />
      </div>

      <div className="forecast-grid">
        <section className="panel forecast-summary-panel">
          <div className="panel-title">
            <h2>{period} Forecast Rollup</h2>
          </div>
          <div className="forecast-bars">
            <ForecastBar label="Commit" value={commitAmount} max={Math.max(targetAmount, pipelineAmount, 1)} />
            <ForecastBar label="Best Case" value={bestCaseAmount} max={Math.max(targetAmount, pipelineAmount, 1)} />
            <ForecastBar label="Pipeline" value={pipelineAmount} max={Math.max(targetAmount, pipelineAmount, 1)} />
            <ForecastBar label="Target" value={targetAmount} max={Math.max(targetAmount, pipelineAmount, 1)} />
          </div>
        </section>

        <section className="panel forecast-target-panel">
          <div className="panel-title">
            <h2>Targets by Owner</h2>
          </div>
          <div className="forecast-owner-list">
            {ownerRows.map((row) => (
              <article className="forecast-owner-row" key={row.owner}>
                <div>
                  <strong>{row.owner}</strong>
                  <span>{row.deals} forecast deals · {row.attainment}% attainment</span>
                </div>
                <input
                  type="number"
                  min="0"
                  value={targets[row.owner] || 0}
                  onChange={(event) => onTargetChange(row.owner, Number(event.target.value || 0))}
                  aria-label={`Forecast target for ${row.owner}`}
                />
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="reports-grid forecast-report-grid">
        <ReportTable
          title="Forecast by Stage"
          columns={["Stage", "Deals", "Amount", "Weighted"]}
          rows={stageRows.map((row) => [row.name, row.deals, `Rs. ${formatNumber(row.amount)}`, `Rs. ${formatNumber(row.weighted)}`])}
          emptyText="No forecast deals found."
        />
        <ReportTable
          title="Forecast by Owner"
          columns={["Owner", "Target", "Commit", "Weighted", "Attainment"]}
          rows={ownerRows.map((row) => [row.owner, `Rs. ${formatNumber(row.target)}`, `Rs. ${formatNumber(row.commit)}`, `Rs. ${formatNumber(row.weighted)}`, `${row.attainment}%`])}
          emptyText="No forecast owners found."
        />
      </div>

      <section className="panel forecast-deals-panel">
        <div className="panel-title">
          <h2>Deal Forecast Categories</h2>
          <span className="muted">{forecastDeals.length} deals</span>
        </div>
        <div className="forecast-deal-list">
          {forecastDeals.length === 0 ? (
            <div className="empty-state">
              <strong>No deals in this forecast.</strong>
            </div>
          ) : forecastDeals.map((deal) => (
            <article className="forecast-deal-row" key={deal.id}>
              <div>
                <strong>{deal.Deal_Name}</strong>
                <span>{deal.Account_Name || "No account"} · {deal.Stage || "No stage"} · {deal.probability}%</span>
              </div>
              <span>Rs. {formatNumber(deal.amount)}</span>
              <span>Weighted Rs. {formatNumber(deal.weightedAmount)}</span>
              <select value={deal.category} onChange={(event) => onCategoryChange(deal.id, event.target.value)}>
                {forecastCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function ForecastBar({ label, value, max }) {
  const width = `${Math.max(2, Math.min(100, Math.round((value / max) * 100)))}%`;
  return (
    <div className="forecast-bar-row">
      <div>
        <strong>{label}</strong>
        <span>Rs. {formatNumber(value)}</span>
      </div>
      <div className="forecast-track">
        <span style={{ width }} />
      </div>
    </div>
  );
}

function AutomationsPage({ rules, logs, records, cases, onToggle, onSave, onRun }) {
  const [moduleFilter, setModuleFilter] = useState("All");
  const [ruleDraft, setRuleDraft] = useState(null);
  const visibleRules = rules.filter((rule) => moduleFilter === "All" || rule.moduleName === moduleFilter);
  const activeRules = rules.filter((rule) => rule.active);
  const totalRuns = rules.reduce((sum, rule) => sum + Number(rule.runs || 0), 0);
  const draft = ruleDraft || {
    name: "",
    moduleName: "Leads",
    trigger: "Record Created",
    condition: "",
    action: "Create follow-up task",
    active: true,
  };
  const matchingCount = ruleDraft ? workflowRecordsForModule(draft.moduleName, records, cases)
    .filter((record) => workflowRuleMatches(draft, record)).length : 0;

  const saveRule = (event) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.condition || !draft.action) return;
    onSave(draft);
    setRuleDraft(null);
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Automations</p>
          <h1>Workflow Rules</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Columns3 size={16} />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {["All", "Leads", "Deals", "Cases"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
            </select>
          </label>
          <button className="primary-button" type="button" onClick={() => setRuleDraft({
            name: "",
            moduleName: "Leads",
            trigger: "Record Created",
            condition: "",
            action: "Create follow-up task",
            active: true,
          })}>
            <Plus size={16} /> New Rule
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Workflow Rules" value={rules.length} />
        <MetricCard label="Active Rules" value={activeRules.length} />
        <MetricCard label="Executions" value={totalRuns} />
        <MetricCard label="Recent Logs" value={logs.length} />
      </div>

      <div className="automation-workspace">
        <section className="panel automation-rules-panel">
          <div className="panel-title">
            <h2>Rules</h2>
            <span className="muted">{visibleRules.length} visible</span>
          </div>
          <div className="automation-rule-list">
            {visibleRules.map((rule) => {
              const matchCount = workflowRecordsForModule(rule.moduleName, records, cases).filter((record) => workflowRuleMatches(rule, record)).length;
              return (
                <article className="automation-rule-row" key={rule.id}>
                  <div>
                    <strong>{rule.name}</strong>
                    <span>{rule.moduleName} · {rule.trigger}</span>
                    <span>{rule.condition} · {rule.action}</span>
                  </div>
                  <span className={`status-pill ${rule.active ? "approved" : "pending"}`}>{rule.active ? "Active" : "Inactive"}</span>
                  <div className="automation-run-meta">
                    <strong>{matchCount}</strong>
                    <span>matching records</span>
                  </div>
                  <div className="automation-actions">
                    <button className="tool-button" type="button" onClick={() => setRuleDraft(rule)}>Edit</button>
                    <button className="tool-button" type="button" disabled={!rule.active} onClick={() => onRun(rule)}>Run</button>
                    <label>
                      <input type="checkbox" checked={rule.active} onChange={() => onToggle(rule.id)} />
                      Active
                    </label>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="panel automation-side-panel">
          <div className="panel-title">
            <h2>{ruleDraft ? "Rule Builder" : "Execution Log"}</h2>
          </div>
          {ruleDraft ? (
            <form className="automation-rule-form" onSubmit={saveRule}>
              <label>
                Rule Name
                <input value={draft.name} onChange={(event) => setRuleDraft((current) => ({ ...current, name: event.target.value }))} />
              </label>
              <label>
                Module
                <select value={draft.moduleName} onChange={(event) => setRuleDraft((current) => ({
                  ...current,
                  moduleName: event.target.value,
                  condition: "",
                }))}>
                  {["Leads", "Deals", "Cases"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
                </select>
              </label>
              <label>
                Trigger
                <select value={draft.trigger} onChange={(event) => setRuleDraft((current) => ({ ...current, trigger: event.target.value }))}>
                  {workflowTriggerOptions(draft.moduleName).map((trigger) => <option key={trigger}>{trigger}</option>)}
                </select>
              </label>
              <label>
                Condition
                <select value={draft.condition} onChange={(event) => setRuleDraft((current) => ({ ...current, condition: event.target.value }))}>
                  <option value="">Select condition</option>
                  {workflowConditionOptions(draft.moduleName).map((condition) => <option key={condition}>{condition}</option>)}
                </select>
              </label>
              <label>
                Action
                <select value={draft.action} onChange={(event) => setRuleDraft((current) => ({ ...current, action: event.target.value }))}>
                  {workflowActionOptions(draft.moduleName).map((action) => <option key={action}>{action}</option>)}
                </select>
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={draft.active} onChange={(event) => setRuleDraft((current) => ({ ...current, active: event.target.checked }))} />
                Active
              </label>
              <div className="automation-match-preview">
                <strong>{matchingCount}</strong>
                <span>records currently match this rule</span>
              </div>
              <footer>
                <button className="text-button" type="button" onClick={() => setRuleDraft(null)}>Cancel</button>
                <button className="primary-button" type="submit">Save Rule</button>
              </footer>
            </form>
          ) : (
            <div className="automation-log-list">
              {logs.map((log) => (
                <article className="automation-log-row" key={log.id}>
                  <strong>{log.ruleName}</strong>
                  <span>{log.moduleName} · {log.recordName}</span>
                  <span>{log.result} · {log.time}</span>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function BlueprintsPage({ blueprints, records, cases, blueprintState, transitions, onToggle, onTransition }) {
  const [selectedBlueprintId, setSelectedBlueprintId] = useState(blueprints[0]?.id || "");
  const [moduleFilter, setModuleFilter] = useState("All");
  const visibleBlueprints = blueprints.filter((blueprint) => moduleFilter === "All" || blueprint.moduleName === moduleFilter);
  const selectedBlueprint = blueprints.find((blueprint) => blueprint.id === selectedBlueprintId) || visibleBlueprints[0] || blueprints[0];
  const blueprintRecords = selectedBlueprint ? blueprintRecordsForModule(selectedBlueprint.moduleName, records, cases).slice(0, 8) : [];
  const activeBlueprints = blueprints.filter((blueprint) => blueprint.active);
  const guidedRecords = blueprints.reduce((sum, blueprint) => {
    return sum + blueprintRecordsForModule(blueprint.moduleName, records, cases).length;
  }, 0);
  const selectedStageCounts = selectedBlueprint ? selectedBlueprint.stages.map((stage) => ({
    stage,
    count: blueprintRecords.filter((record) => blueprintRecordStage(selectedBlueprint, record, blueprintState) === stage).length,
  })) : [];

  useEffect(() => {
    if (visibleBlueprints.length > 0 && !visibleBlueprints.some((blueprint) => blueprint.id === selectedBlueprintId)) {
      setSelectedBlueprintId(visibleBlueprints[0].id);
    }
  }, [moduleFilter, selectedBlueprintId, visibleBlueprints]);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Blueprints</p>
          <h1>Process Blueprint</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Columns3 size={16} />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {["All", "Deals", "Leads", "Cases"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <Target size={16} />
            <select value={selectedBlueprint?.id || ""} onChange={(event) => setSelectedBlueprintId(event.target.value)}>
              {visibleBlueprints.map((blueprint) => <option key={blueprint.id} value={blueprint.id}>{blueprint.name}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Blueprints" value={blueprints.length} />
        <MetricCard label="Active" value={activeBlueprints.length} />
        <MetricCard label="Guided Records" value={guidedRecords} />
        <MetricCard label="Transitions" value={transitions.length} />
      </div>

      <div className="blueprint-workspace">
        <section className="panel blueprint-map-panel">
          <div className="panel-title">
            <h2>{selectedBlueprint?.name || "Blueprint"}</h2>
            {selectedBlueprint && (
              <label className="blueprint-active-toggle">
                <input type="checkbox" checked={selectedBlueprint.active} onChange={() => onToggle(selectedBlueprint.id)} />
                Active
              </label>
            )}
          </div>
          {selectedBlueprint && (
            <>
              <div className="blueprint-stage-map">
                {selectedBlueprint.stages.map((stage, index) => (
                  <div className="blueprint-stage" key={stage}>
                    <strong>{stage}</strong>
                    <span>{selectedStageCounts.find((item) => item.stage === stage)?.count || 0} records</span>
                    {index < selectedBlueprint.stages.length - 1 && <ChevronRight size={16} />}
                  </div>
                ))}
              </div>
              <div className="blueprint-checklist">
                <h3>Transition Checklist</h3>
                {selectedBlueprint.checklist.map((item) => (
                  <span key={item}><CheckCircle2 size={14} /> {item}</span>
                ))}
              </div>
            </>
          )}
        </section>

        <aside className="panel blueprint-list-panel">
          <div className="panel-title">
            <h2>Blueprint Library</h2>
          </div>
          <div className="blueprint-card-list">
            {visibleBlueprints.map((blueprint) => (
              <button
                type="button"
                className={selectedBlueprint?.id === blueprint.id ? "blueprint-card active" : "blueprint-card"}
                key={blueprint.id}
                onClick={() => setSelectedBlueprintId(blueprint.id)}
              >
                <strong>{blueprint.name}</strong>
                <span>{blueprint.moduleName} · {blueprint.owner}</span>
                <span>{blueprint.stages.length} states · {blueprint.active ? "Active" : "Inactive"}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <div className="blueprint-workspace">
        <section className="panel blueprint-record-panel">
          <div className="panel-title">
            <h2>Records in Blueprint</h2>
            <span className="muted">{blueprintRecords.length} records</span>
          </div>
          <div className="blueprint-record-list">
            {selectedBlueprint && blueprintRecords.map((record) => {
              const currentStage = blueprintRecordStage(selectedBlueprint, record, blueprintState);
              const nextStage = nextBlueprintStage(selectedBlueprint, currentStage);
              return (
                <article className="blueprint-record-row" key={`${selectedBlueprint.id}-${record.id}`}>
                  <div>
                    <strong>{recordTitle(record)}</strong>
                    <span>{selectedBlueprint.moduleName} · {renderValue(record.Owner) || record.owner || "No owner"}</span>
                  </div>
                  <span className="status-pill pending">{currentStage}</span>
                  <button
                    type="button"
                    className="primary-button"
                    disabled={!selectedBlueprint.active || !nextStage}
                    onClick={() => onTransition(selectedBlueprint, record, nextStage)}
                  >
                    {nextStage ? `Move to ${nextStage}` : "Complete"}
                  </button>
                </article>
              );
            })}
            {blueprintRecords.length === 0 && (
              <div className="empty-state">
                <strong>No records in this blueprint.</strong>
              </div>
            )}
          </div>
        </section>

        <aside className="panel blueprint-history-panel">
          <div className="panel-title">
            <h2>Transition History</h2>
          </div>
          <div className="blueprint-history-list">
            {transitions.map((transition) => (
              <article className="blueprint-history-row" key={transition.id}>
                <strong>{transition.recordName}</strong>
                <span>{transition.blueprintName}</span>
                <span>{transition.from} to {transition.to} · {transition.user} · {transition.time}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

function ScoringPage({
  leads,
  users,
  scoringRules,
  assignmentRules,
  assignmentOverrides,
  assignmentLogs,
  onScoringRuleToggle,
  onAssignmentRuleToggle,
  onAssignmentRuleSave,
  onAssign,
}) {
  const [scoreFilter, setScoreFilter] = useState("All");
  const [ruleDraft, setRuleDraft] = useState(null);
  const ownerNames = Array.from(new Set([
    ...users.map((user) => user.name).filter(Boolean),
    "MAMILLA KIRANKUMAR REDDY",
    "Sales Rep One",
  ]));
  const scoredLeads = leads.map((lead) => {
    const score = leadScore(lead, scoringRules);
    const assignment = assignmentForLead(lead, score, assignmentRules, assignmentOverrides);
    return { lead, score, grade: scoreGrade(score), assignment };
  }).filter((item) => scoreFilter === "All" || item.grade === scoreFilter);
  const hotLeads = scoredLeads.filter((item) => item.grade === "Hot").length;
  const averageScore = scoredLeads.length ? Math.round(scoredLeads.reduce((sum, item) => sum + item.score, 0) / scoredLeads.length) : 0;
  const activeAssignmentRules = assignmentRules.filter((rule) => rule.active);
  const draft = ruleDraft || { name: "", condition: "Score above 50", owner: ownerNames[0] || "Sales Rep One", active: true };

  const saveAssignmentRule = (event) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.owner) return;
    onAssignmentRuleSave(draft);
    setRuleDraft(null);
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Scoring</p>
          <h1>Lead Scoring & Assignment</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Filter size={16} />
            <select value={scoreFilter} onChange={(event) => setScoreFilter(event.target.value)}>
              {["All", "Hot", "Warm", "Cold"].map((grade) => <option key={grade}>{grade}</option>)}
            </select>
          </label>
          <button className="primary-button" type="button" onClick={() => setRuleDraft({ name: "", condition: "Score above 50", owner: ownerNames[0] || "Sales Rep One", active: true })}>
            <Plus size={16} /> New Assignment Rule
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Scored Leads" value={scoredLeads.length} />
        <MetricCard label="Hot Leads" value={hotLeads} />
        <MetricCard label="Average Score" value={averageScore} />
        <MetricCard label="Active Assignment Rules" value={activeAssignmentRules.length} />
      </div>

      <div className="scoring-workspace">
        <section className="panel scoring-leads-panel">
          <div className="panel-title">
            <h2>Lead Scores</h2>
            <span className="muted">{scoredLeads.length} visible</span>
          </div>
          <div className="scored-lead-list">
            {scoredLeads.map(({ lead, score, grade, assignment }) => (
              <article className="scored-lead-row" key={lead.id}>
                <div>
                  <strong>{recordTitle(lead)}</strong>
                  <span>{lead.Company || "No company"} · {lead.Lead_Source || "No source"} · {lead.Lead_Status || "No status"}</span>
                </div>
                <div className={`score-badge ${grade.toLowerCase()}`}>
                  <strong>{score}</strong>
                  <span>{grade}</span>
                </div>
                <div>
                  <strong>{assignment.owner}</strong>
                  <span>{assignment.ruleName}</span>
                </div>
                <button className="tool-button" type="button" onClick={() => onAssign(lead, assignment.owner, assignment.ruleName)}>
                  Assign
                </button>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel scoring-rules-panel">
          <div className="panel-title">
            <h2>Scoring Rules</h2>
          </div>
          <div className="scoring-rule-list">
            {scoringRules.map((rule) => (
              <article className="scoring-rule-row" key={rule.id}>
                <div>
                  <strong>{rule.name}</strong>
                  <span>{rule.field} {rule.operator} {rule.value || ""}</span>
                </div>
                <strong>+{rule.score}</strong>
                <label>
                  <input type="checkbox" checked={rule.active} onChange={() => onScoringRuleToggle(rule.id)} />
                  Active
                </label>
              </article>
            ))}
          </div>
        </aside>
      </div>

      <div className="scoring-workspace">
        <section className="panel assignment-rules-panel">
          <div className="panel-title">
            <h2>Assignment Rules</h2>
          </div>
          {ruleDraft && (
            <form className="assignment-rule-form" onSubmit={saveAssignmentRule}>
              <label>
                Rule Name
                <input value={draft.name} onChange={(event) => setRuleDraft((current) => ({ ...current, name: event.target.value }))} />
              </label>
              <label>
                Condition
                <select value={draft.condition} onChange={(event) => setRuleDraft((current) => ({ ...current, condition: event.target.value }))}>
                  {["Score above 50", "Score above 75", "Status is New", "Source is Website"].map((condition) => <option key={condition}>{condition}</option>)}
                </select>
              </label>
              <label>
                Assign To
                <select value={draft.owner} onChange={(event) => setRuleDraft((current) => ({ ...current, owner: event.target.value }))}>
                  {ownerNames.map((owner) => <option key={owner}>{owner}</option>)}
                </select>
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={draft.active} onChange={(event) => setRuleDraft((current) => ({ ...current, active: event.target.checked }))} />
                Active
              </label>
              <footer>
                <button className="text-button" type="button" onClick={() => setRuleDraft(null)}>Cancel</button>
                <button className="primary-button" type="submit">Save Rule</button>
              </footer>
            </form>
          )}
          <div className="assignment-rule-list">
            {assignmentRules.map((rule) => (
              <article className="assignment-rule-row" key={rule.id}>
                <div>
                  <strong>{rule.name}</strong>
                  <span>{rule.condition} · Assign to {rule.owner}</span>
                </div>
                <button className="text-button" type="button" onClick={() => setRuleDraft(rule)}>Edit</button>
                <label>
                  <input type="checkbox" checked={rule.active} onChange={() => onAssignmentRuleToggle(rule.id)} />
                  Active
                </label>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel assignment-log-panel">
          <div className="panel-title">
            <h2>Assignment Log</h2>
          </div>
          <div className="assignment-log-list">
            {assignmentLogs.map((log) => (
              <article className="assignment-log-row" key={log.id}>
                <strong>{log.leadName}</strong>
                <span>{log.ruleName} · {log.owner}</span>
                <span>{log.time}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

function TerritoriesPage({ territories, accounts, deals, cases, overrides, logs, onToggle, onSave, onAssign }) {
  const [selectedId, setSelectedId] = useState(territories[0]?.id || "");
  const [territoryDraft, setTerritoryDraft] = useState(null);
  const selectedTerritory = territories.find((territory) => territory.id === Number(selectedId)) || territories[0];
  const territoryAccounts = accounts.map((account) => {
    const territory = territoryForRecord(account, territories, overrides, cases);
    const accountDeals = deals.filter((deal) => deal.Account_Name === account.Account_Name);
    return {
      account,
      territory,
      openDeals: accountDeals.filter((deal) => !["Closed Won", "Closed Lost"].includes(deal.Stage)).length,
      pipeline: accountDeals.reduce((sum, deal) => sum + Number(deal.Amount || 0), 0),
    };
  });
  const visibleAccounts = selectedTerritory ? territoryAccounts.filter((row) => row.territory?.id === selectedTerritory.id) : territoryAccounts;
  const activeTerritories = territories.filter((territory) => territory.active);
  const totalTarget = territories.reduce((sum, territory) => sum + Number(territory.target || 0), 0);
  const totalPipeline = territoryAccounts.reduce((sum, row) => sum + row.pipeline, 0);
  const draft = territoryDraft || {
    name: "",
    region: "India",
    owner: "MAMILLA KIRANKUMAR REDDY",
    rule: "Industry is Software",
    target: 1000000,
    active: true,
  };

  const saveTerritory = (event) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.owner.trim()) return;
    onSave(draft);
    setTerritoryDraft(null);
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Territories</p>
          <h1>Territory Management</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Map size={16} />
            <select value={selectedTerritory?.id || ""} onChange={(event) => setSelectedId(event.target.value)}>
              {territories.map((territory) => <option key={territory.id} value={territory.id}>{territory.name}</option>)}
            </select>
          </label>
          <button className="primary-button" type="button" onClick={() => setTerritoryDraft({
            name: "",
            region: "India",
            owner: "MAMILLA KIRANKUMAR REDDY",
            rule: "Industry is Software",
            target: 1000000,
            active: true,
          })}>
            <Plus size={16} /> New Territory
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Territories" value={territories.length} />
        <MetricCard label="Active" value={activeTerritories.length} />
        <MetricCard label="Total Target" value={`Rs. ${formatNumber(totalTarget)}`} />
        <MetricCard label="Matched Pipeline" value={`Rs. ${formatNumber(totalPipeline)}`} />
      </div>

      <div className="territory-workspace">
        <section className="panel territory-map-panel">
          <div className="panel-title">
            <h2>Territory Rules</h2>
          </div>
          <div className="territory-card-list">
            {territories.map((territory) => {
              const rows = territoryAccounts.filter((row) => row.territory?.id === territory.id);
              const pipeline = rows.reduce((sum, row) => sum + row.pipeline, 0);
              return (
                <article className={selectedTerritory?.id === territory.id ? "territory-card active" : "territory-card"} key={territory.id}>
                  <button type="button" onClick={() => setSelectedId(String(territory.id))}>
                    <strong>{territory.name}</strong>
                    <span>{territory.region} · {territory.owner}</span>
                    <span>{territory.rule}</span>
                  </button>
                  <div>
                    <span>{rows.length} accounts</span>
                    <span>Rs. {formatNumber(pipeline)} pipeline</span>
                    <span>Target Rs. {formatNumber(territory.target)}</span>
                  </div>
                  <footer>
                    <button className="text-button" type="button" onClick={() => setTerritoryDraft(territory)}>Edit</button>
                    <label>
                      <input type="checkbox" checked={territory.active} onChange={() => onToggle(territory.id)} />
                      Active
                    </label>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="panel territory-editor-panel">
          <div className="panel-title">
            <h2>{territoryDraft ? "Territory Builder" : "Assignment Log"}</h2>
          </div>
          {territoryDraft ? (
            <form className="territory-form" onSubmit={saveTerritory}>
              <label>
                Name
                <input value={draft.name} onChange={(event) => setTerritoryDraft((current) => ({ ...current, name: event.target.value }))} />
              </label>
              <label>
                Region
                <input value={draft.region} onChange={(event) => setTerritoryDraft((current) => ({ ...current, region: event.target.value }))} />
              </label>
              <label>
                Owner
                <input value={draft.owner} onChange={(event) => setTerritoryDraft((current) => ({ ...current, owner: event.target.value }))} />
              </label>
              <label>
                Rule
                <select value={draft.rule} onChange={(event) => setTerritoryDraft((current) => ({ ...current, rule: event.target.value }))}>
                  {["Industry is Software", "Annual revenue below Rs. 1,000,000", "Has open cases", "Any account"].map((rule) => <option key={rule}>{rule}</option>)}
                </select>
              </label>
              <label>
                Target
                <input type="number" min="0" value={draft.target} onChange={(event) => setTerritoryDraft((current) => ({ ...current, target: Number(event.target.value || 0) }))} />
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={draft.active} onChange={(event) => setTerritoryDraft((current) => ({ ...current, active: event.target.checked }))} />
                Active
              </label>
              <footer>
                <button className="text-button" type="button" onClick={() => setTerritoryDraft(null)}>Cancel</button>
                <button className="primary-button" type="submit">Save Territory</button>
              </footer>
            </form>
          ) : (
            <div className="territory-log-list">
              {logs.map((log) => (
                <article className="territory-log-row" key={log.id}>
                  <strong>{log.recordName}</strong>
                  <span>{log.territoryName} · {log.owner}</span>
                  <span>{log.time}</span>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>

      <section className="panel territory-accounts-panel">
        <div className="panel-title">
          <h2>{selectedTerritory?.name || "Territory"} Accounts</h2>
          <span className="muted">{visibleAccounts.length} accounts</span>
        </div>
        <div className="territory-account-list">
          {visibleAccounts.map(({ account, territory, openDeals, pipeline }) => (
            <article className="territory-account-row" key={account.id}>
              <div>
                <strong>{account.Account_Name}</strong>
                <span>{account.Industry || "No industry"} · {account.Website || "No website"}</span>
              </div>
              <span>{openDeals} open deals</span>
              <span>Rs. {formatNumber(pipeline)}</span>
              <select
                value={territory?.id || ""}
                onChange={(event) => {
                  const nextTerritory = territories.find((item) => item.id === Number(event.target.value));
                  if (nextTerritory) onAssign(account, nextTerritory);
                }}
              >
                {territories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </article>
          ))}
          {visibleAccounts.length === 0 && (
            <div className="empty-state">
              <strong>No accounts matched this territory.</strong>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}

function DataQualityPage({ records, resolvedDuplicateGroups, dismissedIssues, logs, onResolveDuplicate, onDismissIssue }) {
  const [moduleFilter, setModuleFilter] = useState("All");
  const duplicateGroups = findDuplicateGroups(records)
    .filter((group) => !resolvedDuplicateGroups[group.id])
    .filter((group) => moduleFilter === "All" || group.moduleName === moduleFilter);
  const qualityIssues = findQualityIssues(records)
    .filter((issue) => !dismissedIssues[issue.id])
    .filter((issue) => moduleFilter === "All" || issue.moduleName === moduleFilter);
  const qualityScore = Math.max(0, 100 - duplicateGroups.length * 8 - qualityIssues.length * 4);
  const affectedRecords = new Set([
    ...duplicateGroups.flatMap((group) => group.records.map((record) => `${group.moduleName}-${record.id}`)),
    ...qualityIssues.map((issue) => `${issue.moduleName}-${issue.record.id}`),
  ]).size;
  const standardizationIssues = qualityIssues.filter((issue) => issue.type === "Standardization");

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Data Quality</p>
          <h1>Duplicate & Hygiene Center</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Filter size={16} />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {["All", "Leads", "Contacts", "Accounts"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Quality Score" value={`${qualityScore}%`} />
        <MetricCard label="Duplicate Groups" value={duplicateGroups.length} />
        <MetricCard label="Open Issues" value={qualityIssues.length} />
        <MetricCard label="Affected Records" value={affectedRecords} />
      </div>

      <div className="quality-workspace">
        <section className="panel quality-duplicates-panel">
          <div className="panel-title">
            <h2>Duplicate Candidates</h2>
            <span className="muted">{duplicateGroups.length} groups</span>
          </div>
          <div className="quality-list">
            {duplicateGroups.length === 0 ? (
              <div className="empty-state related-empty">
                <strong>No duplicate groups found.</strong>
              </div>
            ) : duplicateGroups.map((group) => (
              <article className="duplicate-group-row" key={group.id}>
                <header>
                  <div>
                    <strong>{group.label}</strong>
                    <span>{group.moduleName} · Matched by {group.matchField}</span>
                  </div>
                  <button className="primary-button" type="button" onClick={() => onResolveDuplicate(group)}>Merge</button>
                </header>
                <div className="duplicate-record-list">
                  {group.records.map((record) => (
                    <div key={`${group.id}-${record.id}`}>
                      <strong>{recordTitle(record)}</strong>
                      <span>{duplicateRecordSummary(group.moduleName, record)}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel quality-log-panel">
          <div className="panel-title">
            <h2>Quality Log</h2>
          </div>
          <div className="quality-log-list">
            {logs.map((log) => (
              <article className="quality-log-row" key={log.id}>
                <strong>{log.subject}</strong>
                <span>{log.moduleName} · {log.action}</span>
                <span>{log.time}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>

      <div className="quality-workspace">
        <section className="panel quality-issues-panel">
          <div className="panel-title">
            <h2>Missing & Incomplete Fields</h2>
            <span className="muted">{qualityIssues.length} issues</span>
          </div>
          <div className="quality-issue-list">
            {qualityIssues.map((issue) => (
              <article className="quality-issue-row" key={issue.id}>
                <div>
                  <strong>{issue.label}</strong>
                  <span>{issue.moduleName} · {recordTitle(issue.record)}</span>
                  <span>{issue.recommendation}</span>
                </div>
                <span className="status-pill pending">{issue.type}</span>
                <button className="tool-button" type="button" onClick={() => onDismissIssue(issue)}>Ignore</button>
              </article>
            ))}
            {qualityIssues.length === 0 && (
              <div className="empty-state related-empty">
                <strong>No open quality issues.</strong>
              </div>
            )}
          </div>
        </section>

        <aside className="panel quality-standard-panel">
          <div className="panel-title">
            <h2>Standardization Suggestions</h2>
          </div>
          <div className="quality-standard-list">
            {standardizationIssues.length === 0 ? (
              <div className="empty-state related-empty">
                <strong>No standardization suggestions.</strong>
              </div>
            ) : standardizationIssues.map((issue) => (
              <article className="quality-log-row" key={`standard-${issue.id}`}>
                <strong>{issue.label}</strong>
                <span>{issue.recommendation}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

function AuditLogsPage({ events, reviews, exports, onReview, onExport }) {
  const [moduleFilter, setModuleFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [reviewNotes, setReviewNotes] = useState({});
  const modulesInEvents = Array.from(new Set(events.map((event) => event.moduleName)));
  const actionsInEvents = Array.from(new Set(events.map((event) => event.action)));
  const visibleEvents = events.filter((event) => {
    return (moduleFilter === "All" || event.moduleName === moduleFilter)
      && (riskFilter === "All" || event.risk === riskFilter)
      && (actionFilter === "All" || event.action === actionFilter);
  });
  const highRiskCount = events.filter((event) => event.risk === "High").length;
  const reviewedCount = Object.keys(reviews).length;
  const exportSummary = `${visibleEvents.length} audit events (${moduleFilter}/${riskFilter}/${actionFilter})`;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Audit Logs</p>
          <h1>Compliance Activity</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Columns3 size={16} />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {["All", ...modulesInEvents].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <Filter size={16} />
            <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
              {["All", "High", "Medium", "Low"].map((risk) => <option key={risk}>{risk}</option>)}
            </select>
          </label>
          <button className="primary-button" type="button" onClick={() => onExport(exportSummary)}>
            <Upload size={16} /> Export
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Audit Events" value={events.length} />
        <MetricCard label="High Risk" value={highRiskCount} />
        <MetricCard label="Reviewed" value={reviewedCount} />
        <MetricCard label="Prepared Exports" value={exports.length} />
      </div>

      <div className="audit-workspace">
        <section className="panel audit-events-panel">
          <div className="panel-title">
            <h2>Event Timeline</h2>
            <label className="compact-control">
              <SortAsc size={16} />
              <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
                {["All", ...actionsInEvents].map((action) => <option key={action}>{action}</option>)}
              </select>
            </label>
          </div>
          <div className="audit-event-list">
            {visibleEvents.map((event) => {
              const review = reviews[event.id];
              return (
                <article className="audit-event-row" key={event.id}>
                  <div>
                    <strong>{event.action}</strong>
                    <span>{event.moduleName} · {event.recordName}</span>
                    <span>{event.detail}</span>
                  </div>
                  <span className={`audit-risk ${event.risk.toLowerCase()}`}>{event.risk}</span>
                  <div className="audit-meta">
                    <strong>{event.actor}</strong>
                    <span>{event.time}</span>
                    {review && <span>Reviewed by {review.reviewedBy} · {review.reviewedAt}</span>}
                  </div>
                  <div className="audit-review-controls">
                    <input
                      value={reviewNotes[event.id] || ""}
                      onChange={(inputEvent) => setReviewNotes((current) => ({ ...current, [event.id]: inputEvent.target.value }))}
                      placeholder="Review note"
                      disabled={Boolean(review)}
                    />
                    <button className="tool-button" type="button" disabled={Boolean(review)} onClick={() => onReview(event.id, reviewNotes[event.id] || "")}>
                      Review
                    </button>
                  </div>
                </article>
              );
            })}
            {visibleEvents.length === 0 && (
              <div className="empty-state related-empty">
                <strong>No audit events match these filters.</strong>
              </div>
            )}
          </div>
        </section>

        <aside className="panel audit-side-panel">
          <div className="panel-title">
            <h2>Review Summary</h2>
          </div>
          <div className="audit-summary-list">
            <article className="audit-summary-row">
              <strong>Security Events</strong>
              <span>{events.filter((event) => ["Permission Changed", "Login Failed"].includes(event.action)).length} events</span>
            </article>
            <article className="audit-summary-row">
              <strong>Data Changes</strong>
              <span>{events.filter((event) => event.moduleName !== "Users").length} events</span>
            </article>
            <article className="audit-summary-row">
              <strong>Review Coverage</strong>
              <span>{events.length ? Math.round((reviewedCount / events.length) * 100) : 0}% reviewed</span>
            </article>
          </div>
          <div className="panel-title audit-export-title">
            <h2>Prepared Exports</h2>
          </div>
          <div className="audit-export-list">
            {exports.length === 0 ? (
              <div className="empty-state related-empty">
                <strong>No exports prepared.</strong>
              </div>
            ) : exports.map((entry) => (
              <article className="audit-summary-row" key={entry.id}>
                <strong>{entry.label}</strong>
                <span>{entry.createdBy} · {entry.createdAt}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

function ClientPortalPage({ portalUsers, cases, invoices, documents, activity, onInvite, onStatusChange }) {
  const [accountFilter, setAccountFilter] = useState("All");
  const accounts = Array.from(new Set(portalUsers.map((user) => user.account)));
  const visibleUsers = portalUsers.filter((user) => accountFilter === "All" || user.account === accountFilter);
  const activeUsers = portalUsers.filter((user) => user.status === "Active");
  const invitedUsers = portalUsers.filter((user) => user.status === "Invited");
  const portalCases = cases.filter((supportCase) => accountFilter === "All" || supportCase.account === accountFilter);
  const portalInvoices = invoices.filter((invoice) => accountFilter === "All" || invoice.account === accountFilter);
  const portalDocuments = documents.filter((document) => accountFilter === "All" || portalUsers.some((user) => user.account === accountFilter && user.access.includes("Documents")) || accountFilter === "All");

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Client Portal</p>
          <h1>Customer Access</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Users size={16} />
            <select value={accountFilter} onChange={(event) => setAccountFilter(event.target.value)}>
              {["All", ...accounts].map((account) => <option key={account}>{account}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Portal Users" value={portalUsers.length} />
        <MetricCard label="Active Users" value={activeUsers.length} />
        <MetricCard label="Invited" value={invitedUsers.length} />
        <MetricCard label="Visible Cases" value={portalCases.length} />
      </div>

      <div className="portal-workspace">
        <section className="panel portal-users-panel">
          <div className="panel-title">
            <h2>Portal Contacts</h2>
            <span className="muted">{visibleUsers.length} visible</span>
          </div>
          <div className="portal-user-list">
            {visibleUsers.map((user) => (
              <article className="portal-user-row" key={user.id}>
                <div>
                  <strong>{user.contactName}</strong>
                  <span>{user.account} · {user.email}</span>
                  <span>{user.access.join(", ")} · Last login {user.lastLogin}</span>
                </div>
                <span className={`status-pill ${user.status === "Active" ? "approved" : "pending"}`}>{user.status}</span>
                <select value={user.status} onChange={(event) => onStatusChange(user.id, event.target.value)}>
                  {["Active", "Invited", "Suspended"].map((status) => <option key={status}>{status}</option>)}
                </select>
                <button className="tool-button" type="button" onClick={() => onInvite(user)}>Invite</button>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel portal-activity-panel">
          <div className="panel-title">
            <h2>Portal Activity</h2>
          </div>
          <div className="portal-activity-list">
            {activity.map((entry) => (
              <article className="portal-activity-row" key={entry.id}>
                <strong>{entry.contactName}</strong>
                <span>{entry.action} · {entry.item}</span>
                <span>{entry.time}</span>
              </article>
            ))}
          </div>
        </aside>
      </div>

      <div className="portal-workspace">
        <section className="panel portal-cases-panel">
          <div className="panel-title">
            <h2>Customer Cases</h2>
            <span className="muted">{portalCases.length} cases</span>
          </div>
          <div className="portal-card-list">
            {portalCases.map((supportCase) => (
              <article className="portal-card-row" key={supportCase.id}>
                <div>
                  <strong>{supportCase.subject}</strong>
                  <span>{supportCase.account} · {supportCase.contact}</span>
                </div>
                <span>{supportCase.status}</span>
                <span>{supportCase.slaDue}</span>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel portal-summary-panel">
          <div className="panel-title">
            <h2>Shared Records</h2>
          </div>
          <div className="portal-shared-list">
            <article className="portal-shared-row">
              <strong>Invoices</strong>
              <span>{portalInvoices.length} visible · Rs. {formatNumber(portalInvoices.reduce((sum, invoice) => sum + Number(invoice.balance || 0), 0))} outstanding</span>
            </article>
            <article className="portal-shared-row">
              <strong>Documents</strong>
              <span>{portalDocuments.length} visible files</span>
            </article>
            <article className="portal-shared-row">
              <strong>Access Coverage</strong>
              <span>{portalUsers.length ? Math.round((activeUsers.length / portalUsers.length) * 100) : 0}% active</span>
            </article>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ApprovalsPage({ records, decisions, rules, onDecision, onRuleToggle, onRuleSave }) {
  const [moduleFilter, setModuleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Pending");
  const [notes, setNotes] = useState({});
  const [ruleDraft, setRuleDraft] = useState(null);
  const approvalItems = buildApprovalItems(records, rules)
    .filter((item) => moduleFilter === "All" || item.moduleName === moduleFilter);

  const decoratedItems = approvalItems.map((item) => {
    const key = approvalKey(item);
    const decisionEntry = decisions[key];
    const decision = typeof decisionEntry === "string" ? decisionEntry : decisionEntry?.status || "Pending";
    return { ...item, key, decision, decisionEntry };
  }).filter((item) => statusFilter === "All" || item.decision === statusFilter);
  const pendingItems = approvalItems.filter((item) => {
    const key = approvalKey(item);
    const decisionEntry = decisions[key];
    return !(typeof decisionEntry === "string" ? decisionEntry : decisionEntry?.status);
  });
  const approvedCount = Object.values(decisions).filter((decisionEntry) => (typeof decisionEntry === "string" ? decisionEntry : decisionEntry?.status) === "Approved").length;
  const decisionHistory = decoratedItems.filter((item) => item.decision !== "Pending");
  const editableRule = ruleDraft || { name: "", moduleName: "Leads", condition: "", approver: "Administrator", active: true };
  const saveRule = (event) => {
    event.preventDefault();
    if (!editableRule.name.trim() || !editableRule.condition.trim() || !editableRule.approver.trim()) return;
    onRuleSave(editableRule);
    setRuleDraft(null);
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Approvals</p>
          <h1>Approval Queue</h1>
        </div>
        <div className="commerce-controls">
          <label className="compact-control">
            <Columns3 size={16} />
            <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              {["All", "Leads", "Contacts", "Deals"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <Filter size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "Pending", "Approved", "Rejected"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="kpi-grid">
        <MetricCard label="Pending" value={pendingItems.length} />
        <MetricCard label="Approved" value={approvedCount} />
        <MetricCard label="Active Rules" value={rules.filter((rule) => rule.active).length} />
        <MetricCard label="Visible Queue" value={decoratedItems.length} />
      </div>
      <div className="approval-workspace">
        <section className="panel approvals-panel">
          {decoratedItems.length === 0 ? (
            <div className="empty-state">
              <strong>No approvals waiting.</strong>
              <span>Lead and contact approval requests will appear here.</span>
            </div>
          ) : decoratedItems.map(({ moduleName, record, rule, key, decision, decisionEntry }) => {
            return (
              <article className="approval-row" key={key}>
                <div>
                  <strong>{recordTitle(record)}</strong>
                  <span>{moduleName} · {renderValue(record.Owner) || "No owner"}</span>
                  <span>{rule.name} · {rule.condition}</span>
                  {decisionEntry?.note && <span>Note: {decisionEntry.note}</span>}
                  {decisionEntry?.reviewer && <span>{decisionEntry.reviewer} · {decisionEntry.decidedAt}</span>}
                </div>
                <span className={`status-pill ${decision.toLowerCase()}`}>{decision}</span>
                <input
                  className="approval-note"
                  value={notes[key] || ""}
                  onChange={(event) => setNotes((current) => ({ ...current, [key]: event.target.value }))}
                  placeholder="Reviewer note"
                  disabled={decision !== "Pending"}
                />
                <div className="approval-actions">
                  <button className="primary-button" disabled={decision === "Approved"} onClick={() => onDecision(key, "Approved", notes[key] || "")}>Approve</button>
                  <button className="danger-button" disabled={decision === "Rejected"} onClick={() => onDecision(key, "Rejected", notes[key] || "")}>Reject</button>
                </div>
              </article>
            );
          })}
        </section>
        <section className="panel approval-rules-panel">
          <div className="panel-title">
            <h2>Approval Rules</h2>
            <button className="tool-button" type="button" onClick={() => setRuleDraft({ name: "", moduleName: "Leads", condition: "", approver: "Administrator", active: true })}>New Rule</button>
          </div>
          {ruleDraft && (
            <form className="approval-rule-form" onSubmit={saveRule}>
              <label>
                Rule Name
                <input value={editableRule.name} onChange={(event) => setRuleDraft((current) => ({ ...current, name: event.target.value }))} />
              </label>
              <label>
                Module
                <select value={editableRule.moduleName} onChange={(event) => setRuleDraft((current) => ({ ...current, moduleName: event.target.value }))}>
                  {["Leads", "Contacts", "Deals"].map((moduleName) => <option key={moduleName}>{moduleName}</option>)}
                </select>
              </label>
              <label>
                Condition
                <select value={editableRule.condition} onChange={(event) => setRuleDraft((current) => ({ ...current, condition: event.target.value }))}>
                  <option value="">Select condition</option>
                  {approvalConditionOptions(editableRule.moduleName).map((condition) => <option key={condition}>{condition}</option>)}
                </select>
              </label>
              <label>
                Approver
                <input value={editableRule.approver} onChange={(event) => setRuleDraft((current) => ({ ...current, approver: event.target.value }))} />
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={editableRule.active} onChange={(event) => setRuleDraft((current) => ({ ...current, active: event.target.checked }))} />
                Active
              </label>
              <footer>
                <button className="text-button" type="button" onClick={() => setRuleDraft(null)}>Cancel</button>
                <button className="primary-button" type="submit">Save Rule</button>
              </footer>
            </form>
          )}
          {rules.map((rule) => (
            <article className="approval-rule-row" key={rule.id}>
              <div>
                <strong>{rule.name}</strong>
                <span>{rule.moduleName} · {rule.condition}</span>
                <span>Approver: {rule.approver}</span>
              </div>
              <div className="approval-rule-actions">
                <button className="text-button" type="button" onClick={() => setRuleDraft(rule)}>Edit</button>
                <label>
                  <input type="checkbox" checked={rule.active} onChange={() => onRuleToggle(rule.id)} />
                  Active
                </label>
              </div>
            </article>
          ))}
          <div className="approval-history">
            <h3>Decision History</h3>
            {decisionHistory.length === 0 ? (
              <span>No decisions recorded for the current filters.</span>
            ) : decisionHistory.map((item) => (
              <div key={`history-${item.key}`}>
                <strong>{recordTitle(item.record)}</strong>
                <span>{item.decision} by {item.decisionEntry?.reviewer || "Reviewer"} · {item.rule.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function buildApprovalItems(records, rules) {
  return rules
    .filter((rule) => rule.active)
    .flatMap((rule) => (records[rule.moduleName] || [])
      .filter((record) => approvalRuleApplies(rule, record))
      .slice(0, 6)
      .map((record) => ({ moduleName: rule.moduleName, record, rule })));
}

function approvalKey(item) {
  return `${item.moduleName}-${item.record.id}-${item.rule.id}`;
}

function approvalConditionOptions(moduleName) {
  if (moduleName === "Deals") return ["Amount above Rs. 100,000", "Stage is Negotiation", "Closing date this month"];
  if (moduleName === "Contacts") return ["Email or phone changed", "Has account assigned", "Missing phone number"];
  return ["Lead source is Website", "Lead status is New", "Company is present"];
}

function approvalRuleApplies(rule, record) {
  const condition = String(rule.condition || "").toLowerCase();
  if (condition.includes("amount above")) return Number(record.Amount || 0) > 100000;
  if (condition.includes("stage is negotiation")) return String(record.Stage || "").toLowerCase().includes("negotiation");
  if (condition.includes("closing date this month")) return isCurrentMonth(record.Closing_Date);
  if (condition.includes("source is website")) return String(record.Lead_Source || "").toLowerCase() === "website";
  if (condition.includes("status is new")) return String(record.Lead_Status || "").toLowerCase() === "new";
  if (condition.includes("company is present")) return Boolean(record.Company);
  if (condition.includes("email or phone")) return Boolean(record.Email || record.Phone || record.Mobile);
  if (condition.includes("has account")) return Boolean(record.Account_Name);
  if (condition.includes("missing phone")) return !record.Phone && !record.Mobile;
  return true;
}

function defaultForecastCategory(deal) {
  if (["Closed Won", "Closed Lost"].includes(deal.Stage)) return "Omitted";
  const probability = Number(deal.Probability ?? stageProbability(deal.Stage));
  if (probability >= 80) return "Commit";
  if (probability >= 50) return "Best Case";
  return "Pipeline";
}

function stageProbability(stageName) {
  return dealStages.find((stage) => stage.name === stageName)?.probability || 0;
}

function workflowRecordsForModule(moduleName, records, cases) {
  if (moduleName === "Cases") return cases || [];
  return records[moduleName] || [];
}

function workflowTriggerOptions(moduleName) {
  if (moduleName === "Deals") return ["Record Created", "Stage Updated", "Amount Updated"];
  if (moduleName === "Cases") return ["Record Created", "SLA Risk", "Status Updated"];
  return ["Record Created", "Field Updated", "Lead Converted"];
}

function workflowConditionOptions(moduleName) {
  if (moduleName === "Deals") return ["Amount above Rs. 100,000", "Stage is Negotiation", "Closing date this month"];
  if (moduleName === "Cases") return ["Priority is High", "Status is New", "SLA due today"];
  return ["Lead source is Website", "Lead status is New", "Company is present"];
}

function workflowActionOptions(moduleName) {
  if (moduleName === "Cases") return ["Escalate record", "Notify owner", "Create follow-up task"];
  if (moduleName === "Deals") return ["Notify owner", "Create follow-up task", "Request approval"];
  return ["Create follow-up task", "Notify owner", "Request approval"];
}

function workflowRuleMatches(rule, record) {
  const condition = String(rule.condition || "").toLowerCase();
  if (!condition) return false;
  if (condition.includes("amount above")) return Number(record.Amount || 0) > 100000;
  if (condition.includes("stage is negotiation")) return String(record.Stage || "").toLowerCase().includes("negotiation");
  if (condition.includes("closing date this month")) return isCurrentMonth(record.Closing_Date);
  if (condition.includes("source is website")) return String(record.Lead_Source || "").toLowerCase() === "website";
  if (condition.includes("status is new")) return String(record.Lead_Status || record.status || "").toLowerCase() === "new";
  if (condition.includes("company is present")) return Boolean(record.Company);
  if (condition.includes("priority is high")) return String(record.priority || record.Priority || "").toLowerCase() === "high";
  if (condition.includes("sla due today")) return String(record.slaDue || "").toLowerCase().includes("today");
  return false;
}

function workflowActionResult(action) {
  if (action === "Create follow-up task") return "Task queued";
  if (action === "Escalate record") return "Escalation queued";
  if (action === "Request approval") return "Approval requested";
  return "Owner notified";
}

function blueprintRecordsForModule(moduleName, records, cases) {
  if (moduleName === "Cases") return cases || [];
  return records[moduleName] || [];
}

function blueprintRecordKey(blueprintId, recordId) {
  return `${blueprintId}-${recordId}`;
}

function blueprintRecordStage(blueprint, record, blueprintState) {
  const storedStage = blueprintState[blueprintRecordKey(blueprint.id, record.id)];
  if (storedStage) return storedStage;
  if (blueprint.moduleName === "Deals") return normalizeBlueprintStage(blueprint, record.Stage);
  if (blueprint.moduleName === "Leads") return normalizeBlueprintStage(blueprint, record.Lead_Status);
  if (blueprint.moduleName === "Cases") return normalizeBlueprintStage(blueprint, record.status);
  return blueprint.stages[0];
}

function normalizeBlueprintStage(blueprint, value) {
  if (blueprint.stages.includes(value)) return value;
  return blueprint.stages[0];
}

function nextBlueprintStage(blueprint, currentStage) {
  const index = blueprint.stages.indexOf(currentStage);
  if (index < 0 || index >= blueprint.stages.length - 1) return "";
  return blueprint.stages[index + 1];
}

function leadScore(lead, scoringRules) {
  return scoringRules.filter((rule) => rule.active && scoringRuleMatches(lead, rule))
    .reduce((sum, rule) => sum + Number(rule.score || 0), 0);
}

function scoringRuleMatches(lead, rule) {
  const value = lead[rule.field];
  if (rule.operator === "is present") return Boolean(value);
  if (rule.operator === "equals") return String(value || "").toLowerCase() === String(rule.value || "").toLowerCase();
  return false;
}

function scoreGrade(score) {
  if (score >= 60) return "Hot";
  if (score >= 30) return "Warm";
  return "Cold";
}

function assignmentForLead(lead, score, assignmentRules, assignmentOverrides) {
  if (assignmentOverrides[lead.id]) {
    return { owner: assignmentOverrides[lead.id], ruleName: "Manual assignment" };
  }
  const rule = assignmentRules.find((assignmentRule) => assignmentRule.active && assignmentRuleMatches(lead, score, assignmentRule));
  return {
    owner: rule?.owner || renderValue(lead.Owner) || "Unassigned",
    ruleName: rule?.name || "Current owner",
  };
}

function assignmentRuleMatches(lead, score, rule) {
  const condition = String(rule.condition || "").toLowerCase();
  if (condition.includes("score above 75")) return score > 75;
  if (condition.includes("score above 50")) return score > 50;
  if (condition.includes("status is new")) return String(lead.Lead_Status || "").toLowerCase() === "new";
  if (condition.includes("source is website")) return String(lead.Lead_Source || "").toLowerCase() === "website";
  return false;
}

function territoryRecordKey(record) {
  return `${record.Account_Name || record.id}-${record.id}`;
}

function territoryForRecord(record, territories, overrides, cases) {
  const overrideId = overrides[territoryRecordKey(record)];
  if (overrideId) return territories.find((territory) => territory.id === overrideId);
  return territories.find((territory) => territory.active && territoryRuleMatches(record, territory, cases))
    || territories.find((territory) => territory.active)
    || territories[0];
}

function territoryRuleMatches(record, territory, cases) {
  const rule = String(territory.rule || "").toLowerCase();
  if (rule.includes("industry is software")) return String(record.Industry || "").toLowerCase() === "software";
  if (rule.includes("annual revenue below")) return Number(record.Annual_Revenue || 0) < 1000000;
  if (rule.includes("has open cases")) {
    return cases.some((supportCase) => supportCase.account === record.Account_Name && supportCase.status !== "Closed");
  }
  if (rule.includes("any account")) return true;
  return false;
}

function findDuplicateGroups(records) {
  const modulesToCheck = ["Leads", "Contacts", "Accounts"];
  return modulesToCheck.flatMap((moduleName) => {
    const rows = records[moduleName] || [];
    const fields = moduleName === "Accounts" ? ["Account_Name", "Phone", "Website"] : ["Email", "Phone", "Mobile"];
    return fields.flatMap((field) => {
      const grouped = rows.reduce((result, record) => {
        const key = normalizeDuplicateValue(record[field]);
        if (!key) return result;
        if (!result[key]) result[key] = [];
        result[key].push(record);
        return result;
      }, {});
      return Object.entries(grouped)
        .filter(([, matched]) => matched.length > 1)
        .map(([key, matched]) => ({
          id: `${moduleName}-${field}-${key}`,
          moduleName,
          matchField: labelize(field),
          label: `${matched.length} records share ${labelize(field)} ${key}`,
          records: matched,
        }));
    });
  });
}


function findQualityIssues(records) {
  const checks = [
    { moduleName: "Leads", field: "Email", label: "Missing lead email", recommendation: "Add an email before mass email or conversion." },
    { moduleName: "Leads", field: "Company", label: "Missing lead company", recommendation: "Capture company to support account conversion." },
    { moduleName: "Contacts", field: "Account_Name", label: "Contact missing account", recommendation: "Link the contact to an account." },
    { moduleName: "Accounts", field: "Industry", label: "Account missing industry", recommendation: "Set industry for segmentation and territory rules." },
  ];
  const missing = checks.flatMap((check) => (records[check.moduleName] || [])
    .filter((record) => !record[check.field])
    .map((record) => ({
      id: `${check.moduleName}-${record.id}-${check.field}`,
      moduleName: check.moduleName,
      record,
      type: "Missing Field",
      label: check.label,
      recommendation: check.recommendation,
    })));
  const standardization = [
    ...(records.Leads || []).filter((record) => record.Lead_Source && record.Lead_Source !== titleCase(record.Lead_Source)).map((record) => ({
      id: `Leads-${record.id}-Lead_Source-standard`,
      moduleName: "Leads",
      record,
      type: "Standardization",
      label: "Lead source casing differs",
      recommendation: `Standardize "${record.Lead_Source}" to "${titleCase(record.Lead_Source)}".`,
    })),
    ...(records.Accounts || []).filter((record) => record.Website && !String(record.Website).startsWith("http")).map((record) => ({
      id: `Accounts-${record.id}-Website-standard`,
      moduleName: "Accounts",
      record,
      type: "Standardization",
      label: "Website missing protocol",
      recommendation: `Store website as https://${record.Website}.`,
    })),
  ];
  return [...missing, ...standardization];
}

function duplicateRecordSummary(moduleName, record) {
  if (moduleName === "Accounts") return `${record.Phone || "No phone"} · ${record.Website || "No website"}`;
  return `${record.Email || "No email"} · ${record.Phone || record.Mobile || "No phone"}`;
}

function titleCase(value) {
  return String(value || "").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function relatedModuleFilterMatches(moduleName, record, filter, allRecords = {}) {
  const sameRecordRelation = (activity) => {
    return activity.Related_Module === moduleName && String(activity.Related_Record_Id || "") === String(record.id);
  };
  const hasActivity = ["Tasks", "Calls", "Meetings"].some((activityModule) => {
    return (allRecords[activityModule] || []).some(sameRecordRelation);
  });
  const hasCampaign = Boolean(record.Campaign_Source)
    || (moduleName === "Campaigns" ? false : (allRecords.Campaigns || []).some((campaign) => {
      return campaign.Campaign_Name === record.Campaign_Source || campaign.Owner?.name === record.Owner?.name;
    }));

  if (filter === "Has Notes") return Boolean(record.Note_Count || record.Notes_Count);
  if (filter === "Has Open Activities") return hasActivity;
  if (filter === "Has Campaigns") return hasCampaign;
  if (filter === "Has Contacts") {
    if (moduleName === "Accounts") return (allRecords.Contacts || []).some((contact) => contact.Account_Name === record.Account_Name);
    if (moduleName === "Deals") return Boolean(record.Contact_Name);
  }
  if (filter === "Has Deals") {
    return (allRecords.Deals || []).some((deal) => {
      return deal.Account_Name === record.Account_Name || deal.Contact_Name === record.Contact_Name;
    });
  }
  if (filter === "Has Member Accounts") {
    return (allRecords.Accounts || []).some((account) => account.Parent_Account === record.Account_Name);
  }
  if (filter === "Has Reporting Contacts") {
    return (allRecords.Contacts || []).some((contact) => String(contact.Reporting_To || "") === String(record.Contact_Name || record.id));
  }
  if (filter === "Has Competitors") return ["Proposal/Price Quote", "Negotiation", "Closed Lost"].includes(record.Stage);
  if (filter === "Has Leads") return (allRecords.Leads || []).some((lead) => lead.Campaign_Source === record.Campaign_Name);
  return true;
}

function isCurrentMonth(value) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function MetricCard({ label, value }) {
  return (
    <section className="metric-card">
      <span>{label}</span>
      <strong>{typeof value === "number" ? formatNumber(value) : value}</strong>
    </section>
  );
}

function ModuleView({
  moduleName,
  records,
  allRecords,
  columns,
  allColumns,
  listOptions,
  viewNames,
  pageInfo,
  onListOptionsChange,
  onViewChange,
  onRefresh,
  onSelect,
  onEdit,
  onDelete,
  onCreate,
  onImport,
  onCreateView,
  onManageViews,
  dealViewMode,
  onDealViewModeChange,
  onDealStageChange,
  taskViewMode,
  onTaskViewModeChange,
  onTaskStatusChange,
  meetingViewMode,
  onMeetingViewModeChange,
  callViewMode,
  onCallViewModeChange,
  currentUser,
  users,
  onBulkAction,
  onMassEmail,
}) {
  const isDealKanban = moduleName === "Deals" && dealViewMode === "kanban";
  const isTaskKanban = moduleName === "Tasks" && taskViewMode === "kanban";
  const isMeetingCalendar = moduleName === "Meetings" && meetingViewMode === "calendar";
  const isCallTimeline = moduleName === "Calls" && callViewMode === "timeline";
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkMode, setBulkMode] = useState("status");
  const [bulkValue, setBulkValue] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [openActionId, setOpenActionId] = useState(null);
  const [criteriaMatch, setCriteriaMatch] = useState(() => /\s+or\s+/i.test(listOptions.advancedCriteria || "") ? "or" : "and");
  const [criteriaRows, setCriteriaRows] = useState(() => criteriaRowsFromExpression(listOptions.advancedCriteria || "", allColumns));
  const relatedOptions = relatedFilterOptions[moduleName] || ["All"];
  const displayedRecords = records;
  const totalRecords = pageInfo?.count ?? records.length;
  const canGoPrevious = (pageInfo?.page || listOptions.page) > 1;
  const canGoNext = Boolean(pageInfo?.more_records);
  const admin = isAdmin(currentUser);
  const statusOptions = bulkStatusOptions(moduleName);
  const canBulkStatus = statusOptions.length > 0;
  const canMassEmail = ["Leads", "Contacts"].includes(moduleName);
  const selectedRecords = displayedRecords.filter((record) => selectedIds.includes(record.id));
  const selectableBulkModes = [
    ...(canBulkStatus ? ["status"] : []),
    ...(canMassEmail ? ["email"] : []),
    ...(admin ? ["owner", "delete"] : []),
  ];
  const effectiveBulkMode = selectableBulkModes.includes(bulkMode) ? bulkMode : selectableBulkModes[0] || "email";
  const toggleColumn = (column) => {
    const visibleColumns = listOptions.visibleColumns.includes(column)
      ? listOptions.visibleColumns.filter((item) => item !== column)
      : [...listOptions.visibleColumns, column];
    onListOptionsChange({ visibleColumns: visibleColumns.length ? visibleColumns : [column] });
  };
  useEffect(() => {
    setCriteriaMatch(/\s+or\s+/i.test(listOptions.advancedCriteria || "") ? "or" : "and");
    setCriteriaRows(criteriaRowsFromExpression(listOptions.advancedCriteria || "", allColumns));
  }, [moduleName, listOptions.advancedCriteria]);
  const updateCriteriaRow = (index, changes) => {
    setCriteriaRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...changes } : row));
  };
  const addCriteriaRow = () => {
    setCriteriaRows((current) => [...current, { field: allColumns[0] || "", operator: "equals", value: "" }]);
  };
  const removeCriteriaRow = (index) => {
    setCriteriaRows((current) => current.length === 1 ? [{ field: allColumns[0] || "", operator: "equals", value: "" }] : current.filter((_, rowIndex) => rowIndex !== index));
  };
  const applyCriteriaRows = () => {
    onListOptionsChange({ advancedCriteria: buildCriteriaExpression(criteriaRows, criteriaMatch) });
  };
  const clearCriteriaRows = () => {
    setCriteriaMatch("and");
    setCriteriaRows([{ field: allColumns[0] || "", operator: "equals", value: "" }]);
    onListOptionsChange({ advancedCriteria: "" });
  };
  const toggleRecord = (recordId) => {
    setSelectedIds((current) => current.includes(recordId) ? current.filter((id) => id !== recordId) : [...current, recordId]);
  };
  const togglePage = () => {
    setSelectedIds((current) => current.length === displayedRecords.length ? [] : displayedRecords.map((record) => record.id));
  };
  const submitBulkAction = () => {
    setBulkError("");
    const action = effectiveBulkMode;
    if (selectedIds.length === 0) {
      setBulkError("Select at least one record.");
      return;
    }
    if (action === "email") {
      onMassEmail(selectedRecords);
      return;
    }
    if ((action === "status" || action === "owner") && !bulkValue) {
      setBulkError(action === "owner" ? "Choose an owner." : "Choose a status.");
      return;
    }
    onBulkAction({
      ids: selectedIds,
      action,
      status: action === "status" ? bulkValue : null,
      ownerEmail: action === "owner" ? bulkValue : null,
    })
      .then(() => setSelectedIds([]))
      .catch((error) => setBulkError(error.message || "Bulk action failed."));
  };
  const closeRowActions = () => setOpenActionId(null);

  return (
    <section className="page module-page">
      <div className="module-toolbar">
        <div>
          <label className="view-selector">
            <select value={listOptions.view} onChange={(event) => onViewChange(event.target.value)}>
              {viewNames.map((view) => (
                <option key={view} value={view}>{view}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <div className="toolbar-actions">
          <label className="compact-control">
            <Filter size={16} />
            <select value={listOptions.filterField} onChange={(event) => onListOptionsChange({ filterField: event.target.value })}>
              {allColumns.map((column) => <option key={column} value={column}>{labelize(column)}</option>)}
            </select>
          </label>
          <label className="compact-control">
            <select value={listOptions.filterOperator || "contains"} onChange={(event) => onListOptionsChange({ filterOperator: event.target.value })}>
              {filterOperatorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <input
            className="toolbar-input"
            placeholder="Filter value"
            value={listOptions.filterValue}
            disabled={["is_empty", "is_not_empty"].includes(listOptions.filterOperator)}
            onChange={(event) => onListOptionsChange({ filterValue: event.target.value })}
          />
          {relatedOptions.length > 1 && (
            <label className="compact-control">
              <Briefcase size={16} />
              <select value={listOptions.relatedFilter || "All"} onChange={(event) => onListOptionsChange({ relatedFilter: event.target.value })}>
                {relatedOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          )}
          <details className="column-menu criteria-menu">
            <summary className="tool-button"><Filter size={16} /> Criteria</summary>
            <div className="criteria-builder">
              <label>
                <span>Match</span>
                <select value={criteriaMatch} onChange={(event) => setCriteriaMatch(event.target.value)}>
                  <option value="and">All conditions</option>
                  <option value="or">Any condition</option>
                </select>
              </label>
              {criteriaRows.map((row, index) => (
                <div className="criteria-row" key={`${row.field}-${index}`}>
                  <select value={row.field} onChange={(event) => updateCriteriaRow(index, { field: event.target.value })}>
                    {allColumns.map((column) => <option key={column} value={column}>{labelize(column)}</option>)}
                  </select>
                  <select value={row.operator} onChange={(event) => updateCriteriaRow(index, { operator: event.target.value })}>
                    {filterOperatorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                  <input
                    value={row.value}
                    disabled={["is_empty", "is_not_empty"].includes(row.operator)}
                    onChange={(event) => updateCriteriaRow(index, { value: event.target.value })}
                    placeholder="Value"
                  />
                  <button type="button" className="icon-button" title="Remove condition" onClick={() => removeCriteriaRow(index)}><X size={14} /></button>
                </div>
              ))}
              <footer>
                <button type="button" className="text-button" onClick={addCriteriaRow}><Plus size={14} /> Condition</button>
                <button type="button" className="text-button" onClick={clearCriteriaRows}>Clear</button>
                <button type="button" className="primary-button" onClick={applyCriteriaRows}>Apply</button>
              </footer>
            </div>
          </details>
          <label className="compact-control">
            <SortAsc size={16} />
            <select value={listOptions.sortBy} onChange={(event) => onListOptionsChange({ sortBy: event.target.value })}>
              {[...allColumns, "Created_Time", "Modified_Time"].map((column) => <option key={column} value={column}>{labelize(column)}</option>)}
            </select>
          </label>
          <button className="icon-button" title={listOptions.sortOrder === "asc" ? "Sort ascending" : "Sort descending"} onClick={() => onListOptionsChange({ sortOrder: listOptions.sortOrder === "asc" ? "desc" : "asc" })}>
            {listOptions.sortOrder === "asc" ? "A-Z" : "Z-A"}
          </button>
          <button className="icon-button" title="Refresh Custom View" onClick={onRefresh}><RefreshCw size={16} /></button>
          <button className="tool-button" onClick={onCreateView}><Plus size={16} /> View</button>
          <button className="tool-button" onClick={onManageViews}><Settings size={16} /> Manage</button>
          <button className="tool-button" onClick={onImport}><Upload size={16} /> Import</button>
          <button className="primary-button" onClick={onCreate}><Plus size={16} /> Create {singular(moduleName)}</button>
          <details className="column-menu">
            <summary className="tool-button"><Columns3 size={16} /> Columns</summary>
            <div>
              {allColumns.map((column) => (
                <label key={column}>
                  <input type="checkbox" checked={listOptions.visibleColumns.includes(column)} onChange={() => toggleColumn(column)} />
                  <span>{labelize(column)}</span>
                </label>
              ))}
            </div>
          </details>
        </div>
      </div>

      {!isDealKanban && !isTaskKanban && !isMeetingCalendar && !isCallTimeline && selectedIds.length > 0 && selectableBulkModes.length > 0 && (
        <div className="bulk-bar">
          <strong>{selectedIds.length} selected</strong>
          <select value={effectiveBulkMode} onChange={(event) => {
            setBulkMode(event.target.value);
            setBulkValue("");
          }}>
            {canBulkStatus && <option value="status">Update Status</option>}
            {canMassEmail && <option value="email">Mass Email</option>}
            {admin && <option value="owner">Assign Owner</option>}
            {admin && <option value="delete">Delete</option>}
          </select>
          {effectiveBulkMode === "status" && (
            <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
              <option value="">Choose status</option>
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          )}
          {effectiveBulkMode === "owner" && (
            <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
              <option value="">Choose owner</option>
              {users.map((user) => <option key={user.id} value={user.email}>{user.name}</option>)}
            </select>
          )}
          <button type="button" className={effectiveBulkMode === "delete" ? "danger-button" : "primary-button"} onClick={submitBulkAction}>
            {effectiveBulkMode === "email" ? "Compose" : "Apply"}
          </button>
          <button type="button" className="text-button" onClick={() => setSelectedIds([])}>Clear</button>
          {bulkError && <span className="bulk-error">{bulkError}</span>}
        </div>
      )}

      {moduleName === "Deals" && (
        <div className="view-mode-row">
          <div className="segmented-control" aria-label="Deal view mode">
            <button className={dealViewMode === "kanban" ? "active" : ""} onClick={() => onDealViewModeChange("kanban")}>Kanban</button>
            <button className={dealViewMode === "list" ? "active" : ""} onClick={() => onDealViewModeChange("list")}>List</button>
          </div>
        </div>
      )}

      {moduleName === "Tasks" && (
        <div className="view-mode-row">
          <div className="segmented-control" aria-label="Task view mode">
            <button className={taskViewMode === "kanban" ? "active" : ""} onClick={() => onTaskViewModeChange("kanban")}>Kanban</button>
            <button className={taskViewMode === "list" ? "active" : ""} onClick={() => onTaskViewModeChange("list")}>List</button>
          </div>
        </div>
      )}

      {moduleName === "Meetings" && (
        <div className="view-mode-row">
          <div className="segmented-control" aria-label="Meeting view mode">
            <button className={meetingViewMode === "calendar" ? "active" : ""} onClick={() => onMeetingViewModeChange("calendar")}>Calendar</button>
            <button className={meetingViewMode === "list" ? "active" : ""} onClick={() => onMeetingViewModeChange("list")}>List</button>
          </div>
        </div>
      )}

      {moduleName === "Calls" && (
        <div className="view-mode-row">
          <div className="segmented-control" aria-label="Call view mode">
            <button className={callViewMode === "timeline" ? "active" : ""} onClick={() => onCallViewModeChange("timeline")}>Timeline</button>
            <button className={callViewMode === "list" ? "active" : ""} onClick={() => onCallViewModeChange("list")}>List</button>
          </div>
        </div>
      )}

      {isDealKanban ? (
        <DealKanban records={records} onSelect={onSelect} onStageChange={onDealStageChange} onCreate={onCreate} onImport={onImport} />
      ) : isTaskKanban ? (
        <TaskKanban records={records} onSelect={onSelect} onStatusChange={onTaskStatusChange} onCreate={onCreate} onImport={onImport} />
      ) : isMeetingCalendar ? (
        <MeetingCalendar records={records} onSelect={onSelect} onEdit={onEdit} onCreate={onCreate} onImport={onImport} />
      ) : isCallTimeline ? (
        <CallTimeline records={records} onSelect={onSelect} onEdit={onEdit} onCreate={onCreate} onImport={onImport} />
      ) : (
      <div className="module-layout">
        <aside className="filter-panel">
          <h2>Filter {moduleName} by</h2>
          <FilterGroup title="System Defined Filters" items={(savedViews[moduleName] || []).slice(1)} />
          <FilterGroup title="Filter By Fields" items={allColumns.slice(0, 7)} />
          <FilterGroup
            title="Filter By Related Modules"
            items={relatedOptions.slice(1)}
            activeItem={listOptions.relatedFilter}
            onItemClick={(item) => onListOptionsChange({ relatedFilter: listOptions.relatedFilter === item ? "All" : item })}
          />
        </aside>

        <section className="record-list">
          <table>
            <thead>
              <tr>
                <th className="select-cell">
                  <input type="checkbox" checked={displayedRecords.length > 0 && selectedIds.length === displayedRecords.length} onChange={togglePage} />
                </th>
                {columns.map((column) => <th key={column}>{labelize(column)}</th>)}
                <th />
              </tr>
            </thead>
            <tbody>
              {displayedRecords.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2}>
                    <div className="empty-state">
                      <strong>No {moduleName} found.</strong>
                      <span>{listOptions.relatedFilter && listOptions.relatedFilter !== "All" ? "No records match this related-module filter." : "Create or import records to start working."}</span>
                      {(!listOptions.relatedFilter || listOptions.relatedFilter === "All") && (
                        <div className="empty-actions">
                          <button type="button" className="primary-button" onClick={onCreate}><Plus size={16} /> Create {singular(moduleName)}</button>
                          <button type="button" className="tool-button" onClick={onImport}><Upload size={16} /> Import</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : displayedRecords.map((record) => (
                <tr key={record.id} onClick={() => onSelect(record)}>
                  <td className="select-cell" onClick={(event) => event.stopPropagation()}>
                    <input type="checkbox" checked={selectedIds.includes(record.id)} onChange={() => toggleRecord(record.id)} />
                  </td>
                  {columns.map((column) => (
                    <td key={column}>{renderValue(record[column])}</td>
                  ))}
                  <td className="row-actions-cell" onClick={(event) => event.stopPropagation()}>
                    <button
                      type="button"
                      className="icon-button"
                      title="Row actions"
                      onClick={() => setOpenActionId(openActionId === record.id ? null : record.id)}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                    {openActionId === record.id && (
                      <div className="row-actions-menu">
                        <button type="button" onClick={() => {
                          closeRowActions();
                          onSelect(record);
                        }}>Open</button>
                        <button type="button" onClick={() => {
                          closeRowActions();
                          onEdit(record);
                        }}>Edit</button>
                        {admin && (
                          <button type="button" className="danger-menu-item" onClick={() => {
                            closeRowActions();
                            onDelete(record);
                          }}>Delete</button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <footer className="table-footer">
            <span>Total Records {totalRecords}</span>
            <div className="pager">
              <select value={listOptions.perPage} onChange={(event) => onListOptionsChange({ perPage: Number(event.target.value) })}>
                {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size} / page</option>)}
              </select>
              <button className="icon-button" disabled={!canGoPrevious} onClick={() => onListOptionsChange({ page: listOptions.page - 1 })} title="Previous page">
                <ChevronLeft size={16} />
              </button>
              <span>Page {pageInfo?.page || listOptions.page}</span>
              <button className="icon-button" disabled={!canGoNext} onClick={() => onListOptionsChange({ page: listOptions.page + 1 })} title="Next page">
                <ChevronRight size={16} />
              </button>
            </div>
          </footer>
        </section>
      </div>
      )}
    </section>
  );
}

function CustomViewModal({
  moduleName,
  mode,
  allColumns,
  listOptions,
  relatedOptions,
  customViews,
  onClose,
  onSave,
  onApply,
  onDelete,
}) {
  const [draft, setDraft] = useState(() => ({
    name: "",
    filterField: listOptions.filterField || allColumns[0],
    filterOperator: listOptions.filterOperator || "contains",
    filterValue: listOptions.filterValue || "",
    relatedFilter: listOptions.relatedFilter || "All",
    advancedCriteria: listOptions.advancedCriteria || "",
    sortBy: listOptions.sortBy || allColumns[0],
    sortOrder: listOptions.sortOrder || "asc",
    perPage: listOptions.perPage || 25,
    visibleColumns: listOptions.visibleColumns?.length ? listOptions.visibleColumns : allColumns.slice(0, 5),
  }));
  const [error, setError] = useState("");
  const isManageMode = mode === "manage";

  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const toggleColumn = (column) => {
    update("visibleColumns", draft.visibleColumns.includes(column)
      ? draft.visibleColumns.filter((item) => item !== column)
      : [...draft.visibleColumns, column]);
  };
  const loadView = (view) => {
    setDraft({
      name: view.name,
      filterField: view.filterField,
      filterOperator: view.filterOperator || "contains",
      filterValue: view.filterValue,
      relatedFilter: view.relatedFilter || "All",
      advancedCriteria: view.advancedCriteria || "",
      sortBy: view.sortBy,
      sortOrder: view.sortOrder,
      perPage: view.perPage,
      visibleColumns: view.visibleColumns,
    });
    setError("");
  };
  const submit = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError("Name this custom view.");
      return;
    }
    if ((savedViews[moduleName] || []).includes(name)) {
      setError("Choose a name that does not match a system view.");
      return;
    }
    if (draft.visibleColumns.length === 0) {
      setError("Choose at least one column.");
      return;
    }
    onSave({ ...draft, name });
  };

  return (
    <div className="modal-backdrop">
      <section className="record-modal custom-view-modal">
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>{isManageMode ? "Manage Custom Views" : "New Custom View"}</h2>
          </div>
          <button className="icon-button" onClick={onClose}>X</button>
        </header>
        <div className="custom-view-body">
          {isManageMode && (
            <aside className="custom-view-list">
              <strong>Saved Views</strong>
              {customViews.length === 0 ? (
                <span className="muted">No custom views yet.</span>
              ) : customViews.map((view) => (
                <div className="custom-view-row" key={view.name}>
                  <button type="button" className="text-button" onClick={() => loadView(view)}>{view.name}</button>
                  <div>
                    <button type="button" className="tool-button" onClick={() => onApply(view.name)}>Apply</button>
                    <button type="button" className="danger-button" onClick={() => onDelete(view.name)}>Delete</button>
                  </div>
                </div>
              ))}
            </aside>
          )}
          <form className="custom-view-form" onSubmit={submit}>
            <label>
              View Name
              <input value={draft.name} onChange={(event) => update("name", event.target.value)} placeholder={`My ${singular(moduleName)} View`} />
            </label>
            <div className="custom-view-grid">
              <label>
                Filter Field
                <select value={draft.filterField} onChange={(event) => update("filterField", event.target.value)}>
                  {allColumns.map((column) => <option key={column} value={column}>{labelize(column)}</option>)}
                </select>
              </label>
              <label>
                Filter Operator
                <select value={draft.filterOperator} onChange={(event) => update("filterOperator", event.target.value)}>
                  {filterOperatorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
              <label>
                Filter Value
                <input
                  value={draft.filterValue}
                  disabled={["is_empty", "is_not_empty"].includes(draft.filterOperator)}
                  onChange={(event) => update("filterValue", event.target.value)}
                  placeholder="Optional"
                />
              </label>
              {relatedOptions.length > 1 && (
                <label>
                  Related Filter
                  <select value={draft.relatedFilter} onChange={(event) => update("relatedFilter", event.target.value)}>
                    {relatedOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </label>
              )}
              <label>
                Criteria
                <input
                  value={draft.advancedCriteria || ""}
                  onChange={(event) => update("advancedCriteria", event.target.value)}
                  placeholder="(Stage:equals:Negotiation)"
                />
              </label>
              <label>
                Sort By
                <select value={draft.sortBy} onChange={(event) => update("sortBy", event.target.value)}>
                  {[...allColumns, "Created_Time", "Modified_Time"].map((column) => <option key={column} value={column}>{labelize(column)}</option>)}
                </select>
              </label>
              <label>
                Sort Order
                <select value={draft.sortOrder} onChange={(event) => update("sortOrder", event.target.value)}>
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </label>
              <label>
                Rows Per Page
                <select value={draft.perPage} onChange={(event) => update("perPage", Number(event.target.value))}>
                  {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
            </div>
            <div className="custom-view-columns">
              <strong>Columns</strong>
              <div>
                {allColumns.map((column) => (
                  <label key={column}>
                    <input type="checkbox" checked={draft.visibleColumns.includes(column)} onChange={() => toggleColumn(column)} />
                    <span>{labelize(column)}</span>
                  </label>
                ))}
              </div>
            </div>
            {error && <p className="form-error">{error}</p>}
            <footer>
              <button type="button" className="text-button" onClick={onClose}>Cancel</button>
              <button type="submit" className="primary-button">Save View</button>
            </footer>
          </form>
        </div>
      </section>
    </div>
  );
}

function CsvImportModal({ moduleName, existingRecords = [], onClose, onImported }) {
  const config = formConfigs[moduleName];
  const [csvText, setCsvText] = useState("");
  const [parsedCsv, setParsedCsv] = useState({ headers: [], rows: [] });
  const [fieldMappings, setFieldMappings] = useState({});
  const [duplicatePolicy, setDuplicatePolicy] = useState("skip");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const csvHeaders = config.fields.map((field) => field.label).join(",");
  const uniqueFields = config.fields.filter((field) => ["email", "phone", "mobile", "website", "accountName", "dealName", "campaignName", "subject"].includes(field.name));
  const defaultUniqueField = uniqueFields.find((field) => field.name === "email") || uniqueFields[0] || config.fields.find((field) => field.required);
  const [uniqueFieldName, setUniqueFieldName] = useState(defaultUniqueField?.name || "");

  const loadFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text()
      .then(setCsvText)
      .catch(() => setError("CSV file could not be read."));
  };

  useEffect(() => {
    setSummary(null);
    if (!csvText.trim()) {
      setParsedCsv({ headers: [], rows: [] });
      setFieldMappings({});
      setError("");
      return;
    }
    try {
      const parsed = parseCsvWithHeaders(csvText);
      setParsedCsv(parsed);
      setFieldMappings((current) => {
        const next = {};
        config.fields.forEach((field) => {
          next[field.name] = current[field.name] || autoMatchCsvHeader(field, parsed.headers) || "";
        });
        return next;
      });
      setError("");
    } catch (parseError) {
      setParsedCsv({ headers: [], rows: [] });
      setFieldMappings({});
      setError(parseError.message || "CSV could not be parsed.");
    }
  }, [csvText, moduleName]);

  const mappedRows = useMemo(() => {
    return parsedCsv.rows.map((row) => {
      return config.fields.reduce((record, field) => {
        const header = fieldMappings[field.name];
        record[field.name] = header ? row[header] || "" : "";
        return record;
      }, {});
    });
  }, [parsedCsv.rows, fieldMappings, config.fields]);

  const importReview = useMemo(() => {
    return reviewImportRows(mappedRows, config.fields, uniqueFieldName, existingRecords, duplicatePolicy);
  }, [mappedRows, config.fields, uniqueFieldName, existingRecords, duplicatePolicy]);

  const updateMapping = (fieldName, header) => {
    setFieldMappings((current) => ({ ...current, [fieldName]: header }));
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    setSummary(null);
    if (parsedCsv.rows.length === 0) {
      setError("CSV must include at least one data row.");
      return;
    }
    if (importReview.requiredFailures.length) {
      setSummary({ total: mappedRows.length, success: 0, skipped: importReview.skippedDuplicates.length, failed: importReview.requiredFailures.length, failures: importReview.requiredFailures });
      setError("Fix validation errors before importing.");
      return;
    }
    if (importReview.importableRows.length === 0) {
      setSummary({
        total: mappedRows.length,
        success: 0,
        skipped: importReview.skippedDuplicates.length,
        failed: importReview.requiredFailures.length,
        failures: importReview.skippedDuplicates,
      });
      setError("No rows are ready to import with the current mapping and duplicate policy.");
      return;
    }

    setIsImporting(true);
    Promise.allSettled(importReview.importableRows.map(({ row }) => {
      const form = config.fields.reduce((result, field) => {
        result[field.name] = row[field.name] ?? "";
        return result;
      }, {});
      return apiFetch(`${API_BASE}/${moduleName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalizePayload(form, config.fields)),
      }).then((response) => response.ok ? response.json() : Promise.reject(new Error(`${singular(moduleName)} import failed.`)));
    }))
      .then((results) => {
        const rowFailures = results
          .map((result, index) => result.status === "rejected" ? { row: importReview.importableRows[index].rowNumber, message: result.reason?.message || "Row import failed." } : null)
          .filter(Boolean);
        const success = results.length - rowFailures.length;
        setSummary({ total: mappedRows.length, success, skipped: importReview.skippedDuplicates.length, failed: rowFailures.length, failures: [...importReview.skippedDuplicates, ...rowFailures] });
        if (success > 0) {
          onImported(success);
        }
        if (rowFailures.length > 0) {
          setError(`${rowFailures.length} row${rowFailures.length === 1 ? "" : "s"} could not be imported.`);
        }
      })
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
          {parsedCsv.headers.length > 0 && (
            <>
              <section className="import-review-panel">
                <div className="panel-title">
                  <h2>Map Fields</h2>
                  <span>{parsedCsv.rows.length} rows detected</span>
                </div>
                <div className="import-mapping-grid">
                  {config.fields.map((field) => (
                    <label key={field.name}>
                      <span>{field.label}{field.required ? " *" : ""}</span>
                      <select value={fieldMappings[field.name] || ""} onChange={(event) => updateMapping(field.name, event.target.value)}>
                        <option value="">Do not import</option>
                        {parsedCsv.headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              </section>
              <section className="import-review-panel">
                <div className="panel-title">
                  <h2>Duplicate Handling</h2>
                  <span>{importReview.skippedDuplicates.length} duplicate rows</span>
                </div>
                <div className="import-duplicate-controls">
                  <label>
                    <span>Match duplicates by</span>
                    <select value={uniqueFieldName} onChange={(event) => setUniqueFieldName(event.target.value)}>
                      {uniqueFields.map((field) => <option key={field.name} value={field.name}>{field.label}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Duplicate action</span>
                    <select value={duplicatePolicy} onChange={(event) => setDuplicatePolicy(event.target.value)}>
                      <option value="skip">Skip duplicates</option>
                      <option value="import">Import anyway</option>
                    </select>
                  </label>
                </div>
                <div className="import-preview-grid">
                  <MetricCard label="Ready" value={importReview.importableRows.length} />
                  <MetricCard label="Skipped" value={importReview.skippedDuplicates.length} />
                  <MetricCard label="Needs Fix" value={importReview.requiredFailures.length} />
                </div>
              </section>
            </>
          )}
          {summary && (
            <div className="import-summary">
              <strong>{summary.success} imported, {summary.skipped || 0} skipped, {summary.failed} failed, {summary.total} total</strong>
              {summary.failures.length > 0 && (
                <ul>
                  {summary.failures.slice(0, 6).map((failure) => (
                    <li key={`${failure.row}-${failure.message}`}>Row {failure.row}: {failure.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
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

function autoMatchCsvHeader(field, headers) {
  const candidates = [field.name, field.sourceKey, field.label]
    .filter(Boolean)
    .map(normalizeHeader);
  return headers.find((header) => candidates.includes(normalizeHeader(header))) || "";
}

function normalizeHeader(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function reviewImportRows(rows, fields, uniqueFieldName, existingRecords, duplicatePolicy) {
  const requiredFailures = [];
  const skippedDuplicates = [];
  const importableRows = [];
  const uniqueField = fields.find((field) => field.name === uniqueFieldName);
  const existingValues = new Set(
    existingRecords
      .map((record) => normalizeDuplicateValue(record[uniqueField?.sourceKey] ?? record[uniqueFieldName]))
      .filter(Boolean)
  );
  const seenValues = new globalThis.Map();

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const missingFields = fields
      .filter((field) => field.required && !String(row[field.name] || "").trim())
      .map((field) => field.label);
    if (missingFields.length) {
      requiredFailures.push({ row: rowNumber, message: `Missing required fields: ${missingFields.join(", ")}` });
      return;
    }

    const duplicateValue = normalizeDuplicateValue(row[uniqueFieldName]);
    const duplicateFromCsv = duplicateValue && seenValues.has(duplicateValue);
    const duplicateFromCrm = duplicateValue && existingValues.has(duplicateValue);
    if (duplicateValue && duplicatePolicy === "skip" && (duplicateFromCsv || duplicateFromCrm)) {
      skippedDuplicates.push({
        row: rowNumber,
        message: duplicateFromCsv
          ? `Skipped duplicate ${uniqueField?.label || "value"}; also appears on row ${seenValues.get(duplicateValue)}.`
          : `Skipped duplicate ${uniqueField?.label || "value"} already in CRM.`,
      });
      return;
    }
    if (duplicateValue) {
      seenValues.set(duplicateValue, rowNumber);
    }
    importableRows.push({ rowNumber, row });
  });

  return { requiredFailures, skippedDuplicates, importableRows };
}

function normalizeDuplicateValue(value) {
  return String(value || "").trim().toLowerCase();
}

function ModuleEmptyState({ moduleName, title, description, onCreate, onImport, extraAction }) {
  return (
    <div className="empty-state action-empty-state">
      <strong>{title || `No ${moduleName} found.`}</strong>
      <span>{description || `Create or import ${moduleName.toLowerCase()} to start working.`}</span>
      <div className="empty-actions">
        <button type="button" className="primary-button" onClick={onCreate}><Plus size={16} /> Create {singular(moduleName)}</button>
        <button type="button" className="tool-button" onClick={onImport}><Upload size={16} /> Import</button>
        {extraAction}
      </div>
    </div>
  );
}

function DealKanban({ records, onSelect, onStageChange, onCreate, onImport }) {
  const grouped = useMemo(() => {
    return dealStages.reduce((result, stage) => {
      result[stage.name] = records.filter((record) => (record.Stage || "Qualification") === stage.name);
      return result;
    }, {});
  }, [records]);

  if (records.length === 0) {
    return (
      <section className="record-list">
        <ModuleEmptyState moduleName="Deals" onCreate={onCreate} onImport={onImport} description="Create deals or import a pipeline file to build your stage board." />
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

function TaskKanban({ records, onSelect, onStatusChange, onCreate, onImport }) {
  const statuses = bulkStatusOptions("Tasks");
  const grouped = useMemo(() => {
    return statuses.reduce((result, status) => {
      result[status] = records.filter((record) => (record.Status || "Not Started") === status);
      return result;
    }, {});
  }, [records, statuses]);

  if (records.length === 0) {
    return (
      <section className="record-list">
        <ModuleEmptyState moduleName="Tasks" onCreate={onCreate} onImport={onImport} description="Create a task or import follow-up work to start a task board." />
      </section>
    );
  }

  return (
    <section className="kanban-board task-kanban-board" aria-label="Tasks Kanban">
      {statuses.map((status) => {
        const statusRecords = grouped[status] || [];
        const overdueCount = statusRecords.filter((record) => {
          if (!record.Due_Date || status === "Completed") return false;
          const due = new Date(`${record.Due_Date}T00:00:00`);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return due < today;
        }).length;
        return (
          <div className="kanban-column" key={status}>
            <header>
              <div>
                <h2>{status}</h2>
                <span>{statusRecords.length} tasks</span>
              </div>
              {overdueCount > 0 && <strong>{overdueCount} overdue</strong>}
            </header>
            <div className="kanban-card-list">
              {statusRecords.length === 0 ? (
                <div className="kanban-empty">No tasks</div>
              ) : statusRecords.map((record) => (
                <article className="deal-card task-card" key={record.id} onClick={() => onSelect(record)}>
                  <div>
                    <strong>{record.Subject}</strong>
                    <span>{record.Related_To || record.Related_Module || "No related record"}</span>
                  </div>
                  <div className="deal-card-meta">
                    <span>{record.Priority || "Normal"}</span>
                    <span>{record.Due_Date ? formatDateTime(record.Due_Date) : "No due date"}</span>
                  </div>
                  <select
                    value={record.Status || status}
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => onStatusChange(record, event.target.value)}
                    aria-label={`Change status for ${record.Subject}`}
                  >
                    {statuses.map((option) => <option key={option} value={option}>{option}</option>)}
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

function MeetingCalendar({ records, onSelect, onEdit, onCreate, onImport }) {
  const grouped = useMemo(() => {
    const sorted = [...records].sort((first, second) => {
      return new Date(first.Start_Time || 0) - new Date(second.Start_Time || 0);
    });
    return sorted.reduce((result, record) => {
      const key = meetingDayKey(record.Start_Time);
      if (!result[key]) result[key] = [];
      result[key].push(record);
      return result;
    }, {});
  }, [records]);
  const dayKeys = Object.keys(grouped);

  if (records.length === 0) {
    return (
      <section className="calendar-board">
        <ModuleEmptyState moduleName="Meetings" onCreate={onCreate} onImport={onImport} description="Create a meeting or import scheduled events to build the calendar." />
      </section>
    );
  }

  return (
    <section className="calendar-board" aria-label="Meetings Calendar">
      {dayKeys.map((dayKey) => (
        <div className="calendar-day" key={dayKey}>
          <header>
            <div>
              <h2>{formatMeetingDay(dayKey)}</h2>
              <span>{grouped[dayKey].length} meetings</span>
            </div>
          </header>
          <div className="calendar-event-list">
            {grouped[dayKey].map((record) => (
              <article className="calendar-event" key={record.id} onClick={() => onSelect(record)}>
                <div className="calendar-event-time">
                  <strong>{formatMeetingTime(record.Start_Time)}</strong>
                  <span>{formatMeetingTime(record.End_Time)}</span>
                </div>
                <div className="calendar-event-body">
                  <strong>{record.Title}</strong>
                  <span>{record.Location || "No location"}</span>
                  <span>{record.Related_To || record.Related_Module || "No related record"}</span>
                </div>
                <button
                  type="button"
                  className="tool-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(record);
                  }}
                >
                  Edit
                </button>
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function CallTimeline({ records, onSelect, onEdit, onCreate, onImport }) {
  const grouped = useMemo(() => {
    const sorted = [...records].sort((first, second) => {
      return new Date(second.Call_Start_Time || 0) - new Date(first.Call_Start_Time || 0);
    });
    return sorted.reduce((result, record) => {
      const key = record.Call_Type || "Other";
      if (!result[key]) result[key] = [];
      result[key].push(record);
      return result;
    }, {});
  }, [records]);
  const callTypes = ["Outbound", "Inbound", "Missed", ...Object.keys(grouped).filter((type) => !["Outbound", "Inbound", "Missed"].includes(type))];

  if (records.length === 0) {
    return (
      <section className="call-timeline">
        <ModuleEmptyState moduleName="Calls" onCreate={onCreate} onImport={onImport} description="Log calls, schedule outbound calls, or import call history." />
      </section>
    );
  }

  return (
    <section className="call-timeline" aria-label="Calls Timeline">
      {callTypes.filter((type) => grouped[type]?.length).map((type) => (
        <div className="call-lane" key={type}>
          <header>
            <div>
              <h2>{type}</h2>
              <span>{grouped[type].length} calls</span>
            </div>
          </header>
          <div className="call-card-list">
            {grouped[type].map((record) => (
              <article className="call-card" key={record.id} onClick={() => onSelect(record)}>
                <div className="call-card-time">
                  <strong>{formatCallDay(record.Call_Start_Time)}</strong>
                  <span>{formatMeetingTime(record.Call_Start_Time)}</span>
                </div>
                <div className="call-card-body">
                  <strong>{record.Subject}</strong>
                  <span>{record.Related_To || record.Related_Module || "No related record"}</span>
                  <span>{record.Call_Duration || "No duration"} duration</span>
                </div>
                <button
                  type="button"
                  className="tool-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(record);
                  }}
                >
                  Edit
                </button>
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function RecordFormModal({ moduleName, record, initialValues, records, onClose, onCreated, onSaved }) {
  const config = formConfigs[moduleName];
  const [form, setForm] = useState(() => initialForm(config.fields, record, initialValues));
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
    apiFetch(`${API_BASE}/${moduleName}${isEdit ? `/${record.id}` : ""}`, {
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
  const labelClassName = field.wide ? "wide-field" : undefined;
  if (field.type === "select") {
    return (
      <label className={labelClassName}>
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
      <label className={labelClassName}>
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

  if (field.type === "textarea") {
    return (
      <label className={labelClassName}>
        <span>{field.label}</span>
        <textarea
          required={field.required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  return (
    <label className={labelClassName}>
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
      { name: "mobile", label: "Mobile", sourceKey: "Mobile" },
      { name: "salutation", label: "Salutation", sourceKey: "Salutation", type: "select", options: ["", "Mr.", "Ms.", "Mrs.", "Dr."], defaultValue: "" },
      { name: "title", label: "Title", sourceKey: "Title" },
      { name: "leadSource", label: "Lead Source", sourceKey: "Lead_Source", type: "select", options: ["Website", "Advertisement", "Cold Call", "Employee Referral", "Partner"], defaultValue: "Website" },
      { name: "leadStatus", label: "Lead Status", sourceKey: "Lead_Status", type: "select", options: ["New", "Contacted", "Qualified", "Lost"], defaultValue: "New" },
      { name: "rating", label: "Rating", sourceKey: "Rating", type: "select", options: ["", "Acquired", "Active", "Market Failed", "Project Cancelled", "Shut Down"], defaultValue: "" },
      { name: "annualRevenue", label: "Annual Revenue", sourceKey: "Annual_Revenue", type: "number" },
      { name: "industry", label: "Industry", sourceKey: "Industry" },
      { name: "numberOfEmployees", label: "Number of Employees", sourceKey: "Number_of_Employees", type: "number" },
      { name: "website", label: "Website", sourceKey: "Website" },
      { name: "fax", label: "Fax", sourceKey: "Fax" },
      { name: "secondaryEmail", label: "Secondary Email", sourceKey: "Secondary_Email", type: "email" },
      { name: "street", label: "Street", sourceKey: "Street" },
      { name: "city", label: "City", sourceKey: "City" },
      { name: "state", label: "State", sourceKey: "State" },
      { name: "country", label: "Country", sourceKey: "Country" },
      { name: "zipCode", label: "Zip Code", sourceKey: "Zip_Code" },
      { name: "description", label: "Description", sourceKey: "Description", type: "textarea", wide: true },
    ],
  },
  Accounts: {
    fields: [
      { name: "accountName", label: "Account Name", sourceKey: "Account_Name", required: true },
      { name: "parentAccountId", label: "Parent Account", sourceKey: "Parent_Account_Id", type: "record", module: "Accounts" },
      { name: "accountNumber", label: "Account Number", sourceKey: "Account_Number" },
      { name: "accountSite", label: "Account Site", sourceKey: "Account_Site" },
      { name: "phone", label: "Phone", sourceKey: "Phone" },
      { name: "fax", label: "Fax", sourceKey: "Fax" },
      { name: "website", label: "Website", sourceKey: "Website" },
      { name: "industry", label: "Industry", sourceKey: "Industry" },
      { name: "accountType", label: "Account Type", sourceKey: "Account_Type", type: "select", options: ["", "Customer", "Partner", "Prospect", "Vendor"], defaultValue: "" },
      { name: "annualRevenue", label: "Annual Revenue", sourceKey: "Annual_Revenue", type: "number" },
      { name: "employees", label: "Employees", sourceKey: "Employees", type: "number" },
      { name: "ownership", label: "Ownership", sourceKey: "Ownership" },
      { name: "rating", label: "Rating", sourceKey: "Rating", type: "select", options: ["", "Acquired", "Active", "Market Failed", "Project Cancelled", "Shut Down"], defaultValue: "" },
      { name: "sicCode", label: "SIC Code", sourceKey: "SIC_Code" },
      { name: "tickerSymbol", label: "Ticker Symbol", sourceKey: "Ticker_Symbol" },
      { name: "billingStreet", label: "Billing Street", sourceKey: "Billing_Street" },
      { name: "billingCity", label: "Billing City", sourceKey: "Billing_City" },
      { name: "billingState", label: "Billing State", sourceKey: "Billing_State" },
      { name: "billingCountry", label: "Billing Country", sourceKey: "Billing_Country" },
      { name: "billingZip", label: "Billing Zip", sourceKey: "Billing_Zip" },
      { name: "shippingStreet", label: "Shipping Street", sourceKey: "Shipping_Street" },
      { name: "shippingCity", label: "Shipping City", sourceKey: "Shipping_City" },
      { name: "shippingState", label: "Shipping State", sourceKey: "Shipping_State" },
      { name: "shippingCountry", label: "Shipping Country", sourceKey: "Shipping_Country" },
      { name: "shippingZip", label: "Shipping Zip", sourceKey: "Shipping_Zip" },
      { name: "description", label: "Description", sourceKey: "Description", type: "textarea", wide: true },
    ],
  },
  Contacts: {
    fields: [
      { name: "firstName", label: "First Name", sourceKey: "First_Name" },
      { name: "lastName", label: "Last Name", sourceKey: "Last_Name", required: true },
      { name: "accountId", label: "Account Name", sourceKey: "Account_Id", type: "record", module: "Accounts" },
      { name: "reportsToContactId", label: "Reporting To", sourceKey: "Reports_To_Contact_Id", type: "record", module: "Contacts" },
      { name: "salutation", label: "Salutation", sourceKey: "Salutation", type: "select", options: ["", "Mr.", "Ms.", "Mrs.", "Dr."], defaultValue: "" },
      { name: "email", label: "Email", sourceKey: "Email", type: "email" },
      { name: "secondaryEmail", label: "Secondary Email", sourceKey: "Secondary_Email", type: "email" },
      { name: "phone", label: "Phone", sourceKey: "Phone" },
      { name: "mobile", label: "Mobile", sourceKey: "Mobile" },
      { name: "homePhone", label: "Home Phone", sourceKey: "Home_Phone" },
      { name: "otherPhone", label: "Other Phone", sourceKey: "Other_Phone" },
      { name: "fax", label: "Fax", sourceKey: "Fax" },
      { name: "title", label: "Title", sourceKey: "Title" },
      { name: "department", label: "Department", sourceKey: "Department" },
      { name: "leadSource", label: "Lead Source", sourceKey: "Lead_Source", type: "select", options: ["", "Website", "Advertisement", "Cold Call", "Employee Referral", "Partner"], defaultValue: "" },
      { name: "dateOfBirth", label: "Date of Birth", sourceKey: "Date_of_Birth", type: "date" },
      { name: "assistant", label: "Assistant", sourceKey: "Assistant" },
      { name: "assistantPhone", label: "Assistant Phone", sourceKey: "Assistant_Phone" },
      { name: "skypeId", label: "Skype ID", sourceKey: "Skype_ID" },
      { name: "twitter", label: "Twitter", sourceKey: "Twitter" },
      { name: "mailingStreet", label: "Mailing Street", sourceKey: "Mailing_Street" },
      { name: "mailingCity", label: "Mailing City", sourceKey: "Mailing_City" },
      { name: "mailingState", label: "Mailing State", sourceKey: "Mailing_State" },
      { name: "mailingCountry", label: "Mailing Country", sourceKey: "Mailing_Country" },
      { name: "mailingZip", label: "Mailing Zip", sourceKey: "Mailing_Zip" },
      { name: "otherStreet", label: "Other Street", sourceKey: "Other_Street" },
      { name: "otherCity", label: "Other City", sourceKey: "Other_City" },
      { name: "otherState", label: "Other State", sourceKey: "Other_State" },
      { name: "otherCountry", label: "Other Country", sourceKey: "Other_Country" },
      { name: "otherZip", label: "Other Zip", sourceKey: "Other_Zip" },
      { name: "description", label: "Description", sourceKey: "Description", type: "textarea", wide: true },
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
      { name: "type", label: "Type", sourceKey: "Type", type: "select", options: ["", "New Business", "Existing Business"], defaultValue: "" },
      { name: "nextStep", label: "Next Step", sourceKey: "Next_Step" },
      { name: "campaignSource", label: "Campaign Source", sourceKey: "Campaign_Source" },
      { name: "salesCycleDuration", label: "Sales Cycle Duration", sourceKey: "Sales_Cycle_Duration", type: "number" },
      { name: "overallSalesDuration", label: "Overall Sales Duration", sourceKey: "Overall_Sales_Duration", type: "number" },
      { name: "description", label: "Description", sourceKey: "Description", type: "textarea", wide: true },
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

function initialForm(fields, record, initialValues = null) {
  return fields.reduce((form, field) => {
    if (!record && initialValues && Object.prototype.hasOwnProperty.call(initialValues, field.name)) {
      form[field.name] = initialValues[field.name];
      return form;
    }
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
  const parsed = parseCsvWithHeaders(text);
  return parsed.rows;
}

function parseCsvWithHeaders(text) {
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
    return { headers: [], rows: [] };
  }
  const headers = nonEmptyRows[0].map((header) => header.trim());
  return {
    headers,
    rows: nonEmptyRows.slice(1).map((cells) => {
    return headers.reduce((record, header, index) => {
      record[header] = cells[index] || "";
      return record;
    }, {});
    }),
  };
}

function formatFormValue(value, field) {
  if (value === null || value === undefined) return "";
  if (field.type === "datetime-local") return String(value).slice(0, 16);
  return String(value);
}

function FilterGroup({ title, items, activeItem, onItemClick }) {
  return (
    <div className="filter-group">
      <h3>{title}</h3>
      {items.map((item) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={activeItem === item}
            onChange={() => onItemClick?.(item)}
          />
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

function UsersAdmin({ users, onRefresh, onEdit, onCreate }) {
  useEffect(() => {
    onRefresh();
  }, []);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>User Management</h1>
        </div>
        <button className="primary-button" onClick={onCreate}><Plus size={16} /> Add User</button>
      </div>
      <section className="record-list">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Users</p>
            <h2>CRM Access</h2>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} onClick={() => onEdit(user)}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
                <td><button className="tool-button" onClick={(event) => {
                  event.stopPropagation();
                  onEdit(user);
                }}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <SmtpSettingsPanel />
    </section>
  );
}

function ApiExplorer() {
  const [catalog, setCatalog] = useState([]);
  const [modulesMeta, setModulesMeta] = useState([]);
  const [methodFilter, setMethodFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [status, setStatus] = useState({ state: "loading", message: "" });
  const [query, setQuery] = useState("select Lead_Name, Company, Email from Leads where Company is not null limit 5");
  const [queryResult, setQueryResult] = useState(null);
  const [queryStatus, setQueryStatus] = useState({ state: "idle", message: "" });

  const load = () => {
    setStatus({ state: "loading", message: "" });
    Promise.all([
      apiFetch(`${API_BASE}/__apis`).then((response) => response.ok ? response.json() : Promise.reject(new Error("API catalog unavailable"))),
      apiFetch(`${API_BASE}/settings/modules`).then((response) => response.ok ? response.json() : Promise.reject(new Error("Module metadata unavailable"))),
    ])
      .then(([apiPayload, modulePayload]) => {
        setCatalog(apiPayload.apis || []);
        setModulesMeta(modulePayload.modules || []);
        setStatus({ state: "ready", message: "" });
      })
      .catch((error) => setStatus({ state: "error", message: error.message || "API metadata unavailable" }));
  };

  useEffect(() => {
    load();
  }, []);

  const methods = ["All", ...Array.from(new Set(catalog.map((api) => api.method))).sort()];
  const categories = ["All", ...Array.from(new Set(catalog.map((api) => api.category))).sort()];
  const filteredApis = catalog.filter((api) => {
    const matchesMethod = methodFilter === "All" || api.method === methodFilter;
    const matchesCategory = categoryFilter === "All" || api.category === categoryFilter;
    return matchesMethod && matchesCategory;
  });
  const metadataCount = catalog.filter((api) => api.category === "metadata").length;
  const recordCount = catalog.filter((api) => api.category === "records").length;

  const runQuery = (event) => {
    event.preventDefault();
    setQueryStatus({ state: "loading", message: "" });
    setQueryResult(null);
    apiFetch(`${API_BASE}/coql`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ select_query: query }),
    })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body?.data?.[0]?.message || "Query failed");
      }))
      .then((payload) => {
        setQueryResult(payload);
        setQueryStatus({ state: "ready", message: `${payload.data?.length || 0} rows` });
      })
      .catch((error) => setQueryStatus({ state: "error", message: error.message || "Query failed" }));
  };

  const resultRows = queryResult?.data || [];
  const resultColumns = resultRows.length ? Object.keys(resultRows[0]).slice(0, 8) : [];

  return (
    <section className="page api-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Developer Surface</p>
          <h1>CRM APIs</h1>
        </div>
        <button type="button" className="tool-button" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>

      <div className="kpi-grid">
        <MetricCard label="Endpoints" value={catalog.length} />
        <MetricCard label="Record APIs" value={recordCount} />
        <MetricCard label="Metadata APIs" value={metadataCount} />
        <MetricCard label="Modules" value={modulesMeta.length} />
      </div>

      <div className="api-layout">
        <section className="panel api-catalog-panel">
          <div className="panel-title">
            <div>
              <strong>API Catalog</strong>
              <span>{status.state === "error" ? status.message : `${filteredApis.length} shown`}</span>
            </div>
            <div className="document-controls">
              <select value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
                {methods.map((method) => <option key={method}>{method}</option>)}
              </select>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
          </div>
          {status.state === "loading" ? (
            <div className="empty-state">Loading API catalog...</div>
          ) : (
            <div className="api-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Path</th>
                    <th>Category</th>
                    <th>Name</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApis.map((api) => (
                    <tr key={api.id}>
                      <td><span className={`api-method api-method-${api.method.toLowerCase()}`}>{api.method}</span></td>
                      <td><code>{api.path}</code></td>
                      <td>{labelize(api.category)}</td>
                      <td>{api.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel api-query-panel">
          <div className="panel-title">
            <div>
              <strong>COQL Query</strong>
              <span>{queryStatus.message || "Ready"}</span>
            </div>
          </div>
          <form className="api-query-form" onSubmit={runQuery}>
            <textarea value={query} onChange={(event) => setQuery(event.target.value)} rows={4} />
            <button type="submit" className="primary-button" disabled={queryStatus.state === "loading"}>
              <Search size={16} /> {queryStatus.state === "loading" ? "Running..." : "Run Query"}
            </button>
          </form>
          {queryStatus.state === "error" && <div className="form-error">{queryStatus.message}</div>}
          {resultRows.length > 0 && (
            <div className="api-result-table">
              <table>
                <thead>
                  <tr>
                    {resultColumns.map((column) => <th key={column}>{labelize(column)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {resultRows.map((row, index) => (
                    <tr key={row.id || index}>
                      {resultColumns.map((column) => <td key={column}>{renderValue(row[column])}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function SmtpSettingsPanel() {
  const [form, setForm] = useState({
    enabled: false,
    host: "",
    port: 587,
    username: "",
    password: "",
    fromEmail: "",
    fromName: "",
    replyToEmail: "",
    securityMode: "STARTTLS",
  });
  const [passwordSet, setPasswordSet] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
    setError("");
  };

  const load = () => {
    setIsLoading(true);
    setError("");
    apiFetch(`${API_BASE}/settings/email`)
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body.message || "Email settings could not be loaded.");
      }))
      .then((settings) => {
        setForm({
          enabled: Boolean(settings.enabled),
          host: settings.host || "",
          port: settings.port || 587,
          username: settings.username || "",
          password: "",
          fromEmail: settings.fromEmail || "",
          fromName: settings.fromName || "",
          replyToEmail: settings.replyToEmail || "",
          securityMode: settings.securityMode || "STARTTLS",
        });
        setPasswordSet(Boolean(settings.passwordSet));
      })
      .catch((loadError) => setError(loadError.message || "Email settings could not be loaded."))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setError("");
    apiFetch(`${API_BASE}/settings/email`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, port: Number(form.port) || 587 }),
    })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body.message || "Email settings could not be saved.");
      }))
      .then((settings) => {
        setPasswordSet(Boolean(settings.passwordSet));
        setForm((current) => ({ ...current, password: "" }));
        setMessage("Email settings saved.");
      })
      .catch((saveError) => setError(saveError.message || "Email settings could not be saved."))
      .finally(() => setIsSaving(false));
  };

  const testConnection = () => {
    setIsTesting(true);
    setMessage("");
    setError("");
    apiFetch(`${API_BASE}/settings/email/test`, { method: "POST" })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body.message || "SMTP connection could not be tested.");
      }))
      .then((result) => {
        if (result.success) {
          setMessage(result.message || "SMTP connection successful.");
        } else {
          setError(result.message || "SMTP connection failed.");
        }
      })
      .catch((testError) => setError(testError.message || "SMTP connection could not be tested."))
      .finally(() => setIsTesting(false));
  };

  return (
    <section className="record-list">
      <form onSubmit={submit}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Email</p>
            <h2>SMTP Configuration</h2>
          </div>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => update("enabled", event.target.checked)}
            />
            <span>Enable SMTP delivery</span>
          </label>
        </div>
        {isLoading ? (
          <div className="empty-state">Loading email settings...</div>
        ) : (
          <>
            <div className="form-grid">
              <label><span>SMTP Host</span><input value={form.host} onChange={(event) => update("host", event.target.value)} placeholder="smtp.example.com" /></label>
              <label><span>Port</span><input type="number" min="1" max="65535" value={form.port} onChange={(event) => update("port", event.target.value)} /></label>
              <label><span>Security</span><select value={form.securityMode} onChange={(event) => update("securityMode", event.target.value)}><option value="STARTTLS">STARTTLS</option><option value="SSL">SSL</option><option value="NONE">None</option></select></label>
              <label><span>Username</span><input value={form.username} onChange={(event) => update("username", event.target.value)} autoComplete="username" /></label>
              <label><span>Password</span><input type="password" value={form.password} onChange={(event) => update("password", event.target.value)} autoComplete="new-password" placeholder={passwordSet ? "Leave blank to keep current password" : ""} /></label>
              <label><span>From Email</span><input type="email" value={form.fromEmail} onChange={(event) => update("fromEmail", event.target.value)} placeholder="sales@example.com" /></label>
              <label><span>From Name</span><input value={form.fromName} onChange={(event) => update("fromName", event.target.value)} placeholder="Kiran CRM" /></label>
              <label><span>Reply-To Email</span><input type="email" value={form.replyToEmail} onChange={(event) => update("replyToEmail", event.target.value)} /></label>
            </div>
            {message && <p className="form-success">{message}</p>}
            {error && <p className="form-error">{error}</p>}
            <footer>
              <button type="button" className="tool-button" onClick={load} disabled={isSaving || isTesting}><RefreshCw size={14} /> Reload</button>
              <button type="button" className="tool-button" onClick={testConnection} disabled={isSaving || isTesting}>{isTesting ? "Testing..." : "Test Connection"}</button>
              <button type="submit" className="primary-button" disabled={isSaving || isTesting}>{isSaving ? "Saving..." : "Save Email Settings"}</button>
            </footer>
          </>
        )}
      </form>
    </section>
  );
}

function AccessDenied() {
  return (
    <section className="page">
      <div className="empty-state">
        <strong>Administrator access required.</strong>
        <span>This area is available only to admin users.</span>
      </div>
    </section>
  );
}

function UserModal({ user, onClose, onSaved }) {
  const isEdit = Boolean(user.id);
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    role: user.role || "Sales Rep",
    status: user.status || "Active",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    setIsSaving(true);
    apiFetch(`${API_BASE}/auth/users${isEdit ? `/${user.id}` : ""}`, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then((response) => response.ok ? response.json() : response.json().catch(() => ({})).then((body) => {
        throw new Error(body.message || "User could not be saved.");
      }))
      .then(onSaved)
      .catch((saveError) => setError(saveError.message || "User could not be saved."))
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="record-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="eyebrow">Admin</p>
            <h2>{isEdit ? "Edit" : "Add"} User</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>
        <div className="form-grid">
          <label><span>Name</span><input required value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
          <label><span>Email</span><input required type="email" value={form.email} onChange={(event) => update("email", event.target.value)} /></label>
          <label><span>Role</span><select value={form.role} onChange={(event) => update("role", event.target.value)}><option>Administrator</option><option>Sales Rep</option></select></label>
          <label><span>Status</span><select value={form.status} onChange={(event) => update("status", event.target.value)}><option>Active</option><option>Inactive</option></select></label>
          <label><span>{isEdit ? "New Password" : "Password"}</span><input type="password" value={form.password} onChange={(event) => update("password", event.target.value)} /></label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <footer>
          <button type="button" className="tool-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={isSaving}>{isSaving ? "Saving..." : "Save User"}</button>
        </footer>
      </form>
    </div>
  );
}

function ConfirmLogoutModal({ user, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="confirm-modal">
        <header>
          <div>
            <p className="eyebrow">Account</p>
            <h2>Logout</h2>
          </div>
        </header>
        <p>Do you want to logout from <strong>{user.name}</strong>?</p>
        <footer>
          <button type="button" className="tool-button" onClick={onCancel}>Cancel</button>
          <button type="button" className="danger-button" onClick={onConfirm}>Logout</button>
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
    apiFetch(`${API_BASE}/Leads/${lead.id}/actions/convert`, {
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

function EmailComposerModal({ moduleName, records, isMassEmail = false, onClose, onPrepared }) {
  const validRecords = records || [];
  const recipientRows = validRecords.map((record) => ({
    id: record.id,
    name: recordTitle(record),
    email: record.Email || "",
  }));
  const recipients = recipientRows.filter((row) => row.email);
  const missingRecipients = recipientRows.filter((row) => !row.email);
  const defaultTo = recipients.map((row) => row.email).join(", ");
  const subjectPrefix = isMassEmail ? `${singular(moduleName)} update` : `${singular(moduleName)} follow-up`;
  const [form, setForm] = useState({
    to: defaultTo,
    subject: `${subjectPrefix}: ${isMassEmail ? `${recipients.length} recipients` : recordTitle(validRecords[0] || {})}`,
    body: "",
    action: "send",
    scheduledAt: toDateTimeLocalValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const recipientCount = splitRecipients(form.to).length;
  const endpointByAction = {
    draft: "drafts",
    send: "send",
    schedule: "schedule",
  };

  const submitEmail = (record, recipientsForRecord) => {
    return apiFetch(`${API_BASE}/emails/${endpointByAction[form.action] || "send"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        moduleName,
        recordId: record.id,
        recipients: recipientsForRecord,
        subject: form.subject,
        body: form.body,
        scheduledAt: form.action === "schedule" ? form.scheduledAt : null,
        mailType: isMassEmail ? "MASS" : "INDIVIDUAL",
      }),
    })
      .then((response) => response.json().catch(() => ({})).then((payload) => {
        if (!response.ok) {
          throw new Error(payload.message || "Email could not be saved.");
        }
        const result = payload.data?.[0];
        if (result?.status === "error" || result?.code === "ERROR") {
          throw new Error(result.message || "Email delivery failed.");
        }
        return payload;
      }));
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    const parsedRecipients = splitRecipients(form.to);
    if (parsedRecipients.length === 0) {
      setError("Recipient email is required.");
      return;
    }
    if (!form.subject.trim()) {
      setError("Subject is required.");
      return;
    }
    if (form.action === "schedule" && !form.scheduledAt) {
      setError("Schedule time is required.");
      return;
    }
    if (isMassEmail) {
      const deliverableRows = recipientRows.filter((row) => row.id && row.email && parsedRecipients.includes(row.email));
      if (deliverableRows.length === 0) {
        setError("Select records with email addresses before sending mass email.");
        return;
      }
      setIsSubmitting(true);
      Promise.all(deliverableRows.map((row) => submitEmail({ id: row.id }, [row.email])))
        .then(() => onPrepared({ action: form.action, recipientCount: deliverableRows.length }))
        .catch((saveError) => setError(saveError.message || "Email could not be saved."))
        .finally(() => setIsSubmitting(false));
      return;
    }
    const record = validRecords[0];
    if (!record?.id) {
      setError("Related record is required.");
      return;
    }
    setIsSubmitting(true);
    submitEmail(record, parsedRecipients)
      .then((payload) => onPrepared({ action: form.action, recipientCount: parsedRecipients.length, id: payload.data?.[0]?.details?.id }))
      .catch((saveError) => setError(saveError.message || "Email could not be saved."))
      .finally(() => setIsSubmitting(false));
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="record-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>{isMassEmail ? "Mass Email" : "Compose Email"}</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>
        <div className="form-grid email-form-grid">
          <label className="wide-field">
            <span>To</span>
            <textarea value={form.to} onChange={(event) => update("to", event.target.value)} />
          </label>
          <label>
            <span>Subject</span>
            <input value={form.subject} onChange={(event) => update("subject", event.target.value)} />
          </label>
          <label>
            <span>Action</span>
            <select value={form.action} onChange={(event) => update("action", event.target.value)}>
              <option value="send">Send Now</option>
              <option value="draft">Save Draft</option>
              <option value="schedule">Schedule</option>
            </select>
          </label>
          {form.action === "schedule" && (
            <label>
              <span>Schedule Time</span>
              <input type="datetime-local" value={form.scheduledAt} onChange={(event) => update("scheduledAt", event.target.value)} />
            </label>
          )}
          <label className="wide-field">
            <span>Message</span>
            <textarea value={form.body} onChange={(event) => update("body", event.target.value)} />
          </label>
          <section className="wide-field email-recipient-review">
            <div>
              <strong>{recipientCount} recipient{recipientCount === 1 ? "" : "s"} selected</strong>
              {missingRecipients.length > 0 && <span>{missingRecipients.length} selected record{missingRecipients.length === 1 ? "" : "s"} skipped because email is missing.</span>}
            </div>
            {isMassEmail && (
              <div className="email-chip-list">
                {recipients.slice(0, 8).map((recipient) => (
                  <span key={`${recipient.id}-${recipient.email}`}>{recipient.name} · {recipient.email}</span>
                ))}
              </div>
            )}
          </section>
        </div>
        {error && <p className="form-error">{error}</p>}
        <footer>
          <button type="button" className="tool-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : form.action === "draft" ? "Save Draft" : form.action === "schedule" ? "Schedule Email" : isMassEmail ? "Send Mass Email" : "Send Email"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function DetailPanel({
  moduleName,
  record,
  currentUser,
  onClose,
  onEmail,
  onEdit,
  onDelete,
  onConvert,
  onClone,
  onQuickActivity,
  onRelatedCreate,
  onRelatedEdit,
  moduleRecords,
}) {
  const title = recordTitle(record);
  const [activeTab, setActiveTab] = useState("Overview");
  const [relatedItems, setRelatedItems] = useState([]);
  const [noteBody, setNoteBody] = useState("");
  const [attachments, setAttachments] = useState(() => seedAttachments(moduleName, record));
  const [attachmentDraft, setAttachmentDraft] = useState({ name: "", type: "PDF" });
  const [contactRoles, setContactRoles] = useState(() => seedContactRoles(record));
  const [contactRoleDraft, setContactRoleDraft] = useState({ contact: record.Contact_Name || "", role: "Decision Maker" });
  const [competitors, setCompetitors] = useState(() => seedCompetitors(record));
  const [competitorDraft, setCompetitorDraft] = useState({ name: "", strength: "Pricing" });
  const [socialProfiles, setSocialProfiles] = useState(() => seedSocialProfiles(moduleName, record));
  const [socialDraft, setSocialDraft] = useState({ network: "Twitter", handle: "" });
  const [emailSubTab, setEmailSubTab] = useState("Mails");
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [utilityView, setUtilityView] = useState(null);
  const [macroRuns, setMacroRuns] = useState([]);
  const [macroActivities, setMacroActivities] = useState([]);
  const [assignedRelatedRows, setAssignedRelatedRows] = useState({});
  const [assigningTab, setAssigningTab] = useState("");
  const [assignDraft, setAssignDraft] = useState("");
  const [relatedError, setRelatedError] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);
  const relatedEndpointByTab = {
    "Open Activities": "OpenActivities",
    "Closed Activities": "ClosedActivities",
    "Member Accounts": "MemberAccounts",
    "Reporting Contacts": "ReportingContacts",
    "Stage History": "StageHistory",
    "Contact Roles": "ContactRoles",
  };
  const relatedEndpoint = relatedEndpointByTab[activeTab] || activeTab;
  const tabs = detailTabs(moduleName);
  const seededRelatedTabs = ["Closed Activities", "Campaigns", "Member Accounts", "Reporting Contacts"];
  const canLoadRelated = [
    "Timeline",
    "Notes",
    "Attachments",
    "Emails",
    "Open Activities",
    "Closed Activities",
    "Contacts",
    "Deals",
    "Campaigns",
    "Member Accounts",
    "Reporting Contacts",
    "Stage History",
    "Contact Roles",
    "Competitors",
  ].includes(activeTab);
  const seededRelatedItems = seededRelatedTabs.includes(activeTab) ? seedRelatedList(activeTab, record, moduleName) : [];
  const visibleAttachments = activeTab === "Attachments" && canLoadRelated
    ? relatedItems.map((item) => ({
      id: item.id,
      name: item.Attachment_Name,
      type: item.File_Type,
      size: item.File_Size,
      owner: renderValue(item.Owner),
      createdAt: formatDateTime(item.Created_Time),
    }))
    : attachments;
  const visibleRelatedItems = activeTab === "Open Activities" ? [...macroActivities, ...relatedItems] : relatedItems;
  const visibleStageHistory = activeTab === "Stage History" && relatedItems.length > 0
    ? relatedItems.map((row) => ({
      stage: row.Stage,
      amount: row.Amount,
      probability: row.Probability,
      expectedRevenue: row.Expected_Revenue,
      modifiedTime: formatDateTime(row.Modified_Time),
    }))
    : seedStageHistory(record);
  const visibleContactRoles = activeTab === "Contact Roles" && relatedItems.length > 0
    ? relatedItems.map((item) => ({
      id: item.id,
      contact: item.Contact_Name,
      account: item.Account_Name || "Linked account",
      role: item.Role || "Decision Maker",
      email: item.Email || "",
    }))
    : contactRoles;
  const visibleCompetitors = activeTab === "Competitors" && relatedItems.length > 0
    ? relatedItems.map((item) => ({
      id: item.id,
      name: item.Name,
      strength: item.Strength,
      status: item.Status,
    }))
    : competitors;
  const relatedActionTarget = relatedTargetModule(activeTab);
  const relatedActionRows = [
    ...(canLoadRelated ? relatedItems : seededRelatedItems),
    ...(assignedRelatedRows[activeTab] || []),
  ];

  const loadRelated = () => {
    if (!canLoadRelated) {
      setRelatedItems([]);
      setRelatedError("");
      return Promise.resolve();
    }
    return apiFetch(`${API_BASE}/${moduleName}/${record.id}/${relatedEndpoint}`)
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
    setAttachments(seedAttachments(moduleName, record));
    setAttachmentDraft({ name: "", type: "PDF" });
    setContactRoles(seedContactRoles(record));
    setContactRoleDraft({ contact: record.Contact_Name || "", role: "Decision Maker" });
    setCompetitors(seedCompetitors(record));
    setCompetitorDraft({ name: "", strength: "Pricing" });
    setSocialProfiles(seedSocialProfiles(moduleName, record));
    setSocialDraft({ network: "Twitter", handle: "" });
    setEmailSubTab("Mails");
    setIsMoreOpen(false);
    setUtilityView(null);
    setMacroRuns([]);
    setMacroActivities([]);
    setAssignedRelatedRows({});
    setAssigningTab("");
    setAssignDraft("");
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
    apiFetch(`${API_BASE}/${moduleName}/${record.id}/Notes`, {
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

  const submitAttachment = (event) => {
    event.preventDefault();
    const name = attachmentDraft.name.trim();
    if (!name) {
      setRelatedError("Attachment name is required.");
      return;
    }
    apiFetch(`${API_BASE}/${moduleName}/${record.id}/Attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, fileType: attachmentDraft.type, fileSize: "New" }),
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Attachment could not be saved.")))
      .then(() => {
        setAttachmentDraft({ name: "", type: "PDF" });
        setRelatedError("");
        return loadRelated();
      })
      .catch((error) => setRelatedError(error.message || "Attachment could not be saved."));
  };

  const submitContactRole = (event) => {
    event.preventDefault();
    const contact = contactRoleDraft.contact.trim();
    if (!contact) {
      setRelatedError("Contact name is required.");
      return;
    }
    setContactRoles((current) => [{
      id: Date.now(),
      contact,
      account: record.Account_Name || "Linked account",
      role: contactRoleDraft.role,
      email: record.Email || "",
    }, ...current]);
    setContactRoleDraft({ contact: "", role: "Evaluator" });
    setRelatedError("");
  };

  const submitCompetitor = (event) => {
    event.preventDefault();
    const name = competitorDraft.name.trim();
    if (!name) {
      setRelatedError("Competitor name is required.");
      return;
    }
    setCompetitors((current) => [{
      id: Date.now(),
      name,
      strength: competitorDraft.strength,
      status: "Tracked",
    }, ...current]);
    setCompetitorDraft({ name: "", strength: "Pricing" });
    setRelatedError("");
  };

  const submitSocialProfile = (event) => {
    event.preventDefault();
    const handle = socialDraft.handle.trim();
    if (!handle) {
      setRelatedError("Social handle or URL is required.");
      return;
    }
    setSocialProfiles((current) => [{
      id: Date.now(),
      network: socialDraft.network,
      handle,
      status: "Associated",
    }, ...current]);
    setSocialDraft({ network: "Twitter", handle: "" });
    setRelatedError("");
  };
  const duplicateCandidates = findRecordDuplicateCandidates(record, moduleRecords || [], moduleName);
  const followers = seedFollowers(record, currentUser);
  const openUtility = (view) => {
    setUtilityView(view);
    setIsMoreOpen(false);
  };
  const runMacro = (macro) => {
    const run = {
      id: Date.now(),
      name: macro.name,
      result: macro.result,
      time: "Just now",
    };
    setMacroRuns((current) => [run, ...current].slice(0, 6));
    if (macro.activity) {
      setMacroActivities((current) => [{
        id: `macro-${run.id}`,
        Title: macro.activity,
        Activity_Type: "Macro",
        Status: "Queued",
        Created_Time: new Date().toISOString(),
      }, ...current]);
    }
  };
  const startRelatedCreate = () => {
    if (!relatedActionTarget) return;
    onRelatedCreate(relatedActionTarget, moduleName, record);
  };
  const submitRelatedAssignment = (event) => {
    event.preventDefault();
    const value = assignDraft.trim();
    if (!value) {
      setRelatedError(`${singular(relatedActionTarget || activeTab)} name is required.`);
      return;
    }
    const assignedRow = buildAssignedRelatedRow(activeTab, value, currentUser);
    setAssignedRelatedRows((current) => ({
      ...current,
      [activeTab]: [assignedRow, ...(current[activeTab] || [])],
    }));
    setAssignDraft("");
    setAssigningTab("");
    setRelatedError("");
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
        <button className="primary-button" onClick={onEmail}>Send Email</button>
        {moduleName === "Leads" && <button className="tool-button" disabled={record.Converted} onClick={onConvert}>Convert</button>}
        <button className="tool-button" onClick={onEdit}>Edit</button>
        <button className="tool-button" onClick={() => openUtility("macro")}>Run Macro</button>
        {isAdmin(currentUser) && <button className="danger-button" onClick={onDelete}>Delete</button>}
        <div className="detail-more">
          <button className="icon-button" title="More Options" onClick={() => setIsMoreOpen((current) => !current)}><MoreHorizontal size={18} /></button>
          {isMoreOpen && (
            <div className="detail-more-menu">
              <button type="button" onClick={() => {
                setIsMoreOpen(false);
                onClone();
              }}>Clone</button>
              <button type="button" onClick={() => openUtility("print")}>Print Preview</button>
              <button type="button" onClick={() => openUtility("duplicates")}>Find and Merge Duplicates</button>
              <button type="button" onClick={() => openUtility("followers")}>View Followers</button>
            </div>
          )}
        </div>
      </div>
      <nav className="related-tabs">
        {tabs.map((tab) => (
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
      ) : ["Contacts", "Deals", "Campaigns", "Member Accounts", "Reporting Contacts"].includes(activeTab) ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>{activeTab}</h2>
            <div className="related-list-actions">
              <button type="button" className="tool-button" onClick={() => setAssigningTab((current) => current === activeTab ? "" : activeTab)}>
                Assign
              </button>
              <button type="button" className="primary-button" onClick={startRelatedCreate}>
                {relatedCreateLabel(activeTab)}
              </button>
            </div>
          </div>
          {assigningTab === activeTab && (
            <form className="related-inline-form" onSubmit={submitRelatedAssignment}>
              <input
                value={assignDraft}
                onChange={(event) => setAssignDraft(event.target.value)}
                placeholder={`Assign existing ${singular(relatedActionTarget || activeTab)}`}
              />
              <select value="Primary" onChange={() => {}}>
                <option>Primary</option>
              </select>
              <button className="primary-button" type="submit">Assign</button>
            </form>
          )}
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={relatedActionRows} emptyText={`No related ${activeTab.toLowerCase()} found.`}>
            <div className="related-record-list">
              {relatedActionRows.map((item) => {
                const canEditRelated = relatedActionTarget && Number.isFinite(Number(item.id));
                return (
                <article key={`${activeTab}-${item.id}`} className="related-record-row related-record-row-with-action">
                  <button type="button" onClick={() => canEditRelated && onRelatedEdit(relatedActionTarget, item)}>
                    <strong>{recordTitle(item)}</strong>
                    <span>{item.Email || item.Stage || item.Status || item.Relationship || item.Phone || renderValue(item.Owner) || "CRM record"}</span>
                  </button>
                  <button type="button" className="text-button" disabled={!canEditRelated} onClick={() => onRelatedEdit(relatedActionTarget, item)}>Edit</button>
                </article>
                );
              })}
            </div>
          </RelatedListEmptyAware>
        </section>
      ) : activeTab === "Attachments" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Attachments</h2>
          </div>
          <form className="attachment-form" onSubmit={submitAttachment}>
            <input
              value={attachmentDraft.name}
              onChange={(event) => setAttachmentDraft((current) => ({ ...current, name: event.target.value }))}
              placeholder="Add attachment name"
            />
            <select
              value={attachmentDraft.type}
              onChange={(event) => setAttachmentDraft((current) => ({ ...current, type: event.target.value }))}
            >
              {["PDF", "DOCX", "XLSX", "PNG", "TXT"].map((type) => <option key={type}>{type}</option>)}
            </select>
            <button className="primary-button" type="submit">Attach</button>
          </form>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={visibleAttachments} emptyText="No attachments yet.">
            <div className="attachment-list">
              {visibleAttachments.map((item) => (
                <article className="attachment-row" key={item.id}>
                  <FileText size={18} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.type} · {item.size} · {item.owner}</span>
                  </div>
                  <span>{item.createdAt}</span>
                </article>
              ))}
            </div>
          </RelatedListEmptyAware>
        </section>
      ) : activeTab === "Emails" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Emails</h2>
            <button className="primary-button" onClick={onEmail}>Compose Email</button>
          </div>
          <div className="email-subtabs">
            {["Mails", "Drafts", "Scheduled"].map((tab) => (
              <button className={emailSubTab === tab ? "active" : ""} type="button" key={tab} onClick={() => setEmailSubTab(tab)}>{tab}</button>
            ))}
          </div>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <EmailRelatedList tab={emailSubTab} record={record} moduleName={moduleName} persistedRows={relatedItems} />
        </section>
      ) : activeTab === "Stage History" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Stage History</h2>
          </div>
          <div className="stage-history-table">
            <table>
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Amount</th>
                  <th>Probability</th>
                  <th>Expected Revenue</th>
                  <th>Modified Time</th>
                </tr>
              </thead>
              <tbody>
                {visibleStageHistory.map((row) => (
                  <tr key={`${row.stage}-${row.modifiedTime}`}>
                    <td>{row.stage}</td>
                    <td>Rs. {formatNumber(row.amount)}</td>
                    <td>{row.probability}%</td>
                    <td>Rs. {formatNumber(row.expectedRevenue)}</td>
                    <td>{row.modifiedTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : activeTab === "Contact Roles" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Contact Roles</h2>
          </div>
          <form className="related-inline-form" onSubmit={submitContactRole}>
            <input
              value={contactRoleDraft.contact}
              onChange={(event) => setContactRoleDraft((current) => ({ ...current, contact: event.target.value }))}
              placeholder="Contact name"
            />
            <select
              value={contactRoleDraft.role}
              onChange={(event) => setContactRoleDraft((current) => ({ ...current, role: event.target.value }))}
            >
              {["Decision Maker", "Evaluator", "Influencer", "Procurement", "Executive Sponsor"].map((role) => <option key={role}>{role}</option>)}
            </select>
            <button className="primary-button" type="submit">Add Contact Role</button>
          </form>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={visibleContactRoles} emptyText="No contact roles found.">
            <div className="related-record-list">
              {visibleContactRoles.map((item) => (
                <article className="related-data-row" key={item.id}>
                  <div>
                    <strong>{item.contact}</strong>
                    <span>{item.account}</span>
                  </div>
                  <span>{item.role}</span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setContactRoles((current) => current.filter((role) => role.id !== item.id))}
                  >
                    Unassign
                  </button>
                </article>
              ))}
            </div>
          </RelatedListEmptyAware>
        </section>
      ) : activeTab === "Competitors" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Competitors</h2>
          </div>
          <form className="related-inline-form" onSubmit={submitCompetitor}>
            <input
              value={competitorDraft.name}
              onChange={(event) => setCompetitorDraft((current) => ({ ...current, name: event.target.value }))}
              placeholder="Competitor name"
            />
            <select
              value={competitorDraft.strength}
              onChange={(event) => setCompetitorDraft((current) => ({ ...current, strength: event.target.value }))}
            >
              {["Pricing", "Product fit", "Existing vendor", "Implementation speed", "Executive relationship"].map((strength) => <option key={strength}>{strength}</option>)}
            </select>
            <button className="primary-button" type="submit">New Competitor</button>
          </form>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={visibleCompetitors} emptyText="No competitors found.">
            <div className="related-record-list">
              {visibleCompetitors.map((item) => (
                <article className="related-data-row" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.status}</span>
                  </div>
                  <span>{item.strength}</span>
                </article>
              ))}
            </div>
          </RelatedListEmptyAware>
        </section>
      ) : activeTab === "Social" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Social</h2>
          </div>
          <form className="related-inline-form" onSubmit={submitSocialProfile}>
            <select
              value={socialDraft.network}
              onChange={(event) => setSocialDraft((current) => ({ ...current, network: event.target.value }))}
            >
              {["Twitter", "Facebook", "LinkedIn"].map((network) => <option key={network}>{network}</option>)}
            </select>
            <input
              value={socialDraft.handle}
              onChange={(event) => setSocialDraft((current) => ({ ...current, handle: event.target.value }))}
              placeholder="Handle or profile URL"
            />
            <button className="primary-button" type="submit">Associate</button>
          </form>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={socialProfiles} emptyText="No social profiles associated.">
            <div className="related-record-list">
              {socialProfiles.map((item) => (
                <article className="related-data-row" key={item.id}>
                  <div>
                    <strong>{item.network}</strong>
                    <span>{item.handle}</span>
                  </div>
                  <span>{item.status}</span>
                </article>
              ))}
            </div>
          </RelatedListEmptyAware>
        </section>
      ) : activeTab === "Closed Activities" ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>Closed Activities</h2>
          </div>
          <RelatedListEmptyAware items={relatedItems.length > 0 ? relatedItems : seededRelatedItems} emptyText="No closed activities found.">
            {(relatedItems.length > 0 ? relatedItems : seededRelatedItems).map((item) => (
              <article className="timeline-item" key={`${item.Activity_Type}-${item.id}`}>
                <div>
                  <strong>{item.Title}</strong>
                  <span>{item.Activity_Type} - {item.Status}</span>
                </div>
                <span>{item.Completed_Time || formatDateTime(item.Due_Time || item.Created_Time)}</span>
              </article>
            ))}
          </RelatedListEmptyAware>
        </section>
      ) : canLoadRelated ? (
        <section className="panel related-panel">
          <div className="panel-title">
            <h2>{activeTab}</h2>
            {activeTab === "Open Activities" && (
              <div className="quick-activity-actions">
                <button type="button" className="tool-button" onClick={() => onQuickActivity("Tasks")}>Add Task</button>
                <button type="button" className="tool-button" onClick={() => onQuickActivity("Calls")}>Add Call</button>
                <button type="button" className="tool-button" onClick={() => onQuickActivity("Meetings")}>Add Meeting</button>
              </div>
            )}
          </div>
          {relatedError && <p className="form-error">{relatedError}</p>}
          <RelatedListEmptyAware items={visibleRelatedItems} emptyText={`No ${activeTab.toLowerCase()} found.`}>
            {visibleRelatedItems.map((item) => (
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
      {utilityView && (
        <DetailUtilityModal
          view={utilityView}
          moduleName={moduleName}
          record={record}
          duplicates={duplicateCandidates}
          followers={followers}
          macroRuns={macroRuns}
          onRunMacro={runMacro}
          onClose={() => setUtilityView(null)}
        />
      )}
    </aside>
  );
}

function DetailUtilityModal({ view, moduleName, record, duplicates, followers, macroRuns = [], onRunMacro, onClose }) {
  const title = recordTitle(record);
  const isPrint = view === "print";
  const isDuplicates = view === "duplicates";
  const isMacro = view === "macro";
  const heading = isPrint ? "Print Preview" : isDuplicates ? "Find and Merge Duplicates" : isMacro ? "Run Macro" : "View Followers";
  const macros = seedMacros(moduleName, record);
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="record-modal detail-utility-modal">
        <header>
          <div>
            <p className="eyebrow">{moduleName}</p>
            <h2>{heading}</h2>
          </div>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </header>
        {isPrint ? (
          <div className="detail-print-preview">
            <section>
              <p className="eyebrow">{singular(moduleName)}</p>
              <h1>{title}</h1>
              <span>Owner: {renderValue(record.Owner) || "Unassigned"}</span>
            </section>
            <div className="field-grid">
              {Object.entries(record)
                .filter(([key]) => !["id", "Owner"].includes(key))
                .slice(0, 14)
                .map(([key, value]) => (
                  <div key={key}>
                    <span>{labelize(key)}</span>
                    <strong>{renderValue(value) || "-"}</strong>
                  </div>
                ))}
            </div>
          </div>
        ) : isDuplicates ? (
          <div className="detail-utility-body">
            <p className="muted">Possible matches are based on shared email, phone, website, or name values in the current module list.</p>
            <RelatedListEmptyAware items={duplicates} emptyText="No duplicate candidates found.">
              <div className="related-record-list">
                {duplicates.map((candidate) => (
                  <article className="related-data-row" key={candidate.id}>
                    <div>
                      <strong>{recordTitle(candidate)}</strong>
                      <span>{candidate.Email || candidate.Phone || candidate.Website || candidate.Company || "Matching record"}</span>
                    </div>
                    <span>Candidate</span>
                  </article>
                ))}
              </div>
            </RelatedListEmptyAware>
          </div>
        ) : isMacro ? (
          <div className="detail-utility-body">
            <p className="muted">Choose a saved macro to apply common follow-up actions to {title}.</p>
            <div className="macro-list">
              {macros.map((macro) => (
                <article className="macro-row" key={macro.id}>
                  <div>
                    <strong>{macro.name}</strong>
                    <span>{macro.description}</span>
                  </div>
                  <button type="button" className="primary-button" onClick={() => onRunMacro(macro)}>Run</button>
                </article>
              ))}
            </div>
            <section className="macro-run-log">
              <strong>Run Log</strong>
              <RelatedListEmptyAware items={macroRuns} emptyText="No macros run yet.">
                <div className="related-record-list">
                  {macroRuns.map((run) => (
                    <article className="related-data-row" key={run.id}>
                      <div>
                        <strong>{run.name}</strong>
                        <span>{run.result}</span>
                      </div>
                      <span>{run.time}</span>
                    </article>
                  ))}
                </div>
              </RelatedListEmptyAware>
            </section>
          </div>
        ) : (
          <div className="detail-utility-body">
            <RelatedListEmptyAware items={followers} emptyText="No followers found.">
              <div className="related-record-list">
                {followers.map((follower) => (
                  <article className="related-data-row" key={follower.id}>
                    <div>
                      <strong>{follower.name}</strong>
                      <span>{follower.role}</span>
                    </div>
                    <span>{follower.status}</span>
                  </article>
                ))}
              </div>
            </RelatedListEmptyAware>
          </div>
        )}
        <footer>
          {isPrint && <button type="button" className="primary-button" onClick={() => window.print()}>Print</button>}
          <button type="button" className="tool-button" onClick={onClose}>Done</button>
        </footer>
      </section>
    </div>
  );
}

function DetailStatusPanel({ moduleName, status, onClose }) {
  const isLoading = status.state === "loading";
  return (
    <aside className="detail-panel status-panel">
      <header>
        <button className="text-button" onClick={onClose}>Back</button>
        <div>
          <h2>{isLoading ? `Loading ${singular(moduleName)}` : singular(moduleName)}</h2>
          <span>{singular(moduleName)} Details</span>
        </div>
      </header>
      <section className="panel detail-status-card">
        <div className="empty-state related-empty">
          <strong>{status.message}</strong>
          {!isLoading && <span>The record may have been deleted or the URL may be stale.</span>}
        </div>
      </section>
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

function EmailRelatedList({ tab, record, moduleName, persistedRows = [] }) {
  const statusByTab = {
    Mails: "SENT",
    Drafts: "DRAFT",
    Scheduled: "SCHEDULED",
  };
  const persisted = persistedRows
    .filter((row) => row.Status === statusByTab[tab])
    .map((row) => ({
      id: row.id,
      subject: row.Subject,
      to: row.To,
      status: row.Status,
      time: formatDateTime(row.Sent_Time || row.Scheduled_Time || row.Created_Time),
    }));
  const rows = persisted.length > 0 ? persisted : seedEmails(tab, record, moduleName);
  return (
    <RelatedListEmptyAware items={rows} emptyText={`No ${tab.toLowerCase()} found.`}>
      <div className="email-list">
        {rows.map((email) => (
          <article className="email-row" key={email.id}>
            <div>
              <strong>{email.subject}</strong>
              <span>{email.to} · {email.status}</span>
            </div>
            <span>{email.time}</span>
          </article>
        ))}
      </div>
    </RelatedListEmptyAware>
  );
}

function recordTitle(record) {
  return record.Lead_Name || record.Contact_Name || record.Account_Name || record.Deal_Name || record.Campaign_Name || record.Subject || record.Title || "Record";
}

function buildClonePrefill(moduleName, record) {
  const config = formConfigs[moduleName];
  if (!config) return {};
  const prefill = config.fields.reduce((result, field) => {
    result[field.name] = formatFormValue(record[field.sourceKey || field.name], field) || field.defaultValue || "";
    return result;
  }, {});
  const primaryField = config.fields.find((field) => field.required) || config.fields[0];
  if (primaryField && prefill[primaryField.name]) {
    prefill[primaryField.name] = `${prefill[primaryField.name]} Copy`;
  }
  return prefill;
}

function findRecordDuplicateCandidates(record, records, moduleName) {
  const candidateFieldsByModule = {
    Leads: ["Email", "Phone", "Company", "Lead_Name"],
    Contacts: ["Email", "Phone", "Mobile", "Contact_Name"],
    Accounts: ["Website", "Phone", "Account_Name"],
    Deals: ["Deal_Name", "Account_Name", "Contact_Name"],
    Campaigns: ["Campaign_Name"],
  };
  const fields = candidateFieldsByModule[moduleName] || ["Email", "Phone", "Subject", "Title"];
  const recordValues = new Set(fields.map((field) => normalizeDuplicateValue(record[field])).filter(Boolean));
  if (recordValues.size === 0) return [];
  return records
    .filter((candidate) => candidate.id !== record.id)
    .filter((candidate) => fields.some((field) => recordValues.has(normalizeDuplicateValue(candidate[field]))))
    .slice(0, 6);
}

function seedFollowers(record, currentUser) {
  return [
    { id: "owner", name: renderValue(record.Owner) || currentUser?.name || "Record Owner", role: "Owner", status: "Following" },
    { id: "current-user", name: currentUser?.name || "Current User", role: "Collaborator", status: "Watching updates" },
  ].filter((follower, index, followers) => followers.findIndex((item) => item.name === follower.name) === index);
}

function seedMacros(moduleName, record) {
  const title = recordTitle(record);
  const owner = renderValue(record.Owner) || "record owner";
  const common = [
    {
      id: "follow-up-task",
      name: "Create Follow-up Task",
      description: `Queue a follow-up task for ${owner}.`,
      result: `Follow-up task queued for ${title}.`,
      activity: `Macro follow-up task for ${title}`,
    },
    {
      id: "email-draft",
      name: "Prepare Email Draft",
      description: "Prepare a personalized email draft for the record.",
      result: `Email draft prepared for ${record.Email || title}.`,
      activity: `Macro email draft for ${title}`,
    },
  ];
  if (moduleName === "Leads") {
    return [
      ...common,
      {
        id: "lead-nurture",
        name: "Lead Nurture Sequence",
        description: "Add the lead to a three-touch nurture sequence.",
        result: `${title} added to lead nurture sequence.`,
        activity: `Nurture sequence started for ${title}`,
      },
    ];
  }
  if (moduleName === "Deals") {
    return [
      ...common,
      {
        id: "deal-review",
        name: "Deal Review Prep",
        description: "Queue a review task and snapshot current deal stage.",
        result: `${title} queued for deal review at ${record.Stage || "current"} stage.`,
        activity: `Deal review prep for ${title}`,
      },
    ];
  }
  return common;
}

function buildQuickActivityPrefill(activityModule, parentModule, parentRecord) {
  const title = recordTitle(parentRecord);
  const start = new Date(Date.now() + 60 * 60 * 1000);
  const common = {
    relatedModule: parentModule,
    relatedRecordId: parentRecord.id,
  };
  if (activityModule === "Tasks") {
    return {
      ...common,
      subject: `Follow up with ${title}`,
      status: "Not Started",
      priority: "Normal",
      dueDate: toDateInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
    };
  }
  if (activityModule === "Calls") {
    return {
      ...common,
      subject: `Call ${title}`,
      callType: "Outbound",
      callStartTime: toDateTimeLocalValue(start),
      callDuration: "15 min",
    };
  }
  if (activityModule === "Meetings") {
    return {
      ...common,
      title: `Meeting with ${title}`,
      startTime: toDateTimeLocalValue(start),
      endTime: toDateTimeLocalValue(new Date(start.getTime() + 30 * 60 * 1000)),
      location: "Online",
    };
  }
  return common;
}

function relatedTargetModule(tab) {
  if (tab === "Deals") return "Deals";
  if (tab === "Contacts" || tab === "Reporting Contacts") return "Contacts";
  if (tab === "Member Accounts") return "Accounts";
  if (tab === "Campaigns") return "Campaigns";
  return "";
}

function relatedCreateLabel(tab) {
  if (tab === "Deals") return "New Deal";
  if (tab === "Contacts" || tab === "Reporting Contacts") return "New";
  if (tab === "Member Accounts") return "New Account";
  if (tab === "Campaigns") return "Add Campaigns";
  return "New";
}

function buildRelatedCreatePrefill(targetModule, parentModule, parentRecord) {
  const title = recordTitle(parentRecord);
  if (targetModule === "Deals") {
    return {
      dealName: `${title} - New Deal`,
      accountId: parentModule === "Accounts" ? parentRecord.id : parentRecord.Account_Id || "",
      contactId: parentModule === "Contacts" ? parentRecord.id : parentRecord.Contact_Id || "",
      stage: "Qualification",
      probability: "10",
      closingDate: toDateInputValue(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
      type: "New Business",
      nextStep: `Follow up with ${title}`,
    };
  }
  if (targetModule === "Contacts") {
    return {
      lastName: "",
      accountId: parentModule === "Accounts" ? parentRecord.id : parentRecord.Account_Id || "",
      reportsToContactId: parentModule === "Contacts" ? parentRecord.id : "",
      phone: parentRecord.Phone || "",
      leadSource: parentRecord.Lead_Source || "",
      mailingStreet: parentRecord.Billing_Street || "",
      mailingCity: parentRecord.Billing_City || "",
      mailingState: parentRecord.Billing_State || "",
      mailingCountry: parentRecord.Billing_Country || "",
      mailingZip: parentRecord.Billing_Zip || "",
    };
  }
  if (targetModule === "Accounts") {
    return {
      accountName: `${title} Branch`,
      parentAccountId: parentModule === "Accounts" ? parentRecord.id : "",
      phone: parentRecord.Phone || "",
      website: parentRecord.Website || "",
      industry: parentRecord.Industry || "",
      accountType: "Customer",
      billingCity: parentRecord.Billing_City || "",
      billingState: parentRecord.Billing_State || "",
      billingCountry: parentRecord.Billing_Country || "",
    };
  }
  if (targetModule === "Campaigns") {
    return {
      campaignName: `${title} campaign`,
      type: "Email",
      status: "Planning",
      startDate: toDateInputValue(new Date()),
      endDate: toDateInputValue(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
    };
  }
  return {};
}

function buildAssignedRelatedRow(tab, value, currentUser) {
  const owner = { name: currentUser?.name || "Current User" };
  const base = {
    id: `assigned-${tab}-${Date.now()}`,
    Owner: owner,
    Relationship: "Assigned",
  };
  if (tab === "Deals") return { ...base, Deal_Name: value, Stage: "Assigned" };
  if (tab === "Contacts" || tab === "Reporting Contacts") return { ...base, Contact_Name: value, Status: "Assigned" };
  if (tab === "Member Accounts") return { ...base, Account_Name: value, Relationship: "Child account" };
  if (tab === "Campaigns") return { ...base, Campaign_Name: value, Status: "Assigned" };
  return { ...base, Name: value };
}

function toDateInputValue(date) {
  return date.toISOString().slice(0, 10);
}

function toDateTimeLocalValue(date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

function splitRecipients(value) {
  return String(value || "")
    .split(/[,\n;]/)
    .map((email) => email.trim())
    .filter(Boolean);
}

function seedEmails(tab, record, moduleName) {
  const to = record.Email || "contact@example.com";
  const title = recordTitle(record);
  if (tab === "Drafts") {
    return [{ id: "draft-1", subject: `Draft: ${singular(moduleName)} follow-up`, to, status: "Draft", time: "Unsaved" }];
  }
  if (tab === "Scheduled") {
    return [{ id: "scheduled-1", subject: `Scheduled check-in for ${title}`, to, status: "Scheduled", time: "Tomorrow 9:00 AM" }];
  }
  return [
    { id: "mail-1", subject: `Intro sent to ${title}`, to, status: "Sent", time: "Today" },
    { id: "mail-2", subject: `Re: ${singular(moduleName)} follow-up`, to, status: "Received", time: "Yesterday" },
  ];
}

function seedAttachments(moduleName, record) {
  const title = recordTitle(record).replaceAll(" ", "-").toLowerCase();
  if (moduleName === "Deals") {
    return [{ id: "deal-proposal", name: `${title}-proposal.pdf`, type: "PDF", size: "248 KB", owner: renderValue(record.Owner) || "Sales Rep One", createdAt: "Today" }];
  }
  if (moduleName === "Accounts") {
    return [{ id: "account-profile", name: `${title}-profile.docx`, type: "DOCX", size: "96 KB", owner: renderValue(record.Owner) || "Sales Rep One", createdAt: "Yesterday" }];
  }
  return [];
}

function seedContactRoles(record) {
  if (!record.Contact_Name) return [];
  return [{
    id: "primary-contact",
    contact: record.Contact_Name,
    account: record.Account_Name || "Linked account",
    role: "Decision Maker",
    email: record.Email || "",
  }];
}

function seedStageHistory(record) {
  const amount = Number(record.Amount || 0);
  const probability = Number(record.Probability || 0);
  return [{
    stage: record.Stage || "Qualification",
    amount,
    probability,
    expectedRevenue: record.Expected_Revenue ?? Math.round(amount * (probability / 100)),
    modifiedTime: formatDateTime(record.Modified_Time || record.Created_Time) || "Current",
  }];
}

function seedCompetitors(record) {
  if (!["Proposal/Price Quote", "Negotiation", "Closed Lost"].includes(record.Stage)) return [];
  return [{
    id: "tracked-competitor",
    name: "Incumbent vendor",
    strength: "Existing relationship",
    status: "Tracked",
  }];
}

function seedSocialProfiles(moduleName, record) {
  if (!["Leads", "Contacts", "Accounts"].includes(moduleName)) return [];
  if (record.Twitter) {
    return [{ id: "twitter", network: "Twitter", handle: record.Twitter, status: "Associated" }];
  }
  if (record.Website && moduleName === "Accounts") {
    return [{ id: "website", network: "LinkedIn", handle: record.Website, status: "Suggested" }];
  }
  return [];
}

function detailTabs(moduleName) {
  const baseTabs = ["Overview", "Timeline", "Notes", "Attachments", "Open Activities", "Closed Activities", "Emails"];
  if (moduleName === "Accounts") return ["Overview", "Contacts", "Deals", "Member Accounts", "Campaigns", ...baseTabs.slice(1), "Social"];
  if (moduleName === "Contacts") return ["Overview", "Deals", "Reporting Contacts", "Campaigns", ...baseTabs.slice(1), "Social"];
  if (moduleName === "Deals") return ["Overview", "Campaigns", ...baseTabs.slice(1), "Stage History", "Competitors", "Contact Roles"];
  if (moduleName === "Leads") return ["Overview", "Campaigns", ...baseTabs.slice(1), "Social"];
  if (moduleName === "Campaigns") return ["Overview", "Campaigns", ...baseTabs.slice(1)];
  return baseTabs;
}

function seedRelatedList(tab, record, moduleName) {
  const title = recordTitle(record);
  if (tab === "Closed Activities") {
    return [
      {
        id: "closed-call",
        Title: `Completed discovery call for ${title}`,
        Activity_Type: "Call",
        Status: "Completed",
        Completed_Time: "Yesterday",
      },
      {
        id: "closed-task",
        Title: `Sent follow-up summary for ${title}`,
        Activity_Type: "Task",
        Status: "Completed",
        Completed_Time: "Today",
      },
    ];
  }
  if (tab === "Campaigns") {
    return [
      {
        id: "campaign-primary",
        Campaign_Name: record.Campaign_Source || `${singular(moduleName)} nurture campaign`,
        Type: "Email",
        Status: "Active",
        Owner: renderValue(record.Owner) || "Sales Rep One",
      },
      {
        id: "campaign-retarget",
        Campaign_Name: `${title} retargeting`,
        Type: "Webinar",
        Status: "Planning",
        Owner: renderValue(record.Owner) || "Sales Rep One",
      },
    ];
  }
  if (tab === "Member Accounts") {
    return [
      {
        id: "member-branch",
        Account_Name: `${title} Regional Office`,
        Relationship: "Child account",
        Phone: record.Phone || "",
        Owner: renderValue(record.Owner) || "Sales Rep One",
      },
    ];
  }
  if (tab === "Reporting Contacts") {
    return [
      {
        id: "reporting-contact",
        Contact_Name: `${record.First_Name || "Team"} ${record.Last_Name || "Member"}`,
        Relationship: "Reports to this contact",
        Email: record.Email || "",
        Owner: renderValue(record.Owner) || "Sales Rep One",
      },
    ];
  }
  return [];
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

function bulkStatusOptions(moduleName) {
  if (moduleName === "Leads") return ["New", "Contacted", "Qualified", "Lost", "Converted"];
  if (moduleName === "Deals") return dealStages.map((stage) => stage.name);
  if (moduleName === "Tasks") return ["Not Started", "Deferred", "In Progress", "Completed"];
  if (moduleName === "Campaigns") return ["Planning", "Active", "Inactive", "Completed"];
  return [];
}

function initials(name) {
  return String(name || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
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

function meetingDayKey(value) {
  if (!value) return "Unscheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unscheduled";
  return date.toISOString().slice(0, 10);
}

function formatMeetingDay(value) {
  if (value === "Unscheduled") return value;
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function formatMeetingTime(value) {
  if (!value) return "Any time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function formatCallDay(value) {
  if (!value) return "Unscheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatNumber(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN").format(number);
}

function quoteTotal(quote) {
  const subtotal = quote.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = quote.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice * (item.taxRate / 100), 0);
  const discount = subtotal * ((quote.discount || 0) / 100);
  return Math.round(subtotal + tax - discount);
}

function normalizeMilestone(milestone) {
  if (milestone && typeof milestone === "object") {
    return {
      name: milestone.name || "Milestone",
      status: milestone.status || "Not Started",
      dueDate: milestone.dueDate || "",
    };
  }
  return {
    name: String(milestone || "Milestone"),
    status: "Not Started",
    dueDate: "",
  };
}

createRoot(document.getElementById("root")).render(<App />);

