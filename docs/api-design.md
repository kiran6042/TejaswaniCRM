# Kiran CRM API Design

Kiran CRM uses a compact Zoho CRM inspired REST API. The goal is not to clone every Zoho endpoint, but to show the same core design ideas clearly: module-based records, metadata-driven clients, related lists, consistent mutation envelopes, and predictable error responses.

## Base Path

```text
/api/crm/v1
```

## Record APIs

Core record modules use the module API name in the URL.

```text
GET    /{moduleApiName}
GET    /{moduleApiName}/search
GET    /{moduleApiName}/{recordId}
POST   /coql
POST   /{moduleApiName}
POST   /{moduleApiName}/upsert
PUT    /{moduleApiName}/{recordId}
DELETE /{moduleApiName}/{recordId}
GET    /{moduleApiName}/actions/count
POST   /{moduleApiName}/actions/bulk
```

Supported core modules:

```text
Leads
Contacts
Accounts
Deals
Tasks
Meetings
Calls
Campaigns
```

List responses use a Zoho-like envelope:

```json
{
  "data": [],
  "info": {
    "page": 1,
    "perPage": 25,
    "count": 0,
    "moreRecords": false
  }
}
```

Record counts can be fetched without returning record data. The count endpoint accepts the same `view`, `cvid`, `filter_field`, `filter_operator`, `filter_value`, `related_filter`, and `criteria` query parameters as the list endpoint.

The list UI sends visible columns as the Zoho-style `fields` query parameter, so saved custom views and column-picker changes can request a compact projected response instead of fetching every record field.

```text
GET /Leads/actions/count?view=Open Leads&filter_field=Email&filter_value=anu@example.com
```

```json
{
  "counts": [
    {
      "module": {
        "api_name": "Leads",
        "id": "Leads"
      },
      "count": 7
    }
  ]
}
```

Search APIs support the common Zoho-style search modes used by integrations before create/update operations:

```text
GET /Leads/search?email=anu@example.com
GET /Contacts/search?phone=9999999999
GET /Accounts/search?word=software
GET /Deals/search?criteria=(Stage:equals:Negotiation)
```

Supported compact criteria operators:

```text
equals
not_equal
starts_with
contains
is_empty
is_not_empty
```

List APIs also accept compact criteria clauses joined by `and` or `or`, using field API names:

```text
(Field_API_Name:operator:value)
(Stage:equals:Negotiation) and (Amount:is_not_empty:)
(Stage:equals:Negotiation) or (Stage:equals:Qualification)
```

For module navigation, keep the record list request focused on the active module. Related-list records should stay lazy-loaded from detail endpoints such as `/{moduleApiName}/{recordId}/{relatedListApiName}` unless the UI explicitly opens a record detail or asks for related counts. This avoids loading many unrelated record lists just to render one module list.

COQL-style querying is available for integration-style record reads when a compact client needs selected fields, simple criteria, and a limit in one request:

```text
POST /coql
```

```json
{
  "select_query": "select Lead_Name, Company, Email from Leads where Company = 'Acme' limit 10"
}
```

Supported compact `where` expressions:

```text
Field = 'value'
Field != 'value'
Field contains 'value'
Field is null
Field is not null
Field >= 'value'
Field <= 'value'
```

This is intentionally smaller than full Zoho COQL, but it keeps the same interview-friendly idea: module API names and field API names can be queried without a separate custom endpoint for every list screen.

List, search, single-record, and related-list APIs support optional field projection through the `fields` query parameter. The response always includes `id` when it exists, then the requested API fields in request order.

```text
GET /Leads?fields=Lead_Name,Email,Lead_Status
GET /Leads/10?fields=Lead_Name,Company,Email
GET /Leads/10/Notes?fields=Note_Content,Created_Time
```

List APIs also support Zoho-style view and filter controls that match the compact list UI:

