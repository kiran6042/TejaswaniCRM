# Kiran CRM Project Help Guide

This guide explains what Kiran CRM currently includes, how each module behaves, which fields and related lists are available, and how the frontend uses backend APIs. It is written for demos, interviews, and future development handoff.

## Application Summary

Kiran CRM is a compact Zoho CRM inspired application with a Spring Boot backend and React frontend. The design goal is to show the important CRM product patterns clearly:

- Module-based records such as Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, and Campaigns.
- Metadata APIs for modules, fields, layouts, related lists, and custom views.
- Zoho-style list APIs with paging, sorting, field projection, custom views, field filters, related-module filters, and criteria.
- Detail panels with lazy-loaded related lists.
- CRM workflow features such as lead conversion, bulk actions, mass email, SMTP settings, reports, API Explorer, approval workflows, blueprints, scoring, territories, audit logs, and client portal demos.

## Core Backend Modules

These modules are backed by Spring REST APIs and database entities. They use the common record API pattern:

```text
GET    /api/crm/v1/{moduleApiName}
GET    /api/crm/v1/{moduleApiName}/search
GET    /api/crm/v1/{moduleApiName}/{recordId}
POST   /api/crm/v1/{moduleApiName}
POST   /api/crm/v1/{moduleApiName}/upsert
PUT    /api/crm/v1/{moduleApiName}/{recordId}
DELETE /api/crm/v1/{moduleApiName}/{recordId}
GET    /api/crm/v1/{moduleApiName}/actions/count
PATCH  /api/crm/v1/{moduleApiName}/actions/bulk
```

### Leads

Purpose: Capture prospects before qualification and conversion.

Fields:

- `Lead_Name` text, required display field
- `First_Name` text
- `Last_Name` text, required
- `Company` text, required
- `Email` email
- `Phone` phone
- `Mobile` phone
- `Lead_Source` picklist
- `Lead_Status` picklist
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`
- `Emails`
- `Campaigns`

Important APIs:

- List/filter: `GET /Leads`
- Create/update/delete: `POST /Leads`, `PUT /Leads/{recordId}`, `DELETE /Leads/{recordId}`
- Search/upsert: `GET /Leads/search`, `POST /Leads/upsert`
- Convert: `POST /Leads/{recordId}/actions/convert`
- Related records: `GET /Leads/{recordId}/{relatedListApiName}`
- Notes and attachments: `POST /Leads/{recordId}/Notes`, `POST /Leads/{recordId}/Attachments`

### Contacts

Purpose: Store people related to accounts, deals, campaigns, and reporting hierarchy.

Fields:

- `Contact_Name` text, required display field
- `First_Name` text
- `Last_Name` text, required
- `Account_Name` lookup to Accounts
- `Email` email
- `Phone` phone
- `Mobile` phone
- `Title` text
- `Department` text
- `Owner` lookup to Users

Related lists:

- `Deals`
- `ReportingContacts`
- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`
- `Emails`
- `Campaigns`

Important APIs:

- List/filter/search: `GET /Contacts`, `GET /Contacts/search`
- Create/update/delete/upsert: `POST /Contacts`, `PUT /Contacts/{recordId}`, `DELETE /Contacts/{recordId}`, `POST /Contacts/upsert`
- Related deals/reporting contacts: `GET /Contacts/{recordId}/Deals`, `GET /Contacts/{recordId}/ReportingContacts`

### Accounts

Purpose: Store companies and organizations. Accounts connect contacts, deals, member accounts, and customer activity.

Fields:

- `Account_Name` text, required
- `Parent_Account` lookup to Accounts
- `Phone` phone
- `Website` website
- `Industry` picklist
- `Annual_Revenue` number
- `Employees` number
- `Billing_City` text
- `Owner` lookup to Users

Related lists:

