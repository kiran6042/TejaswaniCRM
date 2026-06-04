# Kiran CRM Agent Guide

Read this file first. It is a compact project map for agents so they do not need to scan the whole repository before making routine changes.

## Project Snapshot

Kiran CRM is a Zoho-inspired CRM workspace.

- Frontend: React 18 + Vite, mostly contained in `frontend/src/main.jsx` with styling in `frontend/src/styles.css`.
- Backend: Java 21 Spring Boot REST API with JPA/Hibernate, Flyway, and MySQL.
- Database: MySQL schema managed by `backend/src/main/resources/db/migration`.
- Docs: `docs/zoho-crm-feature-audit.md` is the product reference and progress tracker.

Core backend-backed modules are Leads, Accounts, Contacts, Deals, Tasks, Calls, Meetings, Campaigns, Notes, Attachments, Users, Dashboard, Reports, and Settings. Many later Zoho-style modules are frontend-local experiences in `main.jsx` seeded from in-memory arrays.

## Where To Look

- `README.md`: short run instructions and public endpoint list.
- `backend/src/main/java/com/kirancrm/api/ModuleController.java`: main CRUD, related lists, lead conversion, bulk actions, filtering, sorting, ownership rules.
- `backend/src/main/java/com/kirancrm/api/RecordMapper.java`: backend entity-to-Zoho-style API field names.
- `backend/src/main/java/com/kirancrm/api/AuthController.java`: login, current user, admin-only user management.
- `backend/src/main/java/com/kirancrm/api/DashboardController.java`: dashboard metrics.
- `backend/src/main/java/com/kirancrm/api/ReportsController.java`: report data.
- `backend/src/main/java/com/kirancrm/api/SettingsController.java`: modules/fields metadata.
- `backend/src/main/java/com/kirancrm/domain`: JPA entities. Table names follow `Crm<Entity>Details`.
- `backend/src/main/java/com/kirancrm/repository`: Spring Data repositories.
- `backend/src/main/resources/application.yml`: ports, CORS, datasource, Flyway.
- `backend/src/main/resources/db/migration`: schema changes. Add new DB fields through Flyway, not by relying on Hibernate DDL.
- `backend/src/main/java/com/kirancrm/bootstrap/DevelopmentDataLoader.java`: dev seed data for the `dev` profile.
- `frontend/src/main.jsx`: routing, state, API calls, all React components, module definitions, seeded local modules, forms, detail panels.
- `frontend/src/styles.css`: all visual styling.
- `frontend/.env.example`: frontend API base example.

## Frontend Structure

`frontend/src/main.jsx` is intentionally large. Use targeted searches before reading it.

Useful anchors:

- `API_BASE`, `apiFetch`, `storedUser`: API base and `X-CRM-USER` header.
- `modules`: navigation and route registry.
- `moduleColumns`, `savedViews`, `defaultListOptions`: shared list behavior.
- `fallbackRecords`: data shown when backend calls fail.
- `initial...` arrays: frontend-only module seed data.
- `App`: top-level state, routing, fetches, mutations, modal wiring.
- `ModuleView`: reusable backend-backed list/detail page.
- `RecordFormModal`, `formConfigs`, `normalizePayload`: create/edit forms and payload mapping.
- `DetailPanel`, `detailTabs`, related-list helpers: record details, notes, attachments, open activities, email/social placeholders.
- Page components such as `ProductsPage`, `QuotesPage`, `ForecastsPage`, `AutomationsPage`, `BlueprintsPage`, `DataQualityPage`, `ClientPortalPage`: frontend-only Zoho-inspired workspaces.

When adding a backend-backed module, update at least `modules`, `moduleColumns`, `savedViews`, `formConfigs`, `singular`, backend controller mappings, mapper, entity/repository, settings metadata, and Flyway migrations.

When adding a frontend-only module, usually update `modules`, add `initial...` state if needed, add a page component, add routing/render logic in `App`, and add styles.

## Backend API Contract

Base path: `/api/crm/v1`.

List endpoints return an `ApiEnvelope` with:

- `data`: array of mapped records.
- `info`: page metadata from `PageInfo`.

Mutations return `MutationEnvelope` with success details and a record id/count.

Field names exposed to the frontend are Zoho-style API names, not Java property names. Examples:

- Lead: `Lead_Name`, `First_Name`, `Last_Name`, `Company`, `Email`, `Phone`, `Lead_Source`, `Lead_Status`, `Converted`, `Owner`, `Created_Time`, `Modified_Time`.
- Account: `Account_Name`, `Account_Type`, `Industry`, `Website`, `Phone`, `Annual_Revenue`, `Employees`, `Owner`.
- Contact: `Contact_Name`, `First_Name`, `Last_Name`, `Account_Id`, `Account_Name`, `Email`, `Phone`, `Mobile`, `Title`, `Department`, `Owner`.
- Deal: `Deal_Name`, `Account_Id`, `Account_Name`, `Contact_Id`, `Contact_Name`, `Amount`, `Stage`, `Probability`, `Expected_Revenue`, `Closing_Date`, `Owner`.
- Activities: Tasks, Calls, and Meetings use `Related_Module` and `Related_Record_Id`.

The frontend sends camelCase request payloads from `formConfigs`, and the backend request records accept those camelCase fields. Do not send mapped Zoho field names back to create/update endpoints unless a specific endpoint expects them.

## Important Endpoints

