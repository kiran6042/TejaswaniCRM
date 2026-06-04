package com.kirancrm.api;

import com.kirancrm.common.MutationEnvelope;
import com.kirancrm.domain.CrmCustomViewDetails;
import com.kirancrm.domain.CrmSmtpSettings;
import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmCustomViewDetailsRepository;
import com.kirancrm.repository.CrmSmtpSettingsRepository;
import com.kirancrm.repository.CrmUserDetailsRepository;
import com.kirancrm.service.SmtpDeliveryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/crm/v1/settings")
public class SettingsController {
    private final CrmSmtpSettingsRepository smtpSettings;
    private final CrmUserDetailsRepository users;
    private final CrmCustomViewDetailsRepository customViews;
    private final SmtpDeliveryService smtpDelivery;
    private final HttpServletRequest request;

    public SettingsController(
            CrmSmtpSettingsRepository smtpSettings,
            CrmUserDetailsRepository users,
            CrmCustomViewDetailsRepository customViews,
            SmtpDeliveryService smtpDelivery,
            HttpServletRequest request
    ) {
        this.smtpSettings = smtpSettings;
        this.users = users;
        this.customViews = customViews;
        this.smtpDelivery = smtpDelivery;
        this.request = request;
    }

    @GetMapping("/modules")
    public Map<String, Object> modules() {
        return Map.of("modules", moduleMetadata());
    }

    @GetMapping("/modules/{moduleApiName}")
    public Map<String, Object> module(@PathVariable String moduleApiName) {
        Map<String, Object> module = moduleMetadata().stream()
                .filter(item -> moduleApiName.equals(item.get("api_name")))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found"));
        Map<String, Object> details = new LinkedHashMap<>(module);
        details.put("fields", fieldsFor(moduleApiName));
        details.put("related_lists", relatedListsFor(moduleApiName));
        details.put("layouts", layoutsFor(moduleApiName));
        return Map.of("modules", List.of(details));
    }

    @GetMapping("/fields")
    public Map<String, Object> fields(@RequestParam String module) {
        return Map.of("fields", fieldsFor(module));
    }

    @GetMapping("/fields/{fieldApiName}")
    public Map<String, Object> field(@PathVariable String fieldApiName, @RequestParam String module) {
        Map<String, Object> field = fieldsFor(module).stream()
                .filter(item -> fieldApiName.equals(item.get("api_name")))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Field not found"));
        return Map.of("fields", List.of(field));
    }

    @GetMapping("/related_lists")
    public Map<String, Object> relatedLists(@RequestParam String module) {
        ensureModuleExists(module);
        return Map.of("related_lists", relatedListsFor(module));
    }

    @GetMapping("/layouts")
    public Map<String, Object> layouts(@RequestParam String module) {
        ensureModuleExists(module);
        return Map.of("layouts", layoutsFor(module));
    }

    @GetMapping("/custom_views")
    public Map<String, Object> customViews(@RequestParam String module) {
        ensureModuleExists(module);
        CrmUserDetails owner = currentUser();
        List<Map<String, Object>> views = new ArrayList<>(customViewsFor(module));
        views.addAll(customViews.findByOwnerAndModuleApiNameOrderByNameAsc(owner, module).stream()
                .map(this::savedCustomView)
                .toList());
        return Map.of("custom_views", views);
    }

    @PostMapping("/custom_views")
    @Transactional
    public Map<String, Object> saveCustomView(@RequestParam String module, @RequestBody SaveCustomViewRequest payload) {
        ensureModuleExists(module);
        CrmUserDetails owner = currentUser();
        String name = clean(payload.name());
        if (!StringUtils.hasText(name)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Custom view name is required");
        }
        if (customViewsFor(module).stream().anyMatch(view -> name.equals(view.get("api_name")))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Custom view name cannot match a system view");
        }

        CrmCustomViewDetails view = customViews.findByOwnerAndModuleApiNameAndName(owner, module, name)
                .orElseGet(CrmCustomViewDetails::new);
        view.setOwner(owner);
        view.setModuleApiName(module);
        view.setName(name);
        view.setFilterField(clean(payload.filterField()));
        view.setFilterOperator(normalizeFilterOperator(payload.filterOperator()));
        view.setFilterValue(clean(payload.filterValue()));
        view.setRelatedFilter(clean(payload.relatedFilter()));
        view.setCriteriaExpression(clean(payload.criteriaExpression()));
        view.setSortBy(clean(payload.sortBy()));
        view.setSortOrder(normalizeSortOrder(payload.sortOrder()));
        view.setPerPage(normalizePerPage(payload.perPage()));
        view.setVisibleColumns(visibleColumns(payload.visibleColumns(), module));
        return Map.of("custom_views", List.of(savedCustomView(customViews.save(view))));
    }