- `Contacts`
- `Deals`
- `MemberAccounts`
- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`
- `Emails`

Important APIs:

- List/filter/search: `GET /Accounts`, `GET /Accounts/search`
- Related contacts/deals/member accounts: `GET /Accounts/{recordId}/Contacts`, `GET /Accounts/{recordId}/Deals`, `GET /Accounts/{recordId}/MemberAccounts`
- Create related rows from detail panel: New Contact, New Deal, New Account-style flows use prefilled frontend forms and backend record APIs.

### Deals

Purpose: Manage sales opportunities and pipeline stage movement.

Fields:

- `Deal_Name` text, required
- `Account_Name` lookup to Accounts
- `Contact_Name` lookup to Contacts
- `Amount` number
- `Stage` picklist
- `Probability` number
- `Closing_Date` date, required
- `Next_Step` text
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`
- `Emails`
- `StageHistory`
- `ContactRoles`
- `Campaigns`
- `Competitors` is supported by the related-record backend even though the metadata list emphasizes the main Zoho-style tabs.

Important APIs:

- List/filter/search: `GET /Deals`, `GET /Deals/search`
- Kanban stage update: `PATCH /Deals/{recordId}/stage`
- Related stage/contact context: `GET /Deals/{recordId}/StageHistory`, `GET /Deals/{recordId}/ContactRoles`, `GET /Deals/{recordId}/Competitors`

### Tasks

Purpose: Track follow-ups and work items. Tasks support list and Kanban views.

Fields:

- `Subject` text, required
- `Status` picklist
- `Priority` picklist
- `Due_Date` date
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`

Important APIs:

- List/filter: `GET /Tasks`
- Create/update/delete: `POST /Tasks`, `PUT /Tasks/{recordId}`, `DELETE /Tasks/{recordId}`
- Bulk status updates: `PATCH /Tasks/actions/bulk`

### Meetings

Purpose: Schedule meeting activities with start/end time and location.

Fields:

- `Title` text, required
- `Start_Time` datetime, required
- `End_Time` datetime, required
- `Location` text
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`

Important APIs:

- List/filter: `GET /Meetings`
- Create/update/delete: `POST /Meetings`, `PUT /Meetings/{recordId}`, `DELETE /Meetings/{recordId}`

### Calls

Purpose: Track inbound, outbound, and missed call activity.

Fields:

