# Kiran CRM Next Steps

Last updated: 2026-06-02

Source comparison:

- Zoho CRM was inspected in the user's Chrome session at `crm.zoho.in`.
- Kiran CRM was inspected locally at `http://127.0.0.1:5191`.
- Existing product notes are in `docs/zoho-crm-feature-audit.md`.

Privacy rule for future agents: use Zoho only for UI structure, workflow behavior, field names, and module patterns. Do not copy or record private customer/contact data from the user's Zoho account.

## Current Match Summary

Kiran CRM already has the right overall direction. It mirrors Zoho's core shell closely enough to continue implementation without redesigning the app:

- Left module navigation exists and includes Zoho's observed modules: Home, Reports, Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Feeds, Campaigns, Documents, Visits, Projects.
- Kiran CRM also includes additional modules: Products, Vendors, Quotes, Sales Orders, Purchase Orders, Invoices, Cases, Solutions, Forecasts, Automations, Blueprints, Scoring, Territories, Data Quality, Audit Logs, Client Portal, Approvals.
- Global search, user profile menu, list views, custom view controls, import, create buttons, filters, sorting, pagination, and record tables are present.
- Deals, Tasks, Meetings, and Calls already have alternate operational views: kanban, calendar, timeline, and list.
- Backend exists for core CRM modules: Leads, Accounts, Contacts, Deals, Tasks, Calls, Meetings, Campaigns, Notes, Attachments, Users, Dashboard, Reports.

The biggest remaining difference is depth. Zoho's list screens expose richer field filters, related-module filters, utility widgets, and mature detail workflows. Kiran CRM has broad coverage, but many advanced modules are frontend-only samples and several Zoho-like actions still need persistence, validation, and workflow polish.

## Observed Zoho Patterns To Match

Global shell:

- Navigation: Home, Reports, Modules, Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Feeds, Campaigns, Documents, Visits, Projects.
- Persistent `Search records` entry point.
- Utility area includes app launcher, signals/calendar/marketplace/setup/profile, announcements, sticky notes, activity reminders, recent items, accessibility, and help.
- Common actions include create, import, filter, sort, refresh custom view, pagination, and view switching.

Home:

- Personalized welcome.
- `Amount by Stage` chart.
- Lead table widget with sort and pagination.

List modules:

- View dropdown such as `All Leads`, `All Contacts`, `All Accounts`, `All Deals`.
- Filter panel grouped into System Defined Filters, Filter By Fields, and Filter By Related Modules.
- Create and import actions per module.
- Records table or module-specific layout.

Deals:

- Zoho defaults to a stage board with stage columns and totals.
- Stages observed include Qualification, Needs Analysis, Value Proposition, Identify Decision Makers, and later sales stages.
- Deal cards show account/contact/owner/amount/closing information.

Tasks, Calls, Meetings, Campaigns:

- Empty or low-data Zoho screens emphasize primary actions: create/import, telephony integration for calls, calendar-like meeting behavior.
- Kiran CRM already has useful richer local views here, but these need persistent backend support and closer field parity.

## Gap Matrix

| Area | Kiran CRM Today | Gap vs Zoho | Priority |
| --- | --- | --- | --- |
| Core shell | Strong left nav, top search, profile, many modules | Missing Zoho utility rail items such as recent items, reminders, sticky notes, help/accessibility behavior | P2 |
| Home | Greeting, KPI cards, stage chart, recent records | Needs Zoho-like configurable widgets and lead/list widget pagination | P2 |
| Core list views | Saved views, filters, sort, columns, import/create, pagination | Field lists are much smaller than Zoho; related-module filters are mostly visual | P1 |
| Leads | CRUD, list, conversion endpoint, owner/status/source | Add full Zoho field parity, conversion UX refinements, activity filters, duplicate/approval hooks | P1 |
| Contacts | CRUD, account relation, list/detail | Add address fields, reporting-to, related deals/tasks/calls/meetings, contact roles | P1 |
| Accounts | CRUD and contacts relation | Add billing/shipping addresses, parent/member accounts, child account UI, richer related lists | P1 |
| Deals | CRUD, stage patch, kanban/list | Align stage names with Zoho, add next step/type/sales duration, contact roles, stage history persistence | P1 |
| Tasks/Calls/Meetings | CRUD and local alternate views | Add Zoho-style field parity, import parity, telephony placeholder flow, recurring/reminder metadata | P2 |
| Campaigns | CRUD/list/import | Add member/response metrics, campaign related lists, budget/actual/expected reporting | P2 |
| Detail pages | Detail panel, notes, attachments, timeline-like related data | Need stronger persisted related lists and Zoho-like tabs/actions per module | P1 |
| Admin/users | Admin user management exists | Need role/permission enforcement across UI and backend beyond basic admin checks | P2 |
| Extended modules | Many frontend sample modules exist | Most are not persisted in backend yet | P2/P3 |
| Tests | Build passes; Maven lifecycle passes | Backend has no test sources; frontend has no automated UI tests | P1 |