    @DeleteMapping("/custom_views/{viewId}")
    @Transactional
    public MutationEnvelope deleteCustomView(@PathVariable Long viewId) {
        CrmUserDetails owner = currentUser();
        CrmCustomViewDetails view = customViews.findById(viewId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Custom view not found"));
        if (view.getOwner() == null || !Objects.equals(view.getOwner().getId(), owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Custom view belongs to another user");
        }
        customViews.delete(view);
        return MutationEnvelope.success("Custom view deleted successfully", viewId);
    }

    @GetMapping("/email")
    public SmtpSettingsDto emailSettings() {
        requireAdmin();
        return smtpSettings.findAll().stream().findFirst()
                .map(this::toDto)
                .orElseGet(() -> new SmtpSettingsDto(false, false, "", 587, "", false, "", "", "", "STARTTLS"));
    }

    @PutMapping("/email")
    @Transactional
    public SmtpSettingsDto saveEmailSettings(@Valid @RequestBody SmtpSettingsRequest payload) {
        requireAdmin();
        if (payload.enabled()) {
            if (!StringUtils.hasText(payload.host()) || payload.port() == null || !StringUtils.hasText(payload.fromEmail())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "SMTP host, port, and from email are required when SMTP is enabled");
            }
        }

        CrmSmtpSettings settings = smtpSettings.findAll().stream().findFirst().orElseGet(CrmSmtpSettings::new);
        settings.setEnabled(payload.enabled());
        settings.setHost(clean(payload.host()));
        settings.setPort(payload.port());
        settings.setUsername(clean(payload.username()));
        if (StringUtils.hasText(payload.password())) {
            settings.setPassword(payload.password().trim());
        }
        settings.setFromEmail(clean(payload.fromEmail()));
        settings.setFromName(clean(payload.fromName()));
        settings.setReplyToEmail(clean(payload.replyToEmail()));
        settings.setSecurityMode(normalizeSecurityMode(payload.securityMode()));
        return toDto(smtpSettings.save(settings));
    }

    @PostMapping("/email/test")
    public SmtpTestResponse testEmailSettings() {
        requireAdmin();
        try {
            smtpDelivery.testConnection();
            return new SmtpTestResponse(true, "SMTP connection successful");
        } catch (RuntimeException ex) {
            return new SmtpTestResponse(false, ex.getMessage() == null ? "SMTP connection failed" : ex.getMessage());
        }
    }

    private List<Map<String, Object>> moduleMetadata() {
        return List.of(
                module("Leads", "Lead", "Leads", 1),
                module("Contacts", "Contact", "Contacts", 2),
                module("Accounts", "Account", "Accounts", 3),
                module("Deals", "Deal", "Deals", 4),
                module("Tasks", "Task", "Tasks", 5),
                module("Meetings", "Meeting", "Meetings", 6),
                module("Calls", "Call", "Calls", 7),
                module("Campaigns", "Campaign", "Campaigns", 8)
        );
    }

    private void ensureModuleExists(String moduleApiName) {
        boolean exists = moduleMetadata().stream().anyMatch(module -> moduleApiName.equals(module.get("api_name")));
        if (!exists) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found");
        }
    }