- `Subject` text, required
- `Call_Type` picklist
- `Call_Start_Time` datetime
- `Call_Duration` text
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`

Important APIs:

- List/filter: `GET /Calls`
- Create/update/delete: `POST /Calls`, `PUT /Calls/{recordId}`, `DELETE /Calls/{recordId}`

### Campaigns

Purpose: Track marketing campaigns and campaign-sourced lead/contact/deal context.

Fields:

- `Campaign_Name` text, required
- `Type` picklist
- `Status` picklist
- `Start_Date` date
- `End_Date` date
- `Budgeted_Cost` number
- `Owner` lookup to Users

Related lists:

- `Notes`
- `Attachments`
- `OpenActivities`
- `ClosedActivities`

Important APIs:

- List/filter: `GET /Campaigns`
- Create/update/delete: `POST /Campaigns`, `PUT /Campaigns/{recordId}`, `DELETE /Campaigns/{recordId}`
- Campaign context can be used by related filters such as `Has Campaigns`, `Has Leads`, `Has Contacts`, and `Has Deals`.

## Showcase and Workflow Modules

These modules are part of the React application experience. Some are fully backed by APIs, while others are local/demo workspaces used to showcase CRM design and workflow thinking.

| Module | Purpose | Main fields or UI data | API behavior |
| --- | --- | --- | --- |
| Home | Dashboard landing page | KPIs, reminders, recent items, sticky notes | Uses `GET /dashboard`; utility state is local |
| Feeds | Team feed and updates | Author, body, module, created time | Local demo state |
| Documents | Document library | Name, module, related record, owner, type, size, updated date | Local demo state with navigation to related record |
| Visits | Website visitor tracking | Visitor, company, page, source, status, last seen | Local demo state; can prefill Lead or Task creation |
| Projects | Delivery/project tracking | Name, account, deal, owner, status, due date, progress, milestones | Local demo state; milestone can prefill Task |
| Products | Product catalog | Name, code, category, vendor, unit price, tax rate, stock, status | Local demo state |
| Price Books | Pricing catalogs | Name, owner, currency, status, product entries, list price, discount | Local demo state |
| Vendors | Supplier tracking | Name, category, owner, email, phone, status, open purchase orders, spend | Local demo state |
| Quotes | Quote workflow | Subject, account, deal, stage, valid-until, line items, discount | Local demo state; can create Sales Order |
| Sales Orders | Fulfillment workflow | Subject, account, quote, status, due date, fulfillment, amount | Local demo state; can create Invoice |
| Purchase Orders | Buying workflow | Subject, vendor, status, due date, amount, received, products | Local demo state |
| Invoices | Billing workflow | Subject, account, sales order, status, due date, amount, balance | Local demo state |
| Cases | Support cases | Subject, account, contact, channel, priority, status, due date | Local demo state |
| Solutions | Knowledge base | Title, category, status, usefulness, linked cases | Local demo state |
| Forecasts | Sales forecasting | Deal category, owner targets, pipeline rollups | Uses loaded deal records plus local forecast state |
| Automations | Workflow rules | Rule name, module, condition, action, active state, logs | Local demo state |
| Blueprints | Guided process stages | Process name, module, stages, checklist, active state, transition history | Local demo state using loaded core records |
| Scoring | Lead scoring and assignment | Rule name, score weight, active state, recommended owner, logs | Local demo state using loaded leads |
| Territories | Territory routing | Territory name, region, owner, rule, target, assignment log | Local demo state using loaded accounts/deals/cases |
| Data Quality | Duplicate and missing-field review | Duplicate groups, missing-field issues, recommendations, logs | Local demo state using loaded records |
| Audit Logs | Audit and export tracking | Event, module, actor, reviewed status, exports | Local demo state |
| Client Portal | Portal users and customer assets | User, linked account/contact, cases, invoices, documents, activity | Local demo state |
| Reports | Analytics reports | Pipeline, lead status, activities, campaigns | Uses `GET /reports` |
| APIs | API Explorer workspace | API catalog, module metadata, COQL query runner | Uses `GET /__apis`, `GET /settings/modules`, `POST /coql` |
| Approvals | Approval queue and rules | Queue records, decision, rule module/condition/approver/active state | Local demo state using loaded records |
| Users | Admin user management | Name, email, role, status | Uses `/auth/users`; admin-only |

## Related Lists

Related lists are lazy-loaded from detail panels. They should not all be loaded when clicking a module list. This keeps module navigation fast and matches the current API design.

Common related-list APIs:

```text
GET  /{moduleApiName}/{recordId}/{relatedListApiName}
GET  /{moduleApiName}/{recordId}/actions/get_related_records_count
POST /{moduleApiName}/{recordId}/Notes
POST /{moduleApiName}/{recordId}/Attachments
```

Related-list examples:

- Lead notes: `GET /Leads/10/Notes`
- Account contacts: `GET /Accounts/31/Contacts`
- Account deals: `GET /Accounts/31/Deals`
- Contact deals: `GET /Contacts/41/Deals`
- Deal stage history: `GET /Deals/51/StageHistory`
- Deal contact roles: `GET /Deals/51/ContactRoles`
- Deal competitors: `GET /Deals/51/Competitors`
- Related-list counts: `GET /Deals/51/actions/get_related_records_count`

## List View and Filter Features

The list view is one of the most Zoho-like parts of the app.

Supported list query parameters:

```text
page
per_page
sort_by
sort_order
view
cvid
fields
filter_field
filter_operator
filter_value
related_filter
criteria
```

Examples:

```text
GET /Deals?page=1&per_page=25&sort_by=Amount&sort_order=desc
GET /Deals?fields=Deal_Name,Stage,Amount
GET /Deals?filter_field=Stage&filter_operator=equals&filter_value=Negotiation
GET /Deals?criteria=(Stage:equals:Negotiation) or (Stage:equals:Qualification)
GET /Accounts?related_filter=Has Contacts
GET /Leads?cvid=Leads.Open_Leads
```

Filter operators:

- `contains`
- `equals`
- `not_equal`
- `starts_with`
- `is_empty`
- `is_not_empty`

Criteria behavior:

- Criteria uses field API names.
- Multiple conditions can be joined by `and` or `or`.
- The compact criteria builder in the UI creates these expressions for users.
- Criteria combines with simple field filters, related filters, custom views, sorting, paging, and field projection.

Custom views:

- System views include values such as `All Leads`, `My Leads`, `Open Leads`, `All Deals`, `Open Deals`, and `Won Deals`.
- Saved custom views are owner-scoped and persisted in `CrmCustomViewDetails`.
- Custom views save filter field, operator, value, related filter, criteria expression, sort field, sort order, page size, and visible columns.

## API Groups

The API catalog endpoint is:

```text
GET /api/crm/v1/__apis
```

Current API groups:

- `metadata`: module, field, layout, related-list, custom-view, and API catalog discovery.
- `records`: list/search/get/create/update/delete/upsert/count/bulk actions.
- `related-records`: related-list records, related counts, notes, and attachments.
- `actions`: lead conversion.
- `mail`: drafts, send, and scheduled mail.
- `analytics`: dashboard and reports.
- `admin`: login, current user, user management, and SMTP settings.

## API Calls Fired by Screen Type

### Normal Core Module Click

For modules such as Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, and Campaigns, the frontend now keeps module navigation focused:

```text
GET /{activeModule}?page=...&per_page=...&fields=...&view=...
GET /settings/custom_views?module={activeModule}
```

The app no longer preloads Contacts, Accounts, Deals, Tasks, Meetings, Calls, and Campaigns just because a core module was clicked. That earlier behavior caused unnecessary network calls and was removed after server-side `related_filter` and `criteria` became available.

### Detail Panel Open

Opening a record detail may use:

```text
GET /{moduleApiName}/{recordId}
```

Related tabs are lazy:

```text
GET /{moduleApiName}/{recordId}/{relatedListApiName}
GET /{moduleApiName}/{recordId}/actions/get_related_records_count
```

This is the preferred design. A single module click should not load all related records because most users will not open every related tab.

### Create/Edit Forms

Create and edit actions use:

```text
POST /{moduleApiName}
PUT  /{moduleApiName}/{recordId}
```

Some forms load lookup data only when needed. For example:

- Contact creation may load Accounts.
- Deal creation may load Accounts and Contacts.
- Related create actions prefill context from the current record.

### Bulk Actions

Bulk actions use:

```text
PATCH /{moduleApiName}/actions/bulk
```

Supported bulk behavior includes:

- Status update where the module has statuses.
- Owner assignment for admin users.
- Delete for admin users.
- Mass email for Leads and Contacts through the mail composer flow.

### Email

Email APIs are:

```text
POST /emails/drafts
POST /emails/send
POST /emails/schedule
GET  /settings/email
PUT  /settings/email
POST /settings/email/test
```

Emails are stored in `CrmMailDetails` and can appear in related `Emails` tabs.

### Reports and Dashboard

Dashboard and reports use:

```text
GET /dashboard
GET /reports
```

### API Explorer

The API Explorer workspace uses:

```text
GET  /__apis
GET  /settings/modules
POST /coql
```

It is intended to make the Zoho-style API design visible during an interview/demo.

## Should Related Lists Be Returned in One Module API?

Usually, no.

Recommended split:

- Module list APIs should return records for the selected module only.
- Metadata APIs may return related-list definitions, fields, layouts, and custom views.
- Detail related-list APIs should return related records only when the user opens a record detail or related tab.

A future optional API could be useful:

```text
GET /settings/modules/{moduleApiName}
```

This already returns module metadata, fields, related lists, and layouts. If more bootstrap data is needed later, extend metadata or add a small module bootstrap endpoint for preferences/counts. Avoid bundling full related records into the module list response because it increases payload size and slows normal navigation.

## Interview Talking Points

- The app uses module API names and field API names, similar to Zoho CRM.
- The frontend list view is API-driven: visible columns become `fields`, filters become query params, criteria becomes a compact expression, and saved views persist backend-side.
- Related records are lazy-loaded to avoid unnecessary network calls.
- The API Explorer page shows the API catalog and can run COQL-style queries.
- The app has both production-style backend modules and showcase modules for CRM product thinking.
- Network calls were optimized after related filters moved from client-side preload logic to backend list filters.