## Next 5 Agent Steps

### 1. Add Tests Around Existing Core Backend Behavior

Goal: lock current behavior before expanding fields.

Implementation targets:

- Add backend tests for list endpoints, create/update flows, lead conversion, deal stage update, notes, attachments, dashboard, and reports.
- Prefer lightweight Spring tests with an isolated test database/profile if available.
- Verify auth/admin behavior for delete, bulk owner updates, and users.

Acceptance checks:

- `backend` Maven test lifecycle runs tests, not just compile.
- Tests cover success and at least one validation/error path per core module group.
- No existing API route breaks for the frontend.

### 2. Expand Core Data Model To Zoho Field Parity

Goal: make Leads, Contacts, Accounts, and Deals structurally closer to Zoho.

Implementation targets:

- Leads: annual revenue, city/country/state/street/zip, fax, industry, mobile, employees, rating, salutation, secondary email, title, website, converted account/contact/deal/time already partially present.
- Contacts: assistant/assistant phone, date of birth, department, home phone, mailing/other addresses, reporting-to, salutation, secondary email, title, social fields.
- Accounts: account number/site/type, billing/shipping addresses, employees, fax, ownership, parent account, rating, SIC code, ticker symbol.
- Deals: campaign source, expected revenue, next step, type, sales cycle duration, overall sales duration, stage history.

Acceptance checks:

- Add Flyway migration(s) only forward; do not rewrite existing migrations already used locally.
- Update domain models, request DTOs, mappers, filters, sort paths, and frontend form configs together.
- Existing sample/fallback data still renders.
- Create/edit/list/detail flows show the new fields where appropriate.

### 3. Persist Related Lists And Detail Tabs Properly

Goal: make detail screens operational rather than mostly seeded UI.

Implementation targets:

- Persist and fetch module-specific related lists:
  - Account -> Contacts, Deals, Member Accounts, Notes, Attachments, Activities.
  - Contact -> Deals, Reporting Contacts, Campaigns, Notes, Attachments, Activities.
  - Deal -> Contact Roles, Campaigns, Stage History, Competitors, Notes, Attachments, Activities.
  - Lead -> Campaigns, Notes, Attachments, Activities, conversion links.
- Keep existing tab labels where they match Zoho, but replace generated seed rows with backend data when available.
- Add clear empty states and quick-create actions from detail tabs.

Acceptance checks:

- Opening a detail page by URL reloads the record and its related tabs.
- Creating a note/attachment/activity immediately appears in the related tab after refresh.
- Related list APIs remain under `/api/crm/v1/{module}/{recordId}/{relatedList}`.

### 4. Improve List Filtering, Views, Bulk Actions, And Import

Goal: make list pages behave more like Zoho's working list views.

Implementation targets:

- Expand filter fields to match the new data model.
- Make `Filter By Related Modules` functional, not just visual.
- Add custom view persistence beyond local storage if backend users are available.
- Add refresh custom view action and clearer list count/pagination metadata.
- Strengthen CSV import validation, duplicate detection, and import results.
- Ensure mass email, mass delete, mass update, and owner/status bulk actions are consistently available only where valid.

Acceptance checks:

- Filters round-trip through URL or state without resetting unexpectedly.
- Related-module filter works for at least one major relation, such as Accounts with Contacts or Deals with Tasks.
- Import reports created/skipped/failed counts.
- Bulk actions update the list without full-page breakage.

### 5. Align UX Details With Zoho Without Copying Blindly

Goal: improve visual and interaction fidelity while keeping Kiran CRM clean and maintainable.