```text
GET /Leads?cvid=Leads.Open_Leads&page=1&per_page=25
GET /Accounts?related_filter=Has Contacts&sort_by=Account_Name&sort_order=asc
GET /Deals?filter_field=Stage&filter_operator=equals&filter_value=Negotiation&related_filter=Has Open Activities
GET /Deals?fields=Deal_Name,Stage,Amount&page=1&per_page=25
GET /Deals?criteria=(Stage:equals:Negotiation) and (Amount:is_not_empty:)
```

Supported `filter_operator` values:

```text
contains
equals
starts_with
is_empty
is_not_empty
```

Supported `related_filter` values are intentionally compact and UI-oriented:

```text
Has Notes
Has Open Activities
Has Contacts
Has Deals
Has Member Accounts
Has Reporting Contacts
Has Campaigns
Has Competitors
Has Leads
```

The backend applies these filters before pagination and count calculation, so list totals and next/previous controls remain consistent with the filter panel.

Upsert APIs accept Zoho-style API field names and use `duplicate_check_fields` to decide whether to update an existing record or create a new one. If no duplicate fields are provided, Leads and Contacts use `Email`, Accounts use `Account_Name`, and Deals use `Deal_Name`.

```text
POST /Leads/upsert
```

```json
{
  "duplicate_check_fields": ["Email"],
  "data": [
    {
      "First_Name": "Anu",
      "Last_Name": "Rao",
      "Company": "Acme",
      "Email": "anu@example.com",
      "Phone": "999"
    }
  ]
}
```

Mutation responses use a status envelope:

```json
{
  "data": [
    {
      "code": "SUCCESS",
      "status": "success",
      "message": "Lead created successfully",
      "details": {
        "id": 123
      }
    }
  ]
}
```

## Metadata APIs

These endpoints let a client discover available modules and fields instead of hard-coding every form or import mapping.

```text
GET /__apis
GET /settings/modules
GET /settings/modules/{moduleApiName}
GET /settings/fields?module={moduleApiName}
GET /settings/fields/{fieldApiName}?module={moduleApiName}
GET /settings/related_lists?module={moduleApiName}
GET /settings/layouts?module={moduleApiName}
GET /settings/custom_views?module={moduleApiName}
POST /settings/custom_views?module={moduleApiName}
DELETE /settings/custom_views/{viewId}
```

The API catalog endpoint returns a compact list of supported API operations. It can be filtered by HTTP method or category.

```text
GET /__apis?method=POST&category=mail
```

```json
{
  "apis": [
    {
      "method": "POST",
      "path": "/emails/send",
      "category": "mail",
      "name": "Send mail",
      "href": "/api/crm/v1/emails/send"
    }
  ]
}
```

Saved custom views are owner-scoped and include the compact list-view state the UI needs to restore a Zoho-like view:

```json
{
  "name": "Negotiation Deals",
  "filterField": "Stage",
  "filterOperator": "equals",
  "filterValue": "Negotiation",
  "relatedFilter": "Has Open Activities",
  "sortBy": "Amount",
  "sortOrder": "desc",
  "perPage": 50,
  "visibleColumns": ["Deal_Name", "Amount", "Stage"]
}
```

Module metadata includes API name, labels, sequence, and capability flags:

```json
{
  "modules": [
    {
      "api_name": "Leads",
      "module_name": "Leads",
      "singular_label": "Lead",
      "plural_label": "Leads",
      "creatable": true,
      "editable": true,
      "deletable": true,
      "viewable": true,
      "searchable": true
    }
  ]
}
```

Field metadata includes API name, label, data type, required/read-only flags, lookup metadata, and picklist values:

```json
{
  "fields": [
    {
      "api_name": "Lead_Status",
      "field_label": "Lead Status",
      "data_type": "picklist",
      "required": false,
      "read_only": false,
      "searchable": true,
      "sortable": true,
      "pick_list_values": [
        {
          "display_value": "New",
          "actual_value": "New"
        }
      ]
    }
  ]
}
```

Layout metadata describes how a compact client can group fields into form sections:

