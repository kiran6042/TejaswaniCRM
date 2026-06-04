package com.kirancrm.api;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/crm/v1")
public class ApiCatalogController {
    @GetMapping("/__apis")
    public Map<String, Object> apis(
            @RequestParam(required = false) String method,
            @RequestParam(required = false) String category
    ) {
        List<Map<String, Object>> apis = catalog().stream()
                .filter(api -> matches(api, "method", method))
                .filter(api -> matches(api, "category", category))
                .toList();
        return Map.of("apis", apis);
    }

    private boolean matches(Map<String, Object> api, String key, String expected) {
        if (expected == null || expected.isBlank()) {
            return true;
        }
        return String.valueOf(api.get(key)).equalsIgnoreCase(expected.trim());
    }

    private List<Map<String, Object>> catalog() {
        return List.of(
                api("GET", "/settings/modules", "metadata", "List modules", "Retrieve available CRM modules and capabilities."),
                api("GET", "/settings/modules/{moduleApiName}", "metadata", "Get module metadata", "Retrieve one module with fields and related lists."),
                api("GET", "/settings/fields", "metadata", "List fields", "Retrieve field metadata for a module."),
                api("GET", "/settings/fields/{fieldApiName}", "metadata", "Get field metadata", "Retrieve one field metadata record."),
                api("GET", "/settings/related_lists", "metadata", "List related lists", "Retrieve related-list metadata for a module."),
                api("GET", "/settings/layouts", "metadata", "List layouts", "Retrieve compact layout metadata for a module."),
                api("GET", "/settings/custom_views", "metadata", "List custom views", "Retrieve system and saved custom-view metadata for a module."),
                api("POST", "/settings/custom_views", "metadata", "Save custom view", "Create or update an owner-scoped custom view with criteria, related filter, sorting, paging, and visible columns."),
                api("DELETE", "/settings/custom_views/{viewId}", "metadata", "Delete custom view", "Delete an owner-scoped saved custom view."),
                api("GET", "/{moduleApiName}", "records", "List records", "Retrieve module records with paging, sorting, view/cvid, criteria, field filters with operators, related-module filters, and optional field projection."),
                api("GET", "/{moduleApiName}/search", "records", "Search records", "Search module records by criteria, email, phone, or word with optional field projection."),
                api("POST", "/coql", "records", "Query records", "Run a compact COQL-style select query across supported CRM modules."),
                api("GET", "/{moduleApiName}/{recordId}", "records", "Get record", "Retrieve a single module record with optional field projection."),
                api("POST", "/{moduleApiName}", "records", "Create record", "Create a record in a supported module."),
                api("POST", "/{moduleApiName}/upsert", "records", "Upsert records", "Create or update records by duplicate-check fields."),
                api("PUT", "/{moduleApiName}/{recordId}", "records", "Update record", "Update a supported module record."),
                api("DELETE", "/{moduleApiName}/{recordId}", "records", "Delete record", "Delete a supported module record."),
                api("GET", "/{moduleApiName}/actions/count", "records", "Count records", "Retrieve record count for a module using the same view, cvid, criteria, field filters with operators, and related-module filters as list APIs."),
                api("PATCH", "/{moduleApiName}/actions/bulk", "records", "Bulk action", "Run supported bulk operations on module records."),
                api("GET", "/{moduleApiName}/{recordId}/{relatedListApiName}", "related-records", "Get related records", "Retrieve records from a related list with optional field projection."),
                api("GET", "/{moduleApiName}/{recordId}/actions/get_related_records_count", "related-records", "Get related records count", "Retrieve counts for one or all related lists."),
                api("POST", "/{moduleApiName}/{recordId}/Notes", "related-records", "Create note", "Add a note to a module record."),
                api("POST", "/{moduleApiName}/{recordId}/Attachments", "related-records", "Create attachment", "Add an attachment reference to a module record."),
                api("POST", "/Leads/{recordId}/actions/convert", "actions", "Convert lead", "Convert a lead into account, contact, and optional deal."),
                api("POST", "/emails/drafts", "mail", "Save mail draft", "Persist an email draft in CrmMailDetails."),
                api("POST", "/emails/send", "mail", "Send mail", "Send email through configured SMTP and store delivery status."),
                api("POST", "/emails/schedule", "mail", "Schedule mail", "Queue an email for the scheduled mail dispatcher."),
                api("GET", "/dashboard", "analytics", "Dashboard", "Retrieve dashboard KPIs."),
                api("GET", "/reports", "analytics", "Reports", "Retrieve report rollups."),
                api("POST", "/auth/login", "admin", "Login", "Authenticate a CRM user."),
                api("GET", "/auth/me", "admin", "Current user", "Retrieve current user details."),
                api("GET", "/auth/users", "admin", "List users", "Retrieve CRM users for administration."),
                api("POST", "/auth/users", "admin", "Create user", "Create a CRM user."),
                api("PUT", "/auth/users/{userId}", "admin", "Update user", "Update a CRM user."),
                api("GET", "/settings/email", "admin", "Get SMTP settings", "Retrieve SMTP configuration metadata."),
                api("PUT", "/settings/email", "admin", "Save SMTP settings", "Update SMTP configuration."),
                api("POST", "/settings/email/test", "admin", "Test SMTP settings", "Test the active SMTP configuration."),
                api("GET", "/__apis", "metadata", "List available APIs", "Retrieve this compact API catalog.")
        );
    }

    private Map<String, Object> api(String method, String path, String category, String name, String description) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", method.toUpperCase(Locale.ROOT) + " " + path);
        item.put("method", method.toUpperCase(Locale.ROOT));
        item.put("path", path);
        item.put("category", category);
        item.put("name", name);
        item.put("description", description);
        item.put("href", "/api/crm/v1" + path);
        return item;
    }
}