Implementation targets:

- Add Zoho-like utility affordances: recent items, reminders, help/accessibility placeholders, setup shortcut.
- Tune Home dashboard widgets toward Zoho: stage amount widget plus configurable table/list widget.
- Align deal stage names and board totals with observed Zoho behavior.
- Add create/import empty states for Tasks, Calls, Meetings, and Campaigns similar to Zoho.
- Improve responsive behavior and table density after adding fields.

Acceptance checks:

- Desktop list screens stay dense and readable.
- Text does not overflow buttons, side nav, cards, tables, or modals.
- Core modules are usable at common desktop widths and a mobile-width smoke check.

## Implementation Notes For Future Agents

Start here:

1. Read this file.
2. Read `docs/zoho-crm-feature-audit.md` for the broader module audit.
3. Inspect `frontend/src/main.jsx` for the current React single-file app structure.
4. Inspect `backend/src/main/java/com/kirancrm/api/ModuleController.java`, `RecordMapper.java`, request DTOs, domain classes, repositories, and migrations.
5. Make small vertical slices: migration + backend model/API + frontend fields + verification.

Commands used successfully in this workspace:

```text
cd frontend
npm run build
```

```text
cd backend
& '..\tools\apache-maven-3.9.9\bin\mvn.cmd' '-Dmaven.repo.local=..\tools\m2-repository' test
```

Current verification status as of this update:

