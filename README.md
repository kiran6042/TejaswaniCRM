# Kiran CRM

Zoho-inspired CRM built with:

- Frontend: React JavaScript + Vite
- Backend: Java Spring Boot + Hibernate/JPA
- Database: MySQL

## Project Layout

```text
backend/   Spring Boot REST API
frontend/  React CRM workspace
docs/      Product, database, and implementation notes
```

## Backend

The backend exposes Zoho-style REST endpoints under:

```text
/api/crm/v1
```

The compact API contract is documented in:

```text
docs/api-design.md
```

Current verified local backend port:

```text
8090
```

Examples:

```text
GET /api/crm/v1/Leads
POST /api/crm/v1/Leads
POST /api/crm/v1/Accounts
POST /api/crm/v1/Contacts
POST /api/crm/v1/Deals
POST /api/crm/v1/Tasks
POST /api/crm/v1/Calls
POST /api/crm/v1/Meetings
POST /api/crm/v1/Leads/{recordId}/actions/convert
PUT /api/crm/v1/Leads/{recordId}
PUT /api/crm/v1/Accounts/{recordId}
PUT /api/crm/v1/Contacts/{recordId}
PUT /api/crm/v1/Deals/{recordId}
PATCH /api/crm/v1/Deals/{recordId}/stage
PUT /api/crm/v1/Tasks/{recordId}
PUT /api/crm/v1/Calls/{recordId}
PUT /api/crm/v1/Meetings/{recordId}
DELETE /api/crm/v1/{moduleApiName}/{recordId}
GET /api/crm/v1/Leads/{recordId}
GET /api/crm/v1/Accounts/{recordId}/Contacts
GET /api/crm/v1/settings/modules
GET /api/crm/v1/dashboard
```

Database tables follow the agreed convention:

```text
Crm + Entity + Details
```

Example:

```text
CrmLeadDetails
CrmAccountDetails
CrmDealDetails
```

Verified local run command using the bundled Maven download:

```text
cd backend
set JAVA_HOME=C:\Program Files\Java\jdk-21
..\tools\apache-maven-3.9.9\bin\mvn.cmd "-Dmaven.repo.local=..\tools\m2-repository" package -DskipTests
```

By default, the backend uses a separate development database named:

```text
kiran_crm_app
```

Configure MySQL with environment variables if needed:

```text
CRM_DB_URL
CRM_DB_USERNAME
CRM_DB_PASSWORD
```

## Frontend

```text
cd frontend
npm install
npm run dev
```

Current verified frontend URL:

```text
http://127.0.0.1:5191
```

The frontend uses backend data from `http://127.0.0.1:8090/api/crm/v1` when available and falls back to local sample records so the UI can be reviewed before the backend is running.