    private Map<String, Object> module(String apiName, String singularLabel, String pluralLabel, int sequenceNumber) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("api_name", apiName);
        item.put("id", apiName);
        item.put("module_name", pluralLabel);
        item.put("singular_label", singularLabel);
        item.put("plural_label", pluralLabel);
        item.put("generated_type", "default");
        item.put("sequence_number", sequenceNumber);
        item.put("creatable", true);
        item.put("editable", true);
        item.put("deletable", true);
        item.put("viewable", true);
        item.put("searchable", true);
        item.put("custom", false);
        item.put("layouts", List.of(Map.of("id", apiName + ".standard", "name", "Standard", "api_name", "Standard")));
        return item;
    }

    private List<Map<String, Object>> fieldsFor(String module) {
        return switch (module) {
            case "Leads" -> List.of(
                    textField("Lead_Name", "Lead Name", "text", 180, true, true, true),
                    textField("First_Name", "First Name", "text", 80, false, true, true),
                    textField("Last_Name", "Last Name", "text", 80, true, true, true),
                    textField("Company", "Company", "text", 180, true, true, true),
                    textField("Email", "Email", "email", 180, false, true, true),
                    textField("Phone", "Phone", "phone", 50, false, true, true),
                    textField("Mobile", "Mobile", "phone", 50, false, true, true),
                    picklistField("Lead_Source", "Lead Source", List.of("Advertisement", "Cold Call", "Employee Referral", "External Referral", "Online Store", "Partner", "Public Relations", "Sales Email Alias", "Seminar Partner", "Trade Show", "Web Download", "Web Research", "Website")),
                    picklistField("Lead_Status", "Lead Status", List.of("New", "Contacted", "Qualified", "Lost", "Converted")),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Contacts" -> List.of(
                    textField("Contact_Name", "Contact Name", "text", 180, true, true, true),
                    textField("First_Name", "First Name", "text", 80, false, true, true),
                    textField("Last_Name", "Last Name", "text", 80, true, true, true),
                    lookupField("Account_Name", "Account Name", "Accounts"),
                    textField("Email", "Email", "email", 180, false, true, true),
                    textField("Phone", "Phone", "phone", 50, false, true, true),
                    textField("Mobile", "Mobile", "phone", 50, false, true, true),
                    textField("Title", "Title", "text", 120, false, true, true),
                    textField("Department", "Department", "text", 120, false, true, true),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Accounts" -> List.of(
                    textField("Account_Name", "Account Name", "text", 180, true, true, true),
                    lookupField("Parent_Account", "Parent Account", "Accounts"),
                    textField("Phone", "Phone", "phone", 50, false, true, true),
                    textField("Website", "Website", "website", 180, false, true, true),
                    picklistField("Industry", "Industry", List.of("Software", "Technology", "Consulting", "Manufacturing", "Retail", "Education", "Healthcare", "Financial Services")),
                    numberField("Annual_Revenue", "Annual Revenue", false),
                    numberField("Employees", "Employees", false),
                    textField("Billing_City", "Billing City", "text", 120, false, true, true),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Deals" -> List.of(
                    textField("Deal_Name", "Deal Name", "text", 180, true, true, true),
                    lookupField("Account_Name", "Account Name", "Accounts"),
                    lookupField("Contact_Name", "Contact Name", "Contacts"),
                    numberField("Amount", "Amount", false),
                    picklistField("Stage", "Stage", List.of("Qualification", "Needs Analysis", "Value Proposition", "Negotiation", "Closed Won", "Closed Lost")),
                    numberField("Probability", "Probability", false),
                    dateField("Closing_Date", "Closing Date", true),
                    textField("Next_Step", "Next Step", "text", 255, false, true, false),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Tasks" -> List.of(
                    textField("Subject", "Subject", "text", 240, true, true, true),
                    picklistField("Status", "Status", List.of("Not Started", "Deferred", "In Progress", "Completed")),
                    picklistField("Priority", "Priority", List.of("High", "Normal", "Low")),
                    dateField("Due_Date", "Due Date", false),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Meetings" -> List.of(
                    textField("Title", "Title", "text", 240, true, true, true),
                    dateTimeField("Start_Time", "Start Time", true),
                    dateTimeField("End_Time", "End Time", true),
                    textField("Location", "Location", "text", 180, false, true, true),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Calls" -> List.of(
                    textField("Subject", "Subject", "text", 240, true, true, true),
                    picklistField("Call_Type", "Call Type", List.of("Outbound", "Inbound", "Missed")),
                    dateTimeField("Call_Start_Time", "Call Start Time", false),
                    textField("Call_Duration", "Call Duration", "text", 40, false, false, false),
                    lookupField("Owner", "Owner", "Users")
            );
            case "Campaigns" -> List.of(
                    textField("Campaign_Name", "Campaign Name", "text", 180, true, true, true),
                    picklistField("Type", "Type", List.of("Advertisement", "Email", "Webinar", "Trade Show", "Public Relations")),
                    picklistField("Status", "Status", List.of("Planning", "Active", "Inactive", "Completed")),
                    dateField("Start_Date", "Start Date", false),
                    dateField("End_Date", "End Date", false),
                    numberField("Budgeted_Cost", "Budgeted Cost", false),
                    lookupField("Owner", "Owner", "Users")
            );
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found");
        };
    }

    private Map<String, Object> textField(String apiName, String label, String dataType, int length, boolean required, boolean searchable, boolean sortable) {
        Map<String, Object> item = baseField(apiName, label, dataType, required, searchable, sortable);
        item.put("length", length);
        return item;
    }

    private Map<String, Object> numberField(String apiName, String label, boolean required) {
        Map<String, Object> item = baseField(apiName, label, "double", required, false, true);
        item.put("length", 16);
        item.put("decimal_place", 2);
        return item;
    }

    private Map<String, Object> dateField(String apiName, String label, boolean required) {
        return baseField(apiName, label, "date", required, false, true);
    }

    private Map<String, Object> dateTimeField(String apiName, String label, boolean required) {
        return baseField(apiName, label, "datetime", required, false, true);
    }

    private Map<String, Object> lookupField(String apiName, String label, String lookupModule) {
        Map<String, Object> item = baseField(apiName, label, "lookup", false, true, true);
        item.put("lookup", Map.of("module", lookupModule, "display_label", label));
        return item;
    }

    private Map<String, Object> picklistField(String apiName, String label, List<String> values) {
        Map<String, Object> item = baseField(apiName, label, "picklist", false, true, true);
        item.put("pick_list_values", values.stream()
                .map(value -> Map.of("display_value", value, "actual_value", value))
                .toList());
        return item;
    }

    private Map<String, Object> baseField(String apiName, String label, String dataType, boolean required, boolean searchable, boolean sortable) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", apiName);
        item.put("api_name", apiName);
        item.put("field_label", label);
        item.put("data_type", dataType);
        item.put("required", required);
        item.put("read_only", false);
        item.put("custom_field", false);
        item.put("searchable", searchable);
        item.put("sortable", sortable);
        item.put("unique", false);
        item.put("visible", true);
        item.put("system_mandatory", required);
        return item;
    }

    private List<Map<String, Object>> relatedListsFor(String module) {
        List<String> names = switch (module) {
            case "Leads" -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "Campaigns");
            case "Contacts" -> List.of("Deals", "ReportingContacts", "Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "Campaigns");
            case "Accounts" -> List.of("Contacts", "Deals", "MemberAccounts", "Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails");
            case "Deals" -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "StageHistory", "ContactRoles", "Campaigns");
            default -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities");
        };
        return names.stream()
                .map(name -> relatedList(module, name, names.indexOf(name) + 1))
                .toList();
    }

    private Map<String, Object> relatedList(String moduleApiName, String apiName, int sequenceNumber) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", moduleApiName + "." + apiName);
        item.put("api_name", apiName);
        item.put("name", labelize(apiName));
        item.put("display_label", labelize(apiName));
        item.put("sequence_number", sequenceNumber);
        item.put("module", Map.of("api_name", moduleApiName, "id", moduleApiName));
        item.put("href", moduleApiName + "/{ENTITYID}/" + apiName);
        item.put("type", "default");
        item.put("status", "visible");
        item.put("customize_sort", true);
        item.put("customize_fields", true);
        item.put("customize_display_label", false);
        item.put("connectedmodule", connectedModule(apiName));
        item.put("linkingmodule", null);
        item.put("action", null);
        return item;
    }

    private String connectedModule(String apiName) {
        return switch (apiName) {
            case "Contacts", "ReportingContacts" -> "Contacts";
            case "Deals", "StageHistory", "ContactRoles" -> "Deals";
            case "Campaigns" -> "Campaigns";
            case "Emails" -> "Emails";
            case "Notes" -> "Notes";
            case "Attachments" -> "Attachments";
            case "OpenActivities", "ClosedActivities" -> "Activities";
            default -> apiName;
        };
    }

    private List<Map<String, Object>> layoutsFor(String moduleApiName) {
        List<Map<String, Object>> fields = fieldsFor(moduleApiName);
        int splitIndex = Math.max(1, (int) Math.ceil(fields.size() / 2.0));
        return List.of(layout(
                moduleApiName,
                "Standard",
                List.of(
                        section("Primary Information", fields.subList(0, splitIndex), 1),
                        section("Additional Information", fields.subList(splitIndex, fields.size()), 2)
                )
        ));
    }

    private List<Map<String, Object>> customViewsFor(String moduleApiName) {
        List<String> names = switch (moduleApiName) {
            case "Leads" -> List.of("All Leads", "My Leads", "Open Leads", "Converted Leads");
            case "Contacts" -> List.of("All Contacts", "My Contacts");
            case "Accounts" -> List.of("All Accounts", "My Accounts");
            case "Deals" -> List.of("All Deals", "My Deals", "Open Deals", "Won Deals");
            case "Tasks" -> List.of("All Tasks", "My Tasks", "Open Tasks", "Completed Tasks");
            case "Meetings" -> List.of("All Meetings", "My Meetings");
            case "Calls" -> List.of("All Calls", "My Calls");
            case "Campaigns" -> List.of("All Campaigns", "My Campaigns", "Active Campaigns");
            default -> List.of("All " + moduleApiName);
        };
        return names.stream()
                .map(name -> customView(moduleApiName, name, names.indexOf(name) + 1))
                .toList();
    }

    private Map<String, Object> customView(String moduleApiName, String name, int sequenceNumber) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", moduleApiName + "." + name.replace(" ", "_"));
        item.put("api_name", name);
        item.put("display_value", name);
        item.put("default", sequenceNumber == 1);
        item.put("system_defined", true);
        item.put("sequence_number", sequenceNumber);
        item.put("module", Map.of("api_name", moduleApiName, "id", moduleApiName));
        item.put("criteria", criteriaFor(name));
        item.put("fields", defaultViewFields(moduleApiName));
        return item;
    }

    private Map<String, Object> savedCustomView(CrmCustomViewDetails view) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", view.getId());
        item.put("api_name", view.getName());
        item.put("display_value", view.getName());
        item.put("default", false);
        item.put("system_defined", false);
        item.put("sequence_number", 1000);
        item.put("module", Map.of("api_name", view.getModuleApiName(), "id", view.getModuleApiName()));
        item.put("criteria", savedCriteria(view));
        item.put("fields", splitVisibleColumns(view.getVisibleColumns()));
        item.put("filter_field", defaultText(view.getFilterField()));
        item.put("filter_operator", defaultText(view.getFilterOperator(), "contains"));
        item.put("filter_value", defaultText(view.getFilterValue()));
        item.put("related_filter", defaultText(view.getRelatedFilter(), "All"));
        item.put("criteria_expression", defaultText(view.getCriteriaExpression()));
        item.put("sort_by", defaultText(view.getSortBy(), "Created_Time"));
        item.put("sort_order", defaultText(view.getSortOrder(), "asc"));
        item.put("per_page", view.getPerPage() == null ? 25 : view.getPerPage());
        return item;
    }

    private Map<String, Object> savedCriteria(CrmCustomViewDetails view) {
        if (!StringUtils.hasText(view.getFilterField())) {
            return Map.of();
        }
        Map<String, Object> criteria = new LinkedHashMap<>();
        criteria.put("field", view.getFilterField());
        criteria.put("comparator", defaultText(view.getFilterOperator(), "contains"));
        if (StringUtils.hasText(view.getFilterValue())) {
            criteria.put("value", view.getFilterValue());
        }
        return criteria;
    }

    private Map<String, Object> criteriaFor(String viewName) {
        return switch (viewName) {
            case "My Leads", "My Contacts", "My Accounts", "My Deals", "My Tasks", "My Meetings", "My Calls", "My Campaigns" ->
                    Map.of("field", "Owner", "comparator", "equals_current_user");
            case "Open Leads" -> Map.of("field", "Converted", "comparator", "equals", "value", false);
            case "Converted Leads" -> Map.of("field", "Converted", "comparator", "equals", "value", true);
            case "Open Deals" -> Map.of("field", "Stage", "comparator", "in", "value", List.of("Qualification", "Needs Analysis", "Value Proposition", "Negotiation"));
            case "Won Deals" -> Map.of("field", "Stage", "comparator", "equals", "value", "Closed Won");
            case "Open Tasks" -> Map.of("field", "Status", "comparator", "not_equals", "value", "Completed");
            case "Completed Tasks" -> Map.of("field", "Status", "comparator", "equals", "value", "Completed");
            case "Active Campaigns" -> Map.of("field", "Status", "comparator", "equals", "value", "Active");
            default -> Map.of();
        };
    }

    private List<String> defaultViewFields(String moduleApiName) {
        return fieldsFor(moduleApiName).stream()
                .map(field -> String.valueOf(field.get("api_name")))
                .limit(8)
                .toList();
    }

    private String normalizeFilterOperator(String value) {
        String normalized = defaultText(value, "contains").toLowerCase();
        if (!List.of("contains", "equals", "starts_with", "is_empty", "is_not_empty").contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "filter_operator must be contains, equals, starts_with, is_empty, or is_not_empty");
        }
        return normalized;
    }

    private String normalizeSortOrder(String value) {
        String normalized = defaultText(value, "asc").toLowerCase();
        if (!List.of("asc", "desc").contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "sort_order must be asc or desc");
        }
        return normalized;
    }

    private Integer normalizePerPage(Integer value) {
        if (value == null) {
            return 25;
        }
        if (value < 1 || value > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "per_page must be between 1 and 100");
        }
        return value;
    }

    private String visibleColumns(List<String> columns, String moduleApiName) {
        List<String> allowedFields = fieldsFor(moduleApiName).stream()
                .map(field -> String.valueOf(field.get("api_name")))
                .toList();
        List<String> normalized = columns == null ? List.of() : columns.stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .filter(allowedFields::contains)
                .distinct()
                .toList();
        if (normalized.isEmpty()) {
            normalized = defaultViewFields(moduleApiName);
        }
        return String.join(",", normalized);
    }

    private List<String> splitVisibleColumns(String value) {
        if (!StringUtils.hasText(value)) {
            return List.of();
        }
        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .toList();
    }

    private Map<String, Object> layout(String moduleApiName, String name, List<Map<String, Object>> sections) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", moduleApiName + ".standard");
        item.put("name", name);
        item.put("api_name", name);
        item.put("module", Map.of("api_name", moduleApiName, "id", moduleApiName));
        item.put("status", "active");
        item.put("created_for", "default");
        item.put("convert_mapping", Map.of());
        item.put("sections", sections);
        return item;
    }

    private Map<String, Object> section(String displayLabel, List<Map<String, Object>> fields, int sequenceNumber) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", displayLabel.replace(" ", "_"));
        item.put("display_label", displayLabel);
        item.put("sequence_number", sequenceNumber);
        item.put("column_count", 2);
        item.put("fields", fields.stream().map(field -> Map.of(
                "api_name", field.get("api_name"),
                "field_label", field.get("field_label"),
                "data_type", field.get("data_type"),
                "required", field.get("required")
        )).toList());
        return item;
    }

    private String labelize(String value) {
        return value.replaceAll("([a-z])([A-Z])", "$1 $2");
    }

    private SmtpSettingsDto toDto(CrmSmtpSettings settings) {
        boolean configured = StringUtils.hasText(settings.getHost())
                && settings.getPort() != null
                && StringUtils.hasText(settings.getFromEmail());
        return new SmtpSettingsDto(
                configured,
                settings.isEnabled(),
                defaultText(settings.getHost()),
                settings.getPort(),
                defaultText(settings.getUsername()),
                StringUtils.hasText(settings.getPassword()),
                defaultText(settings.getFromEmail()),
                defaultText(settings.getFromName()),
                defaultText(settings.getReplyToEmail()),
                defaultText(settings.getSecurityMode(), "STARTTLS")
        );
    }

    private String normalizeSecurityMode(String value) {
        String normalized = defaultText(value, "STARTTLS").toUpperCase();
        if (!List.of("NONE", "STARTTLS", "SSL").contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Security mode must be NONE, STARTTLS, or SSL");
        }
        return normalized;
    }

    private void requireAdmin() {
        CrmUserDetails user = currentUser();
        if (!"Administrator".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access required");
        }
    }

    private CrmUserDetails currentUser() {
        return users.findByEmail(currentUserEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated"));
    }

    private String currentUserEmail() {
        String email = request.getHeader("X-CRM-USER");
        return StringUtils.hasText(email) ? email : "admin@kirancrm.local";
    }

    private String clean(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private String defaultText(String value) {
        return defaultText(value, "");
    }

    private String defaultText(String value, String fallback) {
        return StringUtils.hasText(value) ? value : fallback;
    }

    public record SaveCustomViewRequest(
            String name,
            String filterField,
            String filterOperator,
            String filterValue,
            String relatedFilter,
            String criteriaExpression,
            String sortBy,
            String sortOrder,
            Integer perPage,
            List<String> visibleColumns
    ) {
    }
}