- Frontend production build passes.
- Backend Maven test lifecycle passes with 7 controller tests.
- Step 97 Core field parity slice: completed at build/test/smoke level. Leads, Contacts, Accounts, and Deals now expose broader Zoho-style fields through forward Flyway migration `V7`, backend domain/DTO/mapper/controller paths, filters/sorts, and frontend create/edit/list/detail configuration. Frontend `npm run build` passed, backend Maven tests passed, and local `/leads`, Leads API, and Accounts API returned HTTP 200. Chrome visual verification was requested but could not run because the Chrome automation runtime tool was not exposed in this session.
- Step 98 Utility drawer: completed at build/local-route level. The top bar now includes Zoho-like reminders, recent items, help/accessibility, and setup shortcuts. Frontend `npm run build` passed and local `/` returned HTTP 200.
- Step 99 Home widget controls: completed at build/local-route level. Home now has a configurable module list widget with persisted module and row-count preferences. Frontend `npm run build` passed and local `/` returned HTTP 200.
- Step 100 Related-module list filters: completed at build/local-route level. Core module list views now expose working related-module filters for common account/contact/deal/activity/campaign relationships, with nearby modules preloaded for relation checks. Frontend `npm run build` passed and local `/leads` and `/accounts` returned HTTP 200.
- Step 101 Empty action states: completed at build/local-route level. List and activity views now show direct create/import actions in empty states, including Tasks, Meetings, Calls, Deals, and Campaigns. Frontend `npm run build` passed and local `/tasks`, `/meetings`, `/calls`, and `/campaigns` returned HTTP 200.
- Step 102 Verification: partially completed. Frontend `npm run build` passed and local routes `/`, `/leads`, `/accounts`, `/tasks`, `/meetings`, `/calls`, and `/campaigns` returned HTTP 200. Chrome visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 103 Persisted detail related-list slice: completed at build/test level. Backend related-list APIs now cover closed activities, account member accounts, contact reporting contacts, deal stage history, deal contact roles, deal competitors, and campaign lookup by lead/deal campaign/source context.
- Step 104 Detail tab backend loading: completed at build level. Frontend detail tabs now load the new backend endpoints for Closed Activities, Campaigns, Member Accounts, Reporting Contacts, Stage History, Contact Roles, and Competitors, while retaining local draft actions for new unsaved tab rows.
- Step 105 Related-list safety tests: completed at test level. Added controller coverage for member accounts, reporting contacts, closed activities, deal stage history, and deal contact roles. Backend Maven tests passed with 8 tests.
- Step 106 Cross-stack verification: completed at build/test level. Frontend `npm run build` passed and backend Maven `test` passed after the related-list changes. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 107 Document library refinement: completed at build/local-route level. Documents now support related-record metadata, richer search across record/module/owner/type values, owner/type/module filters, and empty-state feedback.
- Step 108 Visits conversion prefill: completed at build/local-route level. Visitor conversion now opens Lead creation with name, company, email, source, status, title, and description prefilled from the visit.
- Step 109 Project milestone handoff: completed at build/local-route level. Project milestones can now open a prefilled Task creation flow with subject, due date, priority, and related CRM context.
- Step 110 Price Book coverage action: completed at build/local-route level. Price Books now show uncovered product counts and can add missing product entries from the product catalog.
- Step 111 Extended workflow verification: partially completed. Frontend `npm run build` passed and local routes `/documents`, `/visits`, `/projects`, and `/pricebooks` returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 112 CRM utility signals refinement: completed at build/test/local-route level. The top-bar utility drawer now has actionable reminders with open/complete/dismiss controls, navigable recent items, persistent sticky notes, and setup access from the help panel. Frontend `npm run build` passed, backend Maven `test` passed with 8 tests, and local `/` plus `/api/crm/v1/dashboard` returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 113 Document record linkage: completed at build/local-route level. Documents can now be attached to actual loaded CRM records by module, and linked document rows expose an Open action that navigates to the related record when available.
- Step 114 Visits follow-up workflow: completed at build/local-route level. Website visitor rows now include a Follow Up action that opens a prefilled Task, with hot visitors prioritized as high-priority follow-ups.
- Step 115 Project milestone tracking: completed at build/local-route level. Delivery projects now store milestone status and due-date metadata, allow inline milestone status updates, and create task handoffs from normalized milestone records.
- Step 116 Price book entry editing: completed at build/local-route level. Price-book product rows now support inline list-price and discount edits, with list/net totals recalculating from edited entries.
- Step 117 Extended workflow verification: completed at build/test/local-route level. Frontend `npm run build` passed, backend Maven `test` passed with 8 tests, and local routes `/documents`, `/visits`, `/projects`, and `/pricebooks` returned HTTP 200. Chrome visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 118 Related-list action polish: completed and Chrome verified. Account detail related tabs now expose Zoho-like contextual actions for Assign, New Deal/New/New Account/Add Campaigns, and row Edit where a persisted related record can be edited. Assign adds a visible linked row in the active related tab, and New Deal opens a prefilled Deal form from the Account context. Frontend `npm run build` passed, Chrome verified the Accounts detail Deals/Contacts tabs at `http://127.0.0.1:5191/accounts`, and the verification tab reported no console errors.
- Step 119 Last-40 Chrome regression sweep: completed after fixing an Approval Queue render regression. The Approvals page had a `ReferenceError: rule is not defined` in queue row rendering; this was fixed by passing each row's rule through the render destructuring. Frontend `npm run build` passed. A fresh Chrome tab verified 31 affected routes from the recent changes with expected content and zero console errors, including Home, core modules, approvals, forecasts, automations, blueprints, scoring, territories, data quality, audit logs, client portal, reports, commerce/support modules, documents, visits, projects, and price books. Targeted Chrome checks also verified utility drawers/setup access, import wizard, mass email action availability, detail macro modal, Account related-list actions, visits follow-up, project task handoff, and price-book coverage/editing affordances.
- Step 120 Single email draft/send slice: completed at build/test level. Added persisted email message storage with forward Flyway migration `V8`, backend draft/send endpoints, related Emails API loading, and frontend composer integration for single-record Draft and Send actions. The send action currently records a Sent email with provider status `Stored - provider not configured`; SMTP/provider delivery remains the next slice. Frontend `npm run build` passed and backend Maven `test` passed with 9 controller tests, including draft/send/read email coverage.
- Step 121 SMTP delivery and scheduled mail slice: completed at build/test level. Email storage now uses `CrmMailDetails` for individual mail, mass mail, drafts, scheduled mail, sent mail, and failed delivery rows. SMTP settings, send/test flows, and scheduled dispatch are backed by Spring services and scheduling. Frontend `npm run build` passed and backend Maven `test` passed after the mail flow changes.
- Step 122 Zoho-style list API filter slice: completed at build/test/local-route level. Core record list and count APIs now accept `cvid` and `related_filter`, so Zoho-like custom-view IDs and related-module filters are applied before pagination/counts instead of only filtering the current browser page. Related filters cover notes, open activities, contacts, deals, member accounts, reporting contacts, campaign context, competitor-stage deals, and campaign-sourced leads. The frontend list view now sends `related_filter` to the backend and uses backend totals for pagination. `docs/api-design.md` and the API catalog were updated to document the interview-friendly API contract. Backend Maven `test` passed with 13 controller tests, frontend `npm run build` passed, and local `/leads` returned HTTP 200. Live backend HTTP smoke at `127.0.0.1:8090` was skipped because no backend server was listening on that port. Chrome/Zoho visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 122 Zoho-style metadata API slice: completed at build/test level. Added compact module, field, related-list, layout, custom-view, and API catalog endpoints under `/api/crm/v1/settings/*` and `/api/crm/v1/__apis`, with controller coverage for metadata response shape and Zoho-style error envelopes.
- Step 123 Record API parity slice: completed at build/test level. Added record count, related-record count, search, and upsert APIs using Zoho-like URL patterns and field API names. Upsert supports Leads, Contacts, Accounts, and Deals with `duplicate_check_fields`; backend Maven `test` passed with 12 controller tests and frontend `npm run build` passed.
- Step 124 Record field projection slice: completed at build/test level. List, search, single-record, and related-list APIs now support a Zoho-style `fields` query parameter that returns `id` plus the requested API fields in request order. Backend Maven `test` passed with 13 controller tests and frontend `npm run build` passed.
- Step 125 Compact COQL-style query API slice: completed at build/test level. Added `POST /api/crm/v1/coql` with `select_query` support for selected API fields, module API names, simple `where` expressions, and `limit`, giving Kiran CRM a compact Zoho-like query API for integrations and interview demos without cloning full Zoho COQL. The API catalog and `docs/api-design.md` now document the endpoint. Backend Maven `test` passed with 14 controller tests, including COQL success/error coverage, and frontend `npm run build` passed. Chrome/Zoho visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 126 API catalog demo workspace: completed at build/test/local-route level. Added an `APIs` workspace route in the CRM navigation that loads the live `/api/crm/v1/__apis` catalog and `/settings/modules` metadata, shows endpoint/module counts, filters by method/category, and runs compact COQL queries against `/api/crm/v1/coql`. This makes the Zoho-style API design visible inside the app for interview/demo use instead of only in Markdown. Frontend `npm run build` passed, backend Maven `test` passed with 14 controller tests, and local `/apiexplorer` returned HTTP 200. Chrome/Zoho visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 127 List filter comparator slice: completed at build/test/local-route level. Core record list and count APIs now accept `filter_operator` with `contains`, `equals`, `starts_with`, `is_empty`, and `is_not_empty`, keeping backward-compatible contains behavior while making list filters closer to Zoho-style field filter comparators. The list toolbar now exposes the comparator next to the field selector, and custom views save/restore the comparator. `docs/api-design.md` and the API catalog describe operator-aware filtering. Backend Maven `test` passed with 14 controller tests, frontend `npm run build` passed, and local `/leads` plus `/apiexplorer` returned HTTP 200. Chrome/Zoho visual verification remains pending because the Chrome automation execution tool was not exposed in this session.
- Step 128 Persisted custom-view API slice: completed at build/test level. Added `CrmCustomViewDetails` persistence wiring with owner-scoped `GET/POST/DELETE /settings/custom_views` behavior, so custom views now save criteria, filter operator, related-module filter, sort, page size, and visible columns through backend APIs instead of only browser localStorage. The frontend custom-view designer now loads backend saved views, saves/deletes through the API with localStorage fallback, and restores related filters when applying a view. The API catalog and `docs/api-design.md` were updated. Backend Maven `test` passed with 15 controller tests, and frontend `npm run build` passed. Backend restart and live HTTP smoke are the next verification step.
- Step 129 Visible-column field projection slice: completed at build/live-route level. The React list loader now sends the current `visibleColumns` as the Zoho-style `fields` parameter, so column picker and persisted custom-view column choices shape the backend response instead of only hiding fields in the browser. This aligns with Zoho CRM's list-records API pattern where callers pass comma-separated field API names. Frontend `npm run build` passed, live backend `/Deals?fields=Deal_Name,Stage&page=1&per_page=5` returned projected rows with HTTP 200, `/__apis?method=GET&category=records` returned HTTP 200, and local `/deals` responded with HTTP 200 on ports 5173 and 5191. In-app Browser visual verification was not available because the required Node browser-control tool was not exposed; tool discovery returned only sub-agent tooling.
- Step 130 Advanced list criteria slice: completed at build/test/live-route level. Core list and count APIs now accept a compact Zoho-style `criteria` parameter with field API clauses such as `(Stage:equals:Negotiation) and (Amount:is_not_empty:)`, and criteria combines with existing view/cvid, field operator, related-filter, sort, paging, and field projection behavior. Custom views now persist `criteria_expression` through forward Flyway migration `V12`, backend custom-view metadata, and the React view designer. The list toolbar includes a compact criteria entry so interview demos can show a more API-like filter workflow. Backend Maven `test` passed with 15 controller tests, frontend `npm run build` passed, the updated backend restarted on port 8090, live `/Deals?criteria=(Stage:equals:Negotiation)%20and%20(Amount:is_not_empty:)&fields=Deal_Name,Stage,Amount&page=1&per_page=5` returned HTTP 200 with projected rows, live `/Deals/actions/count?criteria=(Stage:equals:Negotiation)%20and%20(Amount:is_not_empty:)` returned HTTP 200 with count 1, live `/settings/custom_views?module=Deals` and `/__apis?method=GET&category=records` returned HTTP 200, and local `/deals` on port 5173 returned HTTP 200.
- Step 131 Module-click network reduction slice: completed at build/live-route level. The module navigation effect no longer preloads Contacts, Accounts, Deals, Tasks, Meetings, Calls, and Campaigns whenever a core module is opened. A normal module click now requests the active module list plus saved custom-view metadata instead of issuing a burst of cross-module list calls. This is a better fit now that backend `related_filter` and `criteria` handle list filtering server-side; related-list records should remain lazy-loaded from detail endpoints unless a detail panel or related-count UI needs them. The criteria backend also now supports top-level `or` clauses, and the list toolbar exposes a compact match-all/match-any criteria builder instead of only a raw criteria textbox. Backend Maven `test` passed with 15 controller tests, frontend `npm run build` passed, backend jar packaged and restarted on port 8090 as PID 49068, live `/dashboard` returned HTTP 200, live `/Deals?criteria=(Stage:equals:Negotiation)%20or%20(Stage:equals:Qualification)&fields=Deal_Name,Stage&page=1&per_page=5` returned HTTP 200 with projected rows, and local `/deals` on port 5173 returned HTTP 200.
- Step 132 Project help guide: completed at documentation/live-API verification level. Added `docs/project-help-guide.md` as an interview/demo help document covering the application summary, core backend modules, fields, related lists, APIs, showcase/workflow modules, list filters, custom views, API groups, screen-by-screen API-call differences, and the recommended lazy-loading design for related lists. The guide was verified against live metadata/API catalog responses on port 8090 and current frontend/backend source anchors.
- Step 133 Meaningful demo data loader: completed at build/test/live-route level. The dev-profile backend loader now tops up persisted core modules to 100 records each for Leads, Accounts, Contacts, Deals, Tasks, Calls, Meetings, and Campaigns, with owners, account/contact/deal/campaign links, activity links, notes, varied statuses, amounts, dates, industries, and territories. Frontend-only showcase/workflow modules now initialize from compact deterministic generators so Products, Price Books, Vendors, Quotes, Sales Orders, Purchase Orders, Invoices, Cases, Solutions, Approvals, Automations, Blueprints, Scoring, Territories, Data Quality, Audit Logs, Client Portal, Feeds, Documents, Visits, and Projects all have 100 meaningful rows without hand-maintaining hundreds of literals. Backend Maven `test` passed with 15 controller tests, frontend `npm run build` passed, the backend jar was rebuilt and restarted on port 8090 with `dev` profile, live count APIs returned 100 each for persisted core modules, representative local routes returned HTTP 200, and Chrome was opened at `http://127.0.0.1:5191`. In-app Browser visual verification was not available because the required browser-control JavaScript tool was not exposed.

## Do Not Do

- Do not rewrite the app into a new framework.
- Do not replace the current Spring/React architecture.
- Do not copy private Zoho records into docs, tests, fixtures, or code.
- Do not edit historical Flyway migrations if the schema may already exist locally; add new migrations.
- Do not turn operational CRM screens into marketing/landing pages.