```json
{
  "layouts": [
    {
      "api_name": "Standard",
      "module": {
        "api_name": "Leads",
        "id": "Leads"
      },
      "status": "active",
      "sections": [
        {
          "display_label": "Primary Information",
          "column_count": 2,
          "fields": [
            {
              "api_name": "Lead_Name",
              "field_label": "Lead Name",
              "data_type": "text",
              "required": true
            }
          ]
        }
      ]
    }
  ]
}
```

Custom-view metadata describes the system views supported by record list APIs. Clients can pass the view name to `GET /{moduleApiName}?view={viewName}` or pass the metadata id as `cvid`, similar to Zoho CRM's custom-view list calls.

```json
{
  "custom_views": [
    {
      "api_name": "Open Deals",
      "display_value": "Open Deals",
      "default": false,
      "system_defined": true,
      "module": {
        "api_name": "Deals",
        "id": "Deals"
      },
      "criteria": {
        "field": "Stage",
        "comparator": "in",
        "value": ["Qualification", "Needs Analysis", "Value Proposition", "Negotiation"]
      },
      "fields": ["Deal_Name", "Account_Name", "Contact_Name", "Amount"]
    }
  ]
}
```

## Related List APIs

Clients can discover related lists through:

```text
GET /settings/related_lists?module={moduleApiName}
```

The response includes `api_name`, `display_label`, `module`, `href`, `type`, `status`, and customization flags. The `href` value is intentionally shaped like Zoho CRM metadata and shows the related-record endpoint pattern:

```json
{
  "related_lists": [
    {
      "api_name": "Contacts",
      "display_label": "Contacts",
      "module": {
        "api_name": "Accounts",
        "id": "Accounts"
      },
      "href": "Accounts/{ENTITYID}/Contacts",
      "type": "default",
      "status": "visible"
    }
  ]
}
```

Related records use the parent module and record ID.

```text
GET  /Leads/{recordId}/Notes
POST /Leads/{recordId}/Notes
GET  /Leads/{recordId}/Emails
GET  /Accounts/{recordId}/Contacts
GET  /Contacts/{recordId}/Deals
GET  /Accounts/{recordId}/actions/get_related_records_count
```

Related-record counts can be fetched for all supported related lists or one related list:

```text
GET /Accounts/31/actions/get_related_records_count
GET /Accounts/31/actions/get_related_records_count?related_list=Contacts
```

```json
{
  "counts": [
    {
      "api_name": "Contacts",
      "count": 2
    }
  ]
}
```

## Mail APIs

Email delivery is stored in `CrmMailDetails` for individual mail, mass mail, drafts, scheduled mail, sent mail, and failures.

```text
POST /emails/drafts
POST /emails/send
POST /emails/schedule
```

Mail lifecycle statuses:

```text
DRAFT
SCHEDULED
SENDING
SENT
FAILED
```

Scheduled mail is processed by a backend scheduler that periodically finds due `SCHEDULED` rows and sends them through the configured SMTP settings.

## Error Responses

Errors use a compact Zoho-like envelope:

```json
{
  "data": [
    {
      "code": "INVALID_DATA",
      "status": "error",
      "message": "Request validation failed",
      "details": {
        "lastName": "must not be blank"
      }
    }
  ]
}
```

Common error codes:

```text
INVALID_DATA
MANDATORY_NOT_FOUND
AUTHENTICATION_FAILURE
NO_PERMISSION
INVALID_URL_PATTERN
DUPLICATE_DATA
API_EXCEPTION
```

## Design Boundary

This API is intentionally compact. It keeps the parts that are useful to demonstrate application design:

- module-based API names
- metadata-driven frontend and integrations
- compact layout discovery for form rendering
- system custom-view discovery for list filtering
- consistent response envelopes
- related lists
- bulk actions
- mail lifecycle and scheduled delivery
- clear error codes

Future extensions can add custom modules, custom fields, custom layouts, profiles, role-based field permissions, and workflow metadata without changing the public API style.