- `POST /auth/login`
- `GET /auth/me`
- `GET /auth/users`, `POST /auth/users`, `PUT /auth/users/{userId}` are admin-only.
- `GET /dashboard`
- `GET /reports`
- `GET /settings/modules`
- `GET /settings/fields?module=Leads`
- `GET /{moduleApiName}?page=1&per_page=25&sort_by=Created_Time&sort_order=desc&view=All%20Leads&filter_field=Company&filter_value=x`
- `POST /Leads`, `/Accounts`, `/Contacts`, `/Deals`, `/Tasks`, `/Calls`, `/Meetings`, `/Campaigns`
- `PUT /Leads/{id}`, `/Accounts/{id}`, `/Contacts/{id}`, `/Deals/{id}`, `/Tasks/{id}`, `/Calls/{id}`, `/Meetings/{id}`, `/Campaigns/{id}`
- `PATCH /Deals/{id}/stage`
- `POST /Leads/{id}/actions/convert`
- `POST /{moduleApiName}/{recordId}/Notes`
- `POST /{moduleApiName}/{recordId}/Attachments`
- `GET /{moduleApiName}/{recordId}/{relatedListApiName}`
- `PATCH /{moduleApiName}/actions/bulk`
- `DELETE /{moduleApiName}/{recordId}` is admin-only in practice.

Admin-only behavior is driven by the `X-CRM-USER` request header and the user role `Administrator`.

## Database And Naming Rules

- Table names use exact PascalCase names such as `CrmLeadDetails`; the project config uses `PhysicalNamingStrategyStandardImpl`.
- Shared entity fields live in `BaseCrmEntity`.
- Add schema changes in a new Flyway migration file named `V<N>__description.sql`.
- Keep Java entity field names and `RecordMapper` output in sync.
- Related modules use the `RelatedModule` enum names, for example `Leads`, `Accounts`, `Contacts`, `Deals`.

## Auth And Local Users

The dev seed creates an administrator:

- Email: `admin@kirancrm.local`
- Role: `Administrator`

The app stores the logged-in user in browser local storage under `kiran-crm-user`. API requests include `X-CRM-USER` when a user is stored. If no header is sent, backend code often falls back to `admin@kirancrm.local`.

## Local Run Commands

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Build frontend:

```powershell
cd frontend
npm run build
```

Backend build with bundled Maven:

```powershell
cd backend
$env:JAVA_HOME='C:\Program Files\Java\jdk-21'
..\tools\apache-maven-3.9.9\bin\mvn.cmd package -DskipTests
```

Backend tests, if test sources exist:

```powershell
cd backend
$env:JAVA_HOME='C:\Program Files\Java\jdk-21'
..\tools\apache-maven-3.9.9\bin\mvn.cmd test
```

The backend default port in `application.yml` is `8080`, but local verified runs often use `8090`. The frontend default API base is `http://127.0.0.1:8090/api/crm/v1`.

Use these environment variables for MySQL when needed:

- `CRM_DB_URL`
- `CRM_DB_USERNAME`
- `CRM_DB_PASSWORD`
- `CRM_BACKEND_PORT`
- `CRM_ALLOWED_ORIGINS`

## Verification Checklist

For frontend-only changes:

- Run `npm run build` in `frontend`.
- If behavior changed, open the affected local route in the browser and check console errors when browser tooling is available.

For backend changes:

- Run the Maven build or tests from `backend`.
- If endpoint behavior changed, verify with a small HTTP request against the local backend.
- For DB changes, add and review a Flyway migration.

For full-stack changes:

- Build frontend.
- Build/test backend.
- Verify the affected route talks to `http://127.0.0.1:8090/api/crm/v1` or the configured `VITE_API_BASE_URL`.

## Token-Saving Search Tips

Prefer these searches instead of opening entire large files:

- `rg -n "function ModuleView|function RecordFormModal|const formConfigs|function DetailPanel" frontend/src/main.jsx`
- `rg -n "apiFetch|fetch\\(|onCreated|onSaved|bulk" frontend/src/main.jsx`
- `rg -n "apiName: \"Deals\"|function Deals|dealStages" frontend/src/main.jsx`
- `rg -n "@(Get|Post|Put|Patch|Delete)Mapping" backend/src/main/java/com/kirancrm/api`
- `rg -n "Lead_Name|Deal_Name|Related_Module" backend/src/main/java/com/kirancrm/api/RecordMapper.java frontend/src/main.jsx`
- `rg -n "CREATE TABLE|ALTER TABLE" backend/src/main/resources/db/migration`

Avoid reading all of `frontend/src/main.jsx` unless a cross-cutting change requires it.

## Common Change Patterns

Add a field to a backend-backed module:

1. Add a Flyway migration.
2. Update the JPA entity.
3. Update the create/update request record if user-editable.
4. Update `ModuleController` create/update/filter/sort logic as needed.
5. Update `RecordMapper`.
6. Update frontend `moduleColumns`, `formConfigs`, detail rendering if needed.
7. Build/test both sides.

Add a related list:

1. Add entity/repository/migration if persisted.
2. Add create/list endpoints in `ModuleController`.
3. Map fields in `RecordMapper`.
4. Add the tab in `detailTabs`.
5. Add load/create UI in `DetailPanel`.

Add a frontend-only workspace:

1. Add the module entry to `modules`.
2. Add seed state near existing `initial...` arrays.
3. Add derived state/actions in `App`.
4. Add a page component near related pages.
5. Add route rendering and CSS.
6. Run `npm run build`.

## Current Known Gaps

- The frontend is not split into small files yet; respect existing patterns unless refactoring is explicitly requested.
- Many later modules are local/in-memory only and do not persist to the backend.
- There is no `backend/src/test` directory at the time this guide was written.
- Browser visual verification has sometimes been unavailable in prior sessions; record this honestly when it cannot be run.
- Ask the user before accessing Zoho CRM again. The recheck queue is in `docs/zoho-crm-feature-audit.md`.
