package com.kirancrm.api;

import com.kirancrm.common.ApiEnvelope;
import com.kirancrm.common.MutationEnvelope;
import com.kirancrm.common.PageInfo;
import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmAccountDetails;
import com.kirancrm.domain.CrmAttachmentDetails;
import com.kirancrm.domain.CrmCallDetails;
import com.kirancrm.domain.CrmCampaignDetails;
import com.kirancrm.domain.CrmContactDetails;
import com.kirancrm.domain.CrmDealDetails;
import com.kirancrm.domain.CrmLeadDetails;
import com.kirancrm.domain.CrmMailDetails;
import com.kirancrm.domain.CrmMeetingDetails;
import com.kirancrm.domain.CrmNoteDetails;
import com.kirancrm.domain.CrmTaskDetails;
import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmAccountDetailsRepository;
import com.kirancrm.repository.CrmAttachmentDetailsRepository;
import com.kirancrm.repository.CrmCallDetailsRepository;
import com.kirancrm.repository.CrmCampaignDetailsRepository;
import com.kirancrm.repository.CrmContactDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import com.kirancrm.repository.CrmMailDetailsRepository;
import com.kirancrm.repository.CrmMeetingDetailsRepository;
import com.kirancrm.repository.CrmNoteDetailsRepository;
import com.kirancrm.repository.CrmTaskDetailsRepository;
import com.kirancrm.repository.CrmUserDetailsRepository;
import com.kirancrm.service.SmtpDeliveryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/crm/v1")
@Transactional(readOnly = true)
public class ModuleController {
    private static final Pattern COQL_PATTERN = Pattern.compile(
            "(?i)^select\\s+(.+?)\\s+from\\s+(\\w+)(?:\\s+where\\s+(.+?))?(?:\\s+limit\\s+(\\d+))?\\s*$"
    );

    private final CrmLeadDetailsRepository leads;
    private final CrmAccountDetailsRepository accounts;
    private final CrmContactDetailsRepository contacts;
    private final CrmDealDetailsRepository deals;
    private final CrmTaskDetailsRepository tasks;
    private final CrmCallDetailsRepository calls;
    private final CrmMeetingDetailsRepository meetings;
    private final CrmCampaignDetailsRepository campaigns;
    private final CrmNoteDetailsRepository notes;
    private final CrmAttachmentDetailsRepository attachments;
    private final CrmMailDetailsRepository mailDetails;
    private final CrmUserDetailsRepository users;
    private final SmtpDeliveryService smtpDelivery;
    private final HttpServletRequest request;

    public ModuleController(
            CrmLeadDetailsRepository leads,
            CrmAccountDetailsRepository accounts,
            CrmContactDetailsRepository contacts,
            CrmDealDetailsRepository deals,
            CrmTaskDetailsRepository tasks,
            CrmCallDetailsRepository calls,
            CrmMeetingDetailsRepository meetings,
            CrmCampaignDetailsRepository campaigns,
            CrmNoteDetailsRepository notes,
            CrmAttachmentDetailsRepository attachments,
            CrmMailDetailsRepository mailDetails,
            CrmUserDetailsRepository users,
            SmtpDeliveryService smtpDelivery,
            HttpServletRequest request
    ) {
        this.leads = leads;
        this.accounts = accounts;
        this.contacts = contacts;
        this.deals = deals;
        this.tasks = tasks;
        this.calls = calls;
        this.meetings = meetings;
        this.campaigns = campaigns;
        this.notes = notes;
        this.attachments = attachments;
        this.mailDetails = mailDetails;
        this.users = users;
        this.smtpDelivery = smtpDelivery;
        this.request = request;
    }

    @GetMapping("/{moduleApiName}")
    public ApiEnvelope<Map<String, Object>> list(
            @PathVariable String moduleApiName,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "25") int per_page,
            @RequestParam(defaultValue = "Created_Time") String sort_by,
            @RequestParam(defaultValue = "desc") String sort_order,
            @RequestParam(defaultValue = "") String view,
            @RequestParam(defaultValue = "") String cvid,
            @RequestParam(defaultValue = "") String filter_field,
            @RequestParam(defaultValue = "") String filter_value,
            @RequestParam(defaultValue = "contains") String filter_operator,
            @RequestParam(defaultValue = "") String related_filter,
            @RequestParam(defaultValue = "") String criteria,
            @RequestParam(defaultValue = "") String fields
    ) {
        int safePage = Math.max(page, 1);
        int safePerPage = Math.max(1, Math.min(per_page, 100));
        Sort.Direction direction = "asc".equalsIgnoreCase(sort_order) ? Sort.Direction.ASC : Sort.Direction.DESC;
        PageRequest pageRequest = PageRequest.of(safePage - 1, safePerPage, Sort.by(direction, sortPath(moduleApiName, sort_by)));
        Specification<?> spec = listSpec(moduleApiName, effectiveView(moduleApiName, view, cvid), filter_field, filter_value, filter_operator, related_filter, criteria, currentOwnerEmail());

        return switch (moduleApiName) {
            case "Leads" -> listPage(leads, typedSpec(spec), pageRequest, RecordMapper::lead, fields);
            case "Accounts" -> listPage(accounts, typedSpec(spec), pageRequest, RecordMapper::account, fields);
            case "Contacts" -> listPage(contacts, typedSpec(spec), pageRequest, RecordMapper::contact, fields);
            case "Deals" -> listPage(deals, typedSpec(spec), pageRequest, RecordMapper::deal, fields);
            case "Tasks" -> listPage(tasks, typedSpec(spec), pageRequest, RecordMapper::task, fields);
            case "Calls" -> listPage(calls, typedSpec(spec), pageRequest, RecordMapper::call, fields);
            case "Meetings" -> listPage(meetings, typedSpec(spec), pageRequest, RecordMapper::meeting, fields);
            case "Campaigns" -> listPage(campaigns, typedSpec(spec), pageRequest, RecordMapper::campaign, fields);
            default -> ApiEnvelope.of(List.of(), PageInfo.of(safePage, safePerPage, 0, false));
        };
    }

    private <T> ApiEnvelope<Map<String, Object>> listPage(
            JpaSpecificationExecutor<T> repository,
            Specification<T> spec,
            PageRequest pageRequest,
            Function<T, Map<String, Object>> mapper,
            String fields
    ) {
        Page<T> result = repository.findAll(spec, pageRequest);
        return ApiEnvelope.of(
                result.map(mapper).map(record -> projectFields(record, fields)).toList(),
                PageInfo.of(result.getNumber() + 1, result.getSize(), result.getTotalElements(), result.hasNext())
        );
    }

    @GetMapping("/{moduleApiName}/search")
    public ApiEnvelope<Map<String, Object>> search(
            @PathVariable String moduleApiName,
            @RequestParam(defaultValue = "") String criteria,
            @RequestParam(defaultValue = "") String email,
            @RequestParam(defaultValue = "") String phone,
            @RequestParam(defaultValue = "") String word,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "25") int per_page,
            @RequestParam(defaultValue = "") String fields
    ) {
        int safePage = Math.max(page, 1);
        int safePerPage = Math.max(1, Math.min(per_page, 100));
        PageRequest pageRequest = PageRequest.of(safePage - 1, safePerPage, Sort.by(Sort.Direction.DESC, "createdAt"));
        Specification<?> spec = searchSpec(moduleApiName, criteria, email, phone, word);
        return switch (moduleApiName) {
            case "Leads" -> listPage(leads, typedSpec(spec), pageRequest, RecordMapper::lead, fields);
            case "Accounts" -> listPage(accounts, typedSpec(spec), pageRequest, RecordMapper::account, fields);
            case "Contacts" -> listPage(contacts, typedSpec(spec), pageRequest, RecordMapper::contact, fields);
            case "Deals" -> listPage(deals, typedSpec(spec), pageRequest, RecordMapper::deal, fields);
            case "Tasks" -> listPage(tasks, typedSpec(spec), pageRequest, RecordMapper::task, fields);
            case "Calls" -> listPage(calls, typedSpec(spec), pageRequest, RecordMapper::call, fields);
            case "Meetings" -> listPage(meetings, typedSpec(spec), pageRequest, RecordMapper::meeting, fields);
            case "Campaigns" -> listPage(campaigns, typedSpec(spec), pageRequest, RecordMapper::campaign, fields);
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found");
        };
    }

    @PostMapping("/coql")
    public ApiEnvelope<Map<String, Object>> coql(@RequestBody Map<String, String> request) {
        String selectQuery = clean(request.get("select_query"));
        if (selectQuery == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "select_query is required");
        }
        Matcher matcher = COQL_PATTERN.matcher(selectQuery);
        if (!matcher.matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Query must use select fields from Module [where condition] [limit n]");
        }
        String fields = matcher.group(1).trim();
        String moduleApiName = matcher.group(2).trim();
        String where = matcher.group(3) == null ? "" : matcher.group(3).trim();
        int limit = matcher.group(4) == null ? 25 : Math.max(1, Math.min(Integer.parseInt(matcher.group(4)), 100));
        String projectedFields = "*".equals(fields) ? "" : fields;
        PageRequest pageRequest = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        Specification<?> spec = coqlSpec(moduleApiName, where);

        return switch (moduleApiName) {
            case "Leads" -> listPage(leads, typedSpec(spec), pageRequest, RecordMapper::lead, projectedFields);
            case "Accounts" -> listPage(accounts, typedSpec(spec), pageRequest, RecordMapper::account, projectedFields);
            case "Contacts" -> listPage(contacts, typedSpec(spec), pageRequest, RecordMapper::contact, projectedFields);
            case "Deals" -> listPage(deals, typedSpec(spec), pageRequest, RecordMapper::deal, projectedFields);
            case "Tasks" -> listPage(tasks, typedSpec(spec), pageRequest, RecordMapper::task, projectedFields);
            case "Calls" -> listPage(calls, typedSpec(spec), pageRequest, RecordMapper::call, projectedFields);
            case "Meetings" -> listPage(meetings, typedSpec(spec), pageRequest, RecordMapper::meeting, projectedFields);
            case "Campaigns" -> listPage(campaigns, typedSpec(spec), pageRequest, RecordMapper::campaign, projectedFields);
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found");
        };
    }

    @GetMapping("/{moduleApiName}/actions/count")
    public Map<String, Object> count(
            @PathVariable String moduleApiName,
            @RequestParam(defaultValue = "") String view,
            @RequestParam(defaultValue = "") String cvid,
            @RequestParam(defaultValue = "") String filter_field,
            @RequestParam(defaultValue = "") String filter_value,
            @RequestParam(defaultValue = "contains") String filter_operator,
            @RequestParam(defaultValue = "") String related_filter,
            @RequestParam(defaultValue = "") String criteria
    ) {
        Specification<?> spec = listSpec(moduleApiName, effectiveView(moduleApiName, view, cvid), filter_field, filter_value, filter_operator, related_filter, criteria, currentOwnerEmail());
        long count = switch (moduleApiName) {
            case "Leads" -> leads.count(typedSpec(spec));
            case "Accounts" -> accounts.count(typedSpec(spec));
            case "Contacts" -> contacts.count(typedSpec(spec));
            case "Deals" -> deals.count(typedSpec(spec));
            case "Tasks" -> tasks.count(typedSpec(spec));
            case "Calls" -> calls.count(typedSpec(spec));
            case "Meetings" -> meetings.count(typedSpec(spec));
            case "Campaigns" -> campaigns.count(typedSpec(spec));
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Module not found");
        };
        return Map.of("counts", List.of(Map.of(
                "module", Map.of("api_name", moduleApiName, "id", moduleApiName),
                "count", count
        )));
    }

    @SuppressWarnings("unchecked")
    private <T> Specification<T> typedSpec(Specification<?> spec) {
        return (Specification<T>) spec;
    }

    private Specification<?> listSpec(String moduleApiName, String view, String filterField, String filterValue, String filterOperator, String relatedFilter, String criteria, String currentOwnerEmail) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            String normalizedView = clean(view);
            if (normalizedView != null) {
                switch (normalizedView) {
                    case "My Leads", "My Accounts", "My Contacts", "My Deals", "My Tasks", "My Calls", "My Meetings", "My Campaigns" ->
                            predicates.add(cb.equal(path(root, "owner.email").as(String.class), currentOwnerEmail));
                    case "Converted Leads" -> predicates.add(cb.isTrue(root.get("converted")));
                    case "Open Leads" -> predicates.add(cb.isFalse(root.get("converted")));
                    case "Open Deals" -> predicates.add(root.get("stage").in(List.of("Qualification", "Needs Analysis", "Value Proposition", "Negotiation")));
                    case "Won Deals" -> predicates.add(cb.equal(root.get("stage"), "Closed Won"));
                    case "Open Tasks" -> predicates.add(cb.notEqual(root.get("status"), "Completed"));
                    case "Completed Tasks" -> predicates.add(cb.equal(root.get("status"), "Completed"));
                    case "Active Campaigns" -> predicates.add(cb.equal(root.get("status"), "Active"));
                    default -> {
                    }
                }
            }

            String fieldPath = filterPath(moduleApiName, filterField);
            String value = clean(filterValue);
            if (fieldPath != null) {
                Predicate fieldPredicate = fieldFilterPredicate(root, cb, fieldPath, filterOperator, value);
                if (fieldPredicate != null) {
                    predicates.add(fieldPredicate);
                }
            }

            Predicate relatedPredicate = relatedFilterPredicate(moduleApiName, clean(relatedFilter), root, query, cb);
            if (relatedPredicate != null) {
                predicates.add(relatedPredicate);
            }

            String cleanCriteria = clean(criteria);
            if (cleanCriteria != null) {
                predicates.add(criteriaExpressionPredicate(moduleApiName, cleanCriteria, root, cb));
            }

            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    private Predicate fieldFilterPredicate(Root<?> root, jakarta.persistence.criteria.CriteriaBuilder cb, String fieldPath, String filterOperator, String value) {
        String operator = defaultText(filterOperator, "contains").toLowerCase(Locale.ROOT).replace("-", "_").replace(" ", "_");
        jakarta.persistence.criteria.Expression<String> expression = cb.lower(path(root, fieldPath).as(String.class));
        return switch (operator) {
            case "equals", "equal", "eq" -> value == null ? null : cb.equal(expression, value.toLowerCase(Locale.ROOT));
            case "not_equal", "not_equals", "neq" -> value == null ? null : cb.notEqual(expression, value.toLowerCase(Locale.ROOT));
            case "starts_with", "startswith" -> value == null ? null : cb.like(expression, value.toLowerCase(Locale.ROOT) + "%");
            case "is_empty", "empty" -> cb.or(cb.isNull(path(root, fieldPath)), cb.equal(expression, ""));
            case "is_not_empty", "not_empty" -> cb.and(cb.isNotNull(path(root, fieldPath)), cb.notEqual(expression, ""));
            case "contains", "" -> value == null ? null : cb.like(expression, "%" + value.toLowerCase(Locale.ROOT) + "%");
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "filter_operator must be contains, equals, not_equal, starts_with, is_empty, or is_not_empty");
        };
    }

    private String effectiveView(String moduleApiName, String view, String cvid) {
        String cleanedView = clean(view);
        if (cleanedView != null) {
            return cleanedView;
        }
        String cleanedCvid = clean(cvid);
        if (cleanedCvid == null) {
            return "";
        }
        String prefix = moduleApiName + ".";
        if (cleanedCvid.startsWith(prefix)) {
            return cleanedCvid.substring(prefix.length()).replace("_", " ");
        }
        return cleanedCvid.replace("_", " ");
    }

    private Predicate relatedFilterPredicate(String moduleApiName, String relatedFilter, Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        if (relatedFilter == null || "All".equals(relatedFilter)) {
            return null;
        }
        RelatedModule relatedModule = relatedModule(moduleApiName);
        return switch (relatedFilter) {
            case "Has Notes" -> relatedModule == null ? null : existsNote(root, query, cb, relatedModule);
            case "Has Open Activities" -> relatedModule == null ? null : cb.or(
                    existsTask(root, query, cb, relatedModule, true),
                    existsCall(root, query, cb, relatedModule),
                    existsMeeting(root, query, cb, relatedModule)
            );
            case "Has Contacts" -> switch (moduleApiName) {
                case "Accounts" -> existsContactForAccount(root, query, cb);
                case "Deals" -> cb.isNotNull(root.get("contact"));
                case "Campaigns" -> existsContactForCampaign(root, query, cb);
                default -> null;
            };
            case "Has Deals" -> switch (moduleApiName) {
                case "Accounts" -> existsDealForAccount(root, query, cb);
                case "Contacts" -> existsDealForContact(root, query, cb);
                case "Campaigns" -> existsDealForCampaign(root, query, cb);
                default -> null;
            };
            case "Has Member Accounts" -> "Accounts".equals(moduleApiName) ? existsMemberAccount(root, query, cb) : null;
            case "Has Reporting Contacts" -> "Contacts".equals(moduleApiName) ? existsReportingContact(root, query, cb) : null;
            case "Has Competitors" -> "Deals".equals(moduleApiName) ? root.get("stage").in(List.of("Proposal/Price Quote", "Negotiation", "Closed Lost")) : null;
            case "Has Campaigns" -> existsCampaignContext(moduleApiName, root, query, cb);
            case "Has Leads" -> "Campaigns".equals(moduleApiName) ? existsLeadForCampaign(root, query, cb) : null;
            default -> null;
        };
    }

    private RelatedModule relatedModule(String moduleApiName) {
        return switch (moduleApiName) {
            case "Leads" -> RelatedModule.Leads;
            case "Accounts" -> RelatedModule.Accounts;
            case "Contacts" -> RelatedModule.Contacts;
            case "Deals" -> RelatedModule.Deals;
            case "Campaigns" -> RelatedModule.Campaigns;
            default -> null;
        };
    }

    private Predicate existsNote(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb, RelatedModule relatedModule) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmNoteDetails> note = subquery.from(CrmNoteDetails.class);
        subquery.select(note.get("id")).where(
                cb.equal(note.get("relatedModule"), relatedModule),
                cb.equal(note.get("relatedRecordId"), root.get("id"))
        );
        return cb.exists(subquery);
    }

    private Predicate existsTask(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb, RelatedModule relatedModule, boolean openOnly) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmTaskDetails> task = subquery.from(CrmTaskDetails.class);
        List<Predicate> predicates = new ArrayList<>();
        predicates.add(cb.equal(task.get("relatedModule"), relatedModule));
        predicates.add(cb.equal(task.get("relatedRecordId"), root.get("id")));
        if (openOnly) {
            predicates.add(cb.notEqual(task.get("status"), "Completed"));
        }
        subquery.select(task.get("id")).where(predicates.toArray(Predicate[]::new));
        return cb.exists(subquery);
    }

    private Predicate existsCall(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb, RelatedModule relatedModule) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmCallDetails> call = subquery.from(CrmCallDetails.class);
        subquery.select(call.get("id")).where(
                cb.equal(call.get("relatedModule"), relatedModule),
                cb.equal(call.get("relatedRecordId"), root.get("id"))
        );
        return cb.exists(subquery);
    }

    private Predicate existsMeeting(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb, RelatedModule relatedModule) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmMeetingDetails> meeting = subquery.from(CrmMeetingDetails.class);
        subquery.select(meeting.get("id")).where(
                cb.equal(meeting.get("relatedModule"), relatedModule),
                cb.equal(meeting.get("relatedRecordId"), root.get("id"))
        );
        return cb.exists(subquery);
    }

    private Predicate existsContactForAccount(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmContactDetails> contact = subquery.from(CrmContactDetails.class);
        subquery.select(contact.get("id")).where(cb.equal(contact.get("account").get("id"), root.get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsDealForAccount(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmDealDetails> deal = subquery.from(CrmDealDetails.class);
        subquery.select(deal.get("id")).where(cb.equal(deal.get("account").get("id"), root.get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsDealForContact(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmDealDetails> deal = subquery.from(CrmDealDetails.class);
        subquery.select(deal.get("id")).where(cb.equal(deal.get("contact").get("id"), root.get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsMemberAccount(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmAccountDetails> account = subquery.from(CrmAccountDetails.class);
        subquery.select(account.get("id")).where(cb.equal(account.get("parentAccount").get("id"), root.get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsReportingContact(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmContactDetails> contact = subquery.from(CrmContactDetails.class);
        subquery.select(contact.get("id")).where(cb.equal(contact.get("reportsToContact").get("id"), root.get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsCampaignContext(String moduleApiName, Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        return switch (moduleApiName) {
            case "Leads" -> cb.isNotNull(root.get("leadSource"));
            case "Deals" -> cb.isNotNull(root.get("campaignSource"));
            case "Accounts", "Contacts" -> existsCampaignWithSameOwner(root, query, cb);
            default -> null;
        };
    }

    private Predicate existsLeadForCampaign(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmLeadDetails> lead = subquery.from(CrmLeadDetails.class);
        subquery.select(lead.get("id")).where(cb.equal(cb.lower(lead.get("leadSource").as(String.class)), cb.lower(root.get("name").as(String.class))));
        return cb.exists(subquery);
    }

    private Predicate existsContactForCampaign(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmContactDetails> contact = subquery.from(CrmContactDetails.class);
        subquery.select(contact.get("id")).where(cb.equal(contact.get("owner").get("id"), root.get("owner").get("id")));
        return cb.exists(subquery);
    }

    private Predicate existsDealForCampaign(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmDealDetails> deal = subquery.from(CrmDealDetails.class);
        subquery.select(deal.get("id")).where(cb.equal(cb.lower(deal.get("campaignSource").as(String.class)), cb.lower(root.get("name").as(String.class))));
        return cb.exists(subquery);
    }

    private Predicate existsCampaignWithSameOwner(Root<?> root, jakarta.persistence.criteria.CriteriaQuery<?> query, jakarta.persistence.criteria.CriteriaBuilder cb) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<CrmCampaignDetails> campaign = subquery.from(CrmCampaignDetails.class);
        subquery.select(campaign.get("id")).where(cb.equal(campaign.get("owner").get("id"), root.get("owner").get("id")));
        return cb.exists(subquery);
    }

    private Specification<?> searchSpec(String moduleApiName, String criteria, String email, String phone, String word) {
        String cleanCriteria = clean(criteria);
        if (cleanCriteria != null) {
            return criteriaSpec(moduleApiName, cleanCriteria);
        }
        String cleanEmail = clean(email);
        if (cleanEmail != null) {
            return exactFieldSpec(moduleApiName, "Email", cleanEmail);
        }
        String cleanPhone = clean(phone);
        if (cleanPhone != null) {
            return (root, query, cb) -> {
                List<Predicate> predicates = searchFields(moduleApiName, "phone").stream()
                        .map(field -> cb.equal(cb.lower(path(root, field).as(String.class)), cleanPhone.toLowerCase(Locale.ROOT)))
                        .toList();
                return predicates.isEmpty() ? cb.disjunction() : cb.or(predicates.toArray(Predicate[]::new));
            };
        }
        String cleanWord = clean(word);
        if (cleanWord != null) {
            return wordSpec(moduleApiName, cleanWord);
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Search requires criteria, email, phone, or word");
    }

    private Specification<?> coqlSpec(String moduleApiName, String where) {
        String cleaned = clean(where);
        if (cleaned == null) {
            return (root, query, cb) -> cb.conjunction();
        }
        String normalized = cleaned;
        if (normalized.startsWith("(") && normalized.endsWith(")")) {
            normalized = normalized.substring(1, normalized.length() - 1).trim();
        }
        String lower = normalized.toLowerCase(Locale.ROOT);
        if (lower.endsWith(" is not null")) {
            String field = normalized.substring(0, normalized.length() - " is not null".length()).trim();
            String fieldPath = requireFilterPath(moduleApiName, field);
            return (root, query, cb) -> cb.isNotNull(path(root, fieldPath));
        }
        if (lower.endsWith(" is null")) {
            String field = normalized.substring(0, normalized.length() - " is null".length()).trim();
            String fieldPath = requireFilterPath(moduleApiName, field);
            return (root, query, cb) -> cb.isNull(path(root, fieldPath));
        }
        String[] operators = {">=", "<=", "!=", "=", " contains "};
        for (String operator : operators) {
            int index = " contains ".equals(operator) ? lower.indexOf(operator) : normalized.indexOf(operator);
            if (index > 0) {
                String field = normalized.substring(0, index).trim();
                String value = stripQuotes(normalized.substring(index + operator.length()).trim());
                String fieldPath = requireFilterPath(moduleApiName, field);
                return (root, query, cb) -> switch (operator) {
                    case "=" -> cb.equal(cb.lower(path(root, fieldPath).as(String.class)), value.toLowerCase(Locale.ROOT));
                    case "!=" -> cb.notEqual(cb.lower(path(root, fieldPath).as(String.class)), value.toLowerCase(Locale.ROOT));
                    case " contains " -> cb.like(cb.lower(path(root, fieldPath).as(String.class)), "%" + value.toLowerCase(Locale.ROOT) + "%");
                    case ">=" -> cb.greaterThanOrEqualTo(path(root, fieldPath).as(String.class), value);
                    case "<=" -> cb.lessThanOrEqualTo(path(root, fieldPath).as(String.class), value);
                    default -> cb.conjunction();
                };
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "COQL where supports =, !=, contains, >=, <=, is null, and is not null");
    }

    private String requireFilterPath(String moduleApiName, String apiField) {
        String fieldPath = filterPath(moduleApiName, apiField);
        if (fieldPath == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field is not queryable: " + apiField);
        }
        return fieldPath;
    }

    private String stripQuotes(String value) {
        String cleaned = value.trim();
        if ((cleaned.startsWith("'") && cleaned.endsWith("'")) || (cleaned.startsWith("\"") && cleaned.endsWith("\""))) {
            return cleaned.substring(1, cleaned.length() - 1);
        }
        return cleaned;
    }

    private Specification<?> criteriaSpec(String moduleApiName, String criteria) {
        return (root, query, cb) -> criteriaExpressionPredicate(moduleApiName, criteria, root, cb);
    }

    private Predicate criteriaExpressionPredicate(String moduleApiName, String criteria, Root<?> root, jakarta.persistence.criteria.CriteriaBuilder cb) {
        String joiner = criteria.matches("(?is).*\\s+or\\s+.*") ? "or" : "and";
        List<String> clauses = Arrays.stream(criteria.trim().split("(?i)\\s+" + joiner + "\\s+"))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .toList();
        if (clauses.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Criteria must use (Field:operator:value)");
        }
        List<Predicate> predicates = clauses.stream()
                .map(clause -> criteriaPredicate(moduleApiName, clause, root, cb))
                .toList();
        return "or".equals(joiner) ? cb.or(predicates.toArray(Predicate[]::new)) : cb.and(predicates.toArray(Predicate[]::new));
    }

    private Predicate criteriaPredicate(String moduleApiName, String clause, Root<?> root, jakarta.persistence.criteria.CriteriaBuilder cb) {
        String normalized = clause.trim();
        if (normalized.startsWith("(") && normalized.endsWith(")")) {
            normalized = normalized.substring(1, normalized.length() - 1).trim();
        }
        String[] parts = normalized.split(":", 3);
        if (parts.length < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Criteria must use (Field:operator:value)");
        }
        String fieldPath = filterPath(moduleApiName, parts[0].trim());
        if (fieldPath == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Criteria field is not searchable");
        }
        String operator = parts[1].trim();
        String value = parts.length == 3 ? stripQuotes(parts[2].trim()) : "";
        Predicate predicate = fieldFilterPredicate(root, cb, fieldPath, operator, value);
        if (predicate == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Criteria value is required");
        }
        return predicate;
    }

    private Specification<?> exactFieldSpec(String moduleApiName, String apiField, String value) {
        String fieldPath = filterPath(moduleApiName, apiField);
        if (fieldPath == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, apiField + " search is not supported for this module");
        }
        return (root, query, cb) -> cb.equal(cb.lower(path(root, fieldPath).as(String.class)), value.toLowerCase(Locale.ROOT));
    }

    private Specification<?> wordSpec(String moduleApiName, String word) {
        String normalized = word.toLowerCase(Locale.ROOT);
        List<String> fields = searchFields(moduleApiName, "word");
        return (root, query, cb) -> {
            List<Predicate> predicates = fields.stream()
                    .map(field -> cb.like(cb.lower(path(root, field).as(String.class)), "%" + normalized + "%"))
                    .toList();
            return predicates.isEmpty() ? cb.disjunction() : cb.or(predicates.toArray(Predicate[]::new));
        };
    }

    private List<String> searchFields(String moduleApiName, String mode) {
        if ("phone".equals(mode)) {
            return switch (moduleApiName) {
                case "Leads", "Contacts" -> List.of("phone", "mobile");
                case "Accounts" -> List.of("phone");
                default -> List.of();
            };
        }
        return switch (moduleApiName) {
            case "Leads" -> List.of("firstName", "lastName", "company", "email", "phone", "mobile");
            case "Contacts" -> List.of("firstName", "lastName", "email", "phone", "mobile", "title", "department");
            case "Accounts" -> List.of("name", "phone", "website", "industry", "billingCity");
            case "Deals" -> List.of("name", "stage", "type", "nextStep");
            case "Tasks", "Calls" -> List.of("subject", "status");
            case "Meetings" -> List.of("title", "location");
            case "Campaigns" -> List.of("name", "type", "status");
            default -> List.of();
        };
    }

    private String sortPath(String moduleApiName, String apiField) {
        String path = filterPath(moduleApiName, apiField);
        return path == null ? "createdAt" : path;
    }

    private String filterPath(String moduleApiName, String apiField) {
        return switch (moduleApiName) {
            case "Leads" -> switch (apiField) {
                case "Lead_Name" -> "lastName";
                case "First_Name" -> "firstName";
                case "Last_Name" -> "lastName";
                case "Company" -> "company";
                case "Email" -> "email";
                case "Phone" -> "phone";
                case "Mobile" -> "mobile";
                case "Title" -> "title";
                case "Fax" -> "fax";
                case "Website" -> "website";
                case "Industry" -> "industry";
                case "City" -> "city";
                case "State" -> "state";
                case "Country" -> "country";
                case "Rating" -> "rating";
                case "Annual_Revenue" -> "annualRevenue";
                case "Number_of_Employees" -> "numberOfEmployees";
                case "Lead_Source" -> "leadSource";
                case "Lead_Status" -> "leadStatus";
                case "Converted" -> "converted";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Accounts" -> switch (apiField) {
                case "Account_Name" -> "name";
                case "Account_Type" -> "accountType";
                case "Parent_Account" -> "parentAccount.name";
                case "Account_Number" -> "accountNumber";
                case "Account_Site" -> "accountSite";
                case "Industry" -> "industry";
                case "Website" -> "website";
                case "Phone" -> "phone";
                case "Annual_Revenue" -> "annualRevenue";
                case "Employees" -> "employees";
                case "Fax" -> "fax";
                case "Ownership" -> "ownership";
                case "Rating" -> "rating";
                case "SIC_Code" -> "sicCode";
                case "Ticker_Symbol" -> "tickerSymbol";
                case "Billing_City" -> "billingCity";
                case "Billing_State" -> "billingState";
                case "Billing_Country" -> "billingCountry";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Contacts" -> switch (apiField) {
                case "Contact_Name" -> "lastName";
                case "First_Name" -> "firstName";
                case "Last_Name" -> "lastName";
                case "Account_Name" -> "account.name";
                case "Email" -> "email";
                case "Phone" -> "phone";
                case "Mobile" -> "mobile";
                case "Title" -> "title";
                case "Department" -> "department";
                case "Reports_To" -> "reportsToContact.lastName";
                case "Lead_Source" -> "leadSource";
                case "Assistant" -> "assistant";
                case "Assistant_Phone" -> "assistantPhone";
                case "Home_Phone" -> "homePhone";
                case "Other_Phone" -> "otherPhone";
                case "Fax" -> "fax";
                case "Secondary_Email" -> "secondaryEmail";
                case "Mailing_City" -> "mailingCity";
                case "Mailing_State" -> "mailingState";
                case "Mailing_Country" -> "mailingCountry";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Deals" -> switch (apiField) {
                case "Deal_Name" -> "name";
                case "Account_Name" -> "account.name";
                case "Contact_Name" -> "contact.lastName";
                case "Amount" -> "amount";
                case "Stage" -> "stage";
                case "Probability" -> "probability";
                case "Expected_Revenue" -> "expectedRevenue";
                case "Closing_Date" -> "closingDate";
                case "Type" -> "type";
                case "Next_Step" -> "nextStep";
                case "Campaign_Source" -> "campaignSource";
                case "Sales_Cycle_Duration" -> "salesCycleDuration";
                case "Overall_Sales_Duration" -> "overallSalesDuration";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Tasks" -> switch (apiField) {
                case "Subject" -> "subject";
                case "Status" -> "status";
                case "Priority" -> "priority";
                case "Due_Date" -> "dueDate";
                case "Related_Module" -> "relatedModule";
                case "Related_Record_Id" -> "relatedRecordId";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Calls" -> switch (apiField) {
                case "Subject" -> "subject";
                case "Call_Type" -> "callType";
                case "Call_Start_Time" -> "callStartTime";
                case "Call_Duration" -> "callDuration";
                case "Related_Module" -> "relatedModule";
                case "Related_Record_Id" -> "relatedRecordId";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Meetings" -> switch (apiField) {
                case "Title" -> "title";
                case "Start_Time" -> "startTime";
                case "End_Time" -> "endTime";
                case "Location" -> "location";
                case "Related_Module" -> "relatedModule";
                case "Related_Record_Id" -> "relatedRecordId";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            case "Campaigns" -> switch (apiField) {
                case "Campaign_Name" -> "name";
                case "Type" -> "type";
                case "Status" -> "status";
                case "Start_Date" -> "startDate";
                case "End_Date" -> "endDate";
                case "Budgeted_Cost" -> "budgetedCost";
                case "Actual_Cost" -> "actualCost";
                case "Expected_Revenue" -> "expectedRevenue";
                case "Owner" -> "owner.name";
                case "Created_Time" -> "createdAt";
                case "Modified_Time" -> "updatedAt";
                default -> null;
            };
            default -> null;
        };
    }

    private Path<?> path(Root<?> root, String path) {
        Path<?> current = root;
        for (String part : path.split("\\.")) {
            current = current.get(part);
        }
        return current;
    }

    @PostMapping("/Leads")
    @Transactional
    public MutationEnvelope createLead(@Valid @RequestBody CreateLeadRequest request) {
        CrmUserDetails owner = defaultOwner();

        CrmLeadDetails lead = applyLead(new CrmLeadDetails(
                clean(request.firstName()),
                clean(request.lastName()),
                clean(request.company()),
                clean(request.email()),
                clean(request.phone()),
                owner
        ), request);

        CrmLeadDetails saved = leads.save(lead);
        return MutationEnvelope.success("Lead created successfully", saved.getId());
    }

    @PostMapping("/Accounts")
    @Transactional
    public MutationEnvelope createAccount(@Valid @RequestBody CreateAccountRequest request) {
        CrmAccountDetails account = new CrmAccountDetails(
                clean(request.accountName()),
                defaultOwner(),
                clean(request.industry()),
                clean(request.phone())
        );
        applyAccount(account, request);

        CrmAccountDetails saved = accounts.save(account);
        return MutationEnvelope.success("Account created successfully", saved.getId());
    }

    @PostMapping("/Contacts")
    @Transactional
    public MutationEnvelope createContact(@Valid @RequestBody CreateContactRequest request) {
        CrmAccountDetails account = request.accountId() == null ? null : accounts.findById(request.accountId()).orElse(null);
        CrmContactDetails contact = new CrmContactDetails(
                clean(request.firstName()),
                clean(request.lastName()),
                clean(request.email()),
                clean(request.phone()),
                defaultOwner(),
                account
        );
        applyContact(contact, request);

        CrmContactDetails saved = contacts.save(contact);
        return MutationEnvelope.success("Contact created successfully", saved.getId());
    }

    @PostMapping("/Deals")
    @Transactional
    public MutationEnvelope createDeal(@Valid @RequestBody CreateDealRequest request) {
        CrmAccountDetails account = request.accountId() == null ? null : accounts.findById(request.accountId()).orElse(null);
        CrmContactDetails contact = request.contactId() == null ? null : contacts.findById(request.contactId()).orElse(null);
        CrmDealDetails deal = new CrmDealDetails(
                clean(request.dealName()),
                request.amount(),
                defaultText(request.stage(), "Qualification"),
                request.probability() == null ? 10 : request.probability(),
                request.closingDate(),
                defaultOwner(),
                account,
                contact
        );
        applyDeal(deal, request);

        CrmDealDetails saved = deals.save(deal);
        return MutationEnvelope.success("Deal created successfully", saved.getId());
    }

    @PostMapping("/Tasks")
    @Transactional
    public MutationEnvelope createTask(@Valid @RequestBody CreateTaskRequest request) {
        CrmTaskDetails task = new CrmTaskDetails(
                clean(request.subject()),
                request.dueDate(),
                defaultText(request.status(), "Not Started"),
                defaultText(request.priority(), "Normal"),
                defaultOwner(),
                request.relatedModule(),
                request.relatedRecordId()
        );
        CrmTaskDetails saved = tasks.save(task);
        return MutationEnvelope.success("Task created successfully", saved.getId());
    }

    @PostMapping("/Calls")
    @Transactional
    public MutationEnvelope createCall(@Valid @RequestBody CreateCallRequest request) {
        CrmCallDetails call = new CrmCallDetails(
                clean(request.subject()),
                defaultText(request.callType(), "Outbound"),
                request.callStartTime(),
                clean(request.callDuration()),
                defaultOwner(),
                request.relatedModule(),
                request.relatedRecordId()
        );
        CrmCallDetails saved = calls.save(call);
        return MutationEnvelope.success("Call created successfully", saved.getId());
    }

    @PostMapping("/Meetings")
    @Transactional
    public MutationEnvelope createMeeting(@Valid @RequestBody CreateMeetingRequest request) {
        CrmMeetingDetails meeting = new CrmMeetingDetails(
                clean(request.title()),
                request.startTime(),
                request.endTime(),
                clean(request.location()),
                defaultOwner(),
                request.relatedModule(),
                request.relatedRecordId()
        );
        CrmMeetingDetails saved = meetings.save(meeting);
        return MutationEnvelope.success("Meeting created successfully", saved.getId());
    }

    @PostMapping("/Campaigns")
    @Transactional
    public MutationEnvelope createCampaign(@Valid @RequestBody CreateCampaignRequest request) {
        CrmCampaignDetails campaign = new CrmCampaignDetails(
                clean(request.campaignName()),
                clean(request.type()),
                defaultText(request.status(), "Planning"),
                request.startDate(),
                request.endDate(),
                defaultOwner()
        );
        applyCampaign(campaign, request);
        CrmCampaignDetails saved = campaigns.save(campaign);
        return MutationEnvelope.success("Campaign created successfully", saved.getId());
    }

    @PostMapping("/{moduleApiName}/{recordId}/Notes")
    @Transactional
    public MutationEnvelope createNote(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @Valid @RequestBody CreateNoteRequest request
    ) {
        RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
        CrmNoteDetails note = notes.save(new CrmNoteDetails(relatedModule, recordId, clean(request.body()), defaultOwner()));
        return MutationEnvelope.success("Note created successfully", note.getId());
    }

    @PostMapping("/{moduleApiName}/{recordId}/Attachments")
    @Transactional
    public MutationEnvelope createAttachment(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @Valid @RequestBody CreateAttachmentRequest request
    ) {
        RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
        CrmAttachmentDetails attachment = attachments.save(new CrmAttachmentDetails(
                relatedModule,
                recordId,
                clean(request.name()),
                defaultText(request.fileType(), "FILE"),
                defaultText(request.fileSize(), "New"),
                defaultOwner()
        ));
        return MutationEnvelope.success("Attachment added successfully", attachment.getId());
    }

    @PostMapping("/emails/drafts")
    @Transactional
    public MutationEnvelope saveEmailDraft(@Valid @RequestBody CreateEmailMessageRequest request) {
        CrmMailDetails message = saveEmailMessage(request, CrmMailDetails.STATUS_DRAFT);
        return MutationEnvelope.success("Email draft saved", message.getId());
    }

    @PostMapping("/emails/send")
    @Transactional
    public MutationEnvelope sendSingleEmail(@Valid @RequestBody CreateEmailMessageRequest request) {
        CrmMailDetails message = saveEmailMessage(request, CrmMailDetails.STATUS_SENDING);
        try {
            smtpDelivery.send(message);
            message.setStatus(CrmMailDetails.STATUS_SENT);
            message.setSentAt(LocalDateTime.now());
            message.setProviderStatus("SMTP delivered");
            return MutationEnvelope.success("Email sent successfully", message.getId());
        } catch (RuntimeException ex) {
            message.setStatus(CrmMailDetails.STATUS_FAILED);
            message.setProviderStatus("SMTP failed");
            message.setErrorMessage(truncate(defaultText(ex.getMessage(), "SMTP delivery failed"), 500));
            return MutationEnvelope.failure(message.getErrorMessage(), message.getId());
        }
    }

    @PostMapping("/emails/schedule")
    @Transactional
    public MutationEnvelope scheduleEmail(@Valid @RequestBody CreateEmailMessageRequest request) {
        if (request.scheduledAt() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Schedule time is required");
        }
        CrmMailDetails message = saveEmailMessage(request, CrmMailDetails.STATUS_SCHEDULED);
        message.setScheduledAt(request.scheduledAt());
        message.setProviderStatus("Queued for SMTP delivery");
        return MutationEnvelope.success("Email scheduled", message.getId());
    }

    @PostMapping("/Leads/{recordId}/actions/convert")
    @Transactional
    public LeadConversionResponse convertLead(@PathVariable Long recordId, @Valid @RequestBody ConvertLeadRequest request) {
        CrmLeadDetails lead = leads.findById(recordId).orElseThrow();
        if (lead.isConverted()) {
            return new LeadConversionResponse(lead.getId(), lead.getConvertedAccountId(), lead.getConvertedContactId(), lead.getConvertedDealId());
        }

        CrmUserDetails owner = defaultOwner();
        CrmAccountDetails account = accounts.save(new CrmAccountDetails(
                defaultText(request.accountName(), lead.getCompany()),
                owner,
                null,
                lead.getPhone()
        ));
        CrmContactDetails contact = contacts.save(new CrmContactDetails(
                lead.getFirstName(),
                lead.getLastName(),
                lead.getEmail(),
                lead.getPhone(),
                owner,
                account
        ));

        CrmDealDetails deal = null;
        if (request.createDeal()) {
            deal = deals.save(new CrmDealDetails(
                    defaultText(request.dealName(), account.getName() + " Deal"),
                    request.dealAmount(),
                    "Qualification",
                    10,
                    request.closingDate(),
                    owner,
                    account,
                    contact
            ));
        }

        lead.markConverted(account.getId(), contact.getId(), deal == null ? null : deal.getId());
        return new LeadConversionResponse(lead.getId(), account.getId(), contact.getId(), deal == null ? null : deal.getId());
    }

    @PutMapping("/Leads/{recordId}")
    @Transactional
    public MutationEnvelope updateLead(@PathVariable Long recordId, @Valid @RequestBody CreateLeadRequest request) {
        CrmLeadDetails lead = leads.findById(recordId).orElseThrow();
        applyLead(lead, request);
        return MutationEnvelope.success("Lead updated successfully", lead.getId());
    }

    @PutMapping("/Accounts/{recordId}")
    @Transactional
    public MutationEnvelope updateAccount(@PathVariable Long recordId, @Valid @RequestBody CreateAccountRequest request) {
        CrmAccountDetails account = accounts.findById(recordId).orElseThrow();
        applyAccount(account, request);
        return MutationEnvelope.success("Account updated successfully", account.getId());
    }

    @PutMapping("/Contacts/{recordId}")
    @Transactional
    public MutationEnvelope updateContact(@PathVariable Long recordId, @Valid @RequestBody CreateContactRequest request) {
        CrmContactDetails contact = contacts.findById(recordId).orElseThrow();
        applyContact(contact, request);
        return MutationEnvelope.success("Contact updated successfully", contact.getId());
    }

    @PutMapping("/Deals/{recordId}")
    @Transactional
    public MutationEnvelope updateDeal(@PathVariable Long recordId, @Valid @RequestBody CreateDealRequest request) {
        CrmDealDetails deal = deals.findById(recordId).orElseThrow();
        applyDeal(deal, request);
        return MutationEnvelope.success("Deal updated successfully", deal.getId());
    }

    @PatchMapping("/Deals/{recordId}/stage")
    @Transactional
    public MutationEnvelope updateDealStage(@PathVariable Long recordId, @Valid @RequestBody UpdateDealStageRequest request) {
        CrmDealDetails deal = deals.findById(recordId).orElseThrow();
        String stage = defaultText(request.stage(), "Qualification");
        deal.setStage(stage);
        deal.setProbability(request.probability() == null ? probabilityForStage(stage) : request.probability());
        return MutationEnvelope.success("Deal stage updated successfully", deal.getId());
    }

    @PutMapping("/Tasks/{recordId}")
    @Transactional
    public MutationEnvelope updateTask(@PathVariable Long recordId, @Valid @RequestBody CreateTaskRequest request) {
        CrmTaskDetails task = tasks.findById(recordId).orElseThrow();
        task.setSubject(clean(request.subject()));
        task.setStatus(defaultText(request.status(), "Not Started"));
        task.setPriority(defaultText(request.priority(), "Normal"));
        task.setDueDate(request.dueDate());
        task.setRelatedModule(request.relatedModule());
        task.setRelatedRecordId(request.relatedRecordId());
        return MutationEnvelope.success("Task updated successfully", task.getId());
    }

    @PutMapping("/Calls/{recordId}")
    @Transactional
    public MutationEnvelope updateCall(@PathVariable Long recordId, @Valid @RequestBody CreateCallRequest request) {
        CrmCallDetails call = calls.findById(recordId).orElseThrow();
        call.setSubject(clean(request.subject()));
        call.setCallType(defaultText(request.callType(), "Outbound"));
        call.setCallStartTime(request.callStartTime());
        call.setCallDuration(clean(request.callDuration()));
        call.setRelatedModule(request.relatedModule());
        call.setRelatedRecordId(request.relatedRecordId());
        return MutationEnvelope.success("Call updated successfully", call.getId());
    }

    @PutMapping("/Meetings/{recordId}")
    @Transactional
    public MutationEnvelope updateMeeting(@PathVariable Long recordId, @Valid @RequestBody CreateMeetingRequest request) {
        CrmMeetingDetails meeting = meetings.findById(recordId).orElseThrow();
        meeting.setTitle(clean(request.title()));
        meeting.setStartTime(request.startTime());
        meeting.setEndTime(request.endTime());
        meeting.setLocation(clean(request.location()));
        meeting.setRelatedModule(request.relatedModule());
        meeting.setRelatedRecordId(request.relatedRecordId());
        return MutationEnvelope.success("Meeting updated successfully", meeting.getId());
    }

    @PutMapping("/Campaigns/{recordId}")
    @Transactional
    public MutationEnvelope updateCampaign(@PathVariable Long recordId, @Valid @RequestBody CreateCampaignRequest request) {
        CrmCampaignDetails campaign = campaigns.findById(recordId).orElseThrow();
        applyCampaign(campaign, request);
        return MutationEnvelope.success("Campaign updated successfully", campaign.getId());
    }

    @DeleteMapping("/{moduleApiName}/{recordId}")
    @Transactional
    public MutationEnvelope delete(@PathVariable String moduleApiName, @PathVariable Long recordId) {
        requireAdmin();
        return switch (moduleApiName) {
            case "Leads" -> {
                leads.deleteById(recordId);
                yield MutationEnvelope.success("Lead deleted successfully", recordId);
            }
            case "Accounts" -> {
                accounts.deleteById(recordId);
                yield MutationEnvelope.success("Account deleted successfully", recordId);
            }
            case "Contacts" -> {
                contacts.deleteById(recordId);
                yield MutationEnvelope.success("Contact deleted successfully", recordId);
            }
            case "Deals" -> {
                deals.deleteById(recordId);
                yield MutationEnvelope.success("Deal deleted successfully", recordId);
            }
            case "Tasks" -> {
                tasks.deleteById(recordId);
                yield MutationEnvelope.success("Task deleted successfully", recordId);
            }
            case "Calls" -> {
                calls.deleteById(recordId);
                yield MutationEnvelope.success("Call deleted successfully", recordId);
            }
            case "Meetings" -> {
                meetings.deleteById(recordId);
                yield MutationEnvelope.success("Meeting deleted successfully", recordId);
            }
            case "Campaigns" -> {
                campaigns.deleteById(recordId);
                yield MutationEnvelope.success("Campaign deleted successfully", recordId);
            }
            case "Notes" -> {
                notes.deleteById(recordId);
                yield MutationEnvelope.success("Note deleted successfully", recordId);
            }
            case "Attachments" -> {
                attachments.deleteById(recordId);
                yield MutationEnvelope.success("Attachment deleted successfully", recordId);
            }
            default -> MutationEnvelope.success("No supported module deleted", recordId);
        };
    }

    @PatchMapping("/{moduleApiName}/actions/bulk")
    @Transactional
    public MutationEnvelope bulkAction(@PathVariable String moduleApiName, @Valid @RequestBody BulkActionRequest request) {
        if ("delete".equals(request.action())) {
            requireAdmin();
            return bulkDelete(moduleApiName, request.ids());
        }
        if ("status".equals(request.action())) {
            int count = bulkStatus(moduleApiName, request.ids(), defaultText(request.status(), ""));
            return MutationEnvelope.success("Bulk status updated successfully", (long) count);
        }
        if ("owner".equals(request.action())) {
            requireAdmin();
            CrmUserDetails owner = users.findByEmail(defaultText(request.ownerEmail(), "").toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Owner email was not found"));
            int count = bulkOwner(moduleApiName, request.ids(), owner);
            return MutationEnvelope.success("Bulk owner updated successfully", (long) count);
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported bulk action");
    }

    @PostMapping("/{moduleApiName}/upsert")
    @Transactional
    public MutationEnvelope upsert(@PathVariable String moduleApiName, @Valid @RequestBody UpsertRecordsRequest request) {
        List<Long> ids = request.data().stream()
                .map(row -> upsertRecord(moduleApiName, row, request.duplicateCheckFields()))
                .toList();
        return MutationEnvelope.success("Records upserted successfully", ids.isEmpty() ? null : ids.get(ids.size() - 1));
    }

    @GetMapping("/{moduleApiName}/{recordId}")
    public ApiEnvelope<Map<String, Object>> get(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @RequestParam(defaultValue = "") String fields
    ) {
        return switch (moduleApiName) {
            case "Leads" -> recordEnvelope(leads.findById(recordId).map(RecordMapper::lead).stream().toList(), fields);
            case "Accounts" -> recordEnvelope(accounts.findById(recordId).map(RecordMapper::account).stream().toList(), fields);
            case "Contacts" -> recordEnvelope(contacts.findById(recordId).map(RecordMapper::contact).stream().toList(), fields);
            case "Deals" -> recordEnvelope(deals.findById(recordId).map(RecordMapper::deal).stream().toList(), fields);
            case "Tasks" -> recordEnvelope(tasks.findById(recordId).map(RecordMapper::task).stream().toList(), fields);
            case "Calls" -> recordEnvelope(calls.findById(recordId).map(RecordMapper::call).stream().toList(), fields);
            case "Meetings" -> recordEnvelope(meetings.findById(recordId).map(RecordMapper::meeting).stream().toList(), fields);
            case "Campaigns" -> recordEnvelope(campaigns.findById(recordId).map(RecordMapper::campaign).stream().toList(), fields);
            default -> ApiEnvelope.of(List.of(), PageInfo.of(1, 1, 0, false));
        };
    }

    private ApiEnvelope<Map<String, Object>> recordEnvelope(List<Map<String, Object>> data, String fields) {
        List<Map<String, Object>> projected = data.stream()
                .map(record -> projectFields(record, fields))
                .toList();
        return ApiEnvelope.of(projected, PageInfo.of(1, 1, data.size(), false));
    }

    @GetMapping("/{moduleApiName}/{recordId}/actions/get_related_records_count")
    public Map<String, Object> relatedRecordCount(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @RequestParam(name = "related_list", required = false) String relatedListApiName
    ) {
        if (relatedListApiName != null && !relatedListApiName.isBlank()) {
            List<Map<String, Object>> data = relatedRecords(moduleApiName, recordId, relatedListApiName);
            return Map.of("counts", List.of(relatedCount(relatedListApiName, data.size())));
        }

        List<Map<String, Object>> counts = supportedRelatedLists(moduleApiName).stream()
                .map(name -> relatedCount(name, relatedRecords(moduleApiName, recordId, name).size()))
                .toList();
        return Map.of("counts", counts);
    }

    @GetMapping("/{moduleApiName}/{recordId}/{relatedListApiName}")
    public ApiEnvelope<Map<String, Object>> related(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @PathVariable String relatedListApiName,
            @RequestParam(defaultValue = "") String fields
    ) {
        List<Map<String, Object>> data = relatedRecords(moduleApiName, recordId, relatedListApiName).stream()
                .map(record -> projectFields(record, fields))
                .toList();
        return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
    }

    private Map<String, Object> projectFields(Map<String, Object> record, String fields) {
        List<String> requestedFields = requestedFields(fields);
        if (requestedFields.isEmpty()) {
            return record;
        }
        Map<String, Object> projected = new LinkedHashMap<>();
        if (record.containsKey("id")) {
            projected.put("id", record.get("id"));
        }
        requestedFields.stream()
                .filter(record::containsKey)
                .forEach(field -> projected.put(field, record.get(field)));
        return projected;
    }

    private List<String> requestedFields(String fields) {
        String cleaned = clean(fields);
        if (cleaned == null) {
            return List.of();
        }
        return java.util.Arrays.stream(cleaned.split(","))
                .map(String::trim)
                .filter(value -> !value.isBlank())
                .distinct()
                .toList();
    }

    private List<Map<String, Object>> relatedRecords(String moduleApiName, Long recordId, String relatedListApiName) {
        if ("Notes".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return notes.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId)
                    .stream()
                    .map(RecordMapper::note)
                    .toList();
        }

        if ("Attachments".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return attachments.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId)
                    .stream()
                    .map(RecordMapper::attachment)
                    .toList();
        }

        if ("Emails".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return mailDetails.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId)
                    .stream()
                    .map(RecordMapper::email)
                    .toList();
        }

        if ("OpenActivities".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return openActivities(relatedModule, recordId);
        }

        if ("Timeline".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return timeline(relatedModule, recordId);
        }

        if ("ClosedActivities".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            return closedActivities(relatedModule, recordId);
        }

        if ("Campaigns".equals(relatedListApiName)) {
            return relatedCampaigns(moduleApiName, recordId);
        }

        if ("Accounts".equals(moduleApiName) && "Contacts".equals(relatedListApiName)) {
            return contacts.findByAccountId(recordId).stream().map(RecordMapper::contact).toList();
        }

        if ("Accounts".equals(moduleApiName) && "Deals".equals(relatedListApiName)) {
            return deals.findByAccountId(recordId).stream().map(RecordMapper::deal).toList();
        }

        if ("Contacts".equals(moduleApiName) && "Deals".equals(relatedListApiName)) {
            return deals.findByContactId(recordId).stream().map(RecordMapper::deal).toList();
        }

        if ("Accounts".equals(moduleApiName) && "MemberAccounts".equals(relatedListApiName)) {
            return accounts.findByParentAccountId(recordId).stream().map(RecordMapper::account).toList();
        }

        if ("Contacts".equals(moduleApiName) && "ReportingContacts".equals(relatedListApiName)) {
            return contacts.findByReportsToContactId(recordId).stream().map(RecordMapper::contact).toList();
        }

        if ("Deals".equals(moduleApiName) && "StageHistory".equals(relatedListApiName)) {
            return deals.findById(recordId).map(this::stageHistory).stream().toList();
        }

        if ("Deals".equals(moduleApiName) && "ContactRoles".equals(relatedListApiName)) {
            return deals.findById(recordId).map(this::contactRole).stream().flatMap(List::stream).toList();
        }

        if ("Deals".equals(moduleApiName) && "Competitors".equals(relatedListApiName)) {
            return deals.findById(recordId).map(this::competitors).orElseGet(List::of);
        }

        return List.of();
    }

    private Map<String, Object> relatedCount(String relatedListApiName, int count) {
        return Map.of(
                "api_name", relatedListApiName,
                "count", count
        );
    }

    private List<String> supportedRelatedLists(String moduleApiName) {
        return switch (moduleApiName) {
            case "Leads" -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "Campaigns");
            case "Contacts" -> List.of("Deals", "ReportingContacts", "Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "Campaigns");
            case "Accounts" -> List.of("Contacts", "Deals", "MemberAccounts", "Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails");
            case "Deals" -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities", "Emails", "StageHistory", "ContactRoles", "Competitors", "Campaigns");
            default -> List.of("Notes", "Attachments", "OpenActivities", "ClosedActivities");
        };
    }

    private Long upsertRecord(String moduleApiName, Map<String, Object> row, List<String> duplicateCheckFields) {
        return switch (moduleApiName) {
            case "Leads" -> {
                CreateLeadRequest payload = leadRequest(row);
                CrmLeadDetails entity = findDuplicate(moduleApiName, row, duplicateCheckFields, leads)
                        .map(CrmLeadDetails.class::cast)
                        .orElseGet(() -> new CrmLeadDetails(clean(payload.firstName()), clean(payload.lastName()), clean(payload.company()), clean(payload.email()), clean(payload.phone()), defaultOwner()));
                yield leads.save(applyLead(entity, payload)).getId();
            }
            case "Contacts" -> {
                CreateContactRequest payload = contactRequest(row);
                CrmContactDetails entity = findDuplicate(moduleApiName, row, duplicateCheckFields, contacts)
                        .map(CrmContactDetails.class::cast)
                        .orElseGet(() -> new CrmContactDetails(clean(payload.firstName()), clean(payload.lastName()), clean(payload.email()), clean(payload.phone()), defaultOwner(), null));
                yield contacts.save(applyContactForUpsert(entity, payload)).getId();
            }
            case "Accounts" -> {
                CreateAccountRequest payload = accountRequest(row);
                CrmAccountDetails entity = findDuplicate(moduleApiName, row, duplicateCheckFields, accounts)
                        .map(CrmAccountDetails.class::cast)
                        .orElseGet(() -> new CrmAccountDetails(clean(payload.accountName()), defaultOwner(), clean(payload.industry()), clean(payload.phone())));
                applyAccount(entity, payload);
                yield accounts.save(entity).getId();
            }
            case "Deals" -> {
                CreateDealRequest payload = dealRequest(row);
                CrmDealDetails entity = findDuplicate(moduleApiName, row, duplicateCheckFields, deals)
                        .map(CrmDealDetails.class::cast)
                        .orElseGet(() -> new CrmDealDetails(clean(payload.dealName()), payload.amount(), defaultText(payload.stage(), "Qualification"), payload.probability() == null ? 10 : payload.probability(), payload.closingDate(), defaultOwner(), null, null));
                applyDeal(entity, payload);
                yield deals.save(entity).getId();
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upsert is supported for Leads, Contacts, Accounts, and Deals");
        };
    }

    private <T> java.util.Optional<T> findDuplicate(
            String moduleApiName,
            Map<String, Object> row,
            List<String> duplicateCheckFields,
            JpaSpecificationExecutor<T> repository
    ) {
        List<String> fields = duplicateFields(moduleApiName, duplicateCheckFields);
        Specification<T> spec = (root, query, cb) -> {
            List<Predicate> predicates = fields.stream()
                    .map(field -> {
                        String fieldPath = filterPath(moduleApiName, field);
                        String value = text(row, field);
                        if (fieldPath == null || value == null) {
                            return null;
                        }
                        return cb.equal(cb.lower(path(root, fieldPath).as(String.class)), value.toLowerCase(Locale.ROOT));
                    })
                    .filter(java.util.Objects::nonNull)
                    .toList();
            return predicates.isEmpty() ? cb.disjunction() : cb.or(predicates.toArray(Predicate[]::new));
        };
        return repository.findAll(spec, PageRequest.of(0, 1)).getContent().stream().findFirst();
    }

    private List<String> duplicateFields(String moduleApiName, List<String> requestedFields) {
        List<String> fallback = switch (moduleApiName) {
            case "Leads", "Contacts" -> List.of("Email");
            case "Accounts" -> List.of("Account_Name");
            case "Deals" -> List.of("Deal_Name");
            default -> List.of();
        };
        if (requestedFields == null || requestedFields.isEmpty()) {
            return fallback;
        }
        return requestedFields;
    }

    private CrmContactDetails applyContactForUpsert(CrmContactDetails contact, CreateContactRequest request) {
        applyContact(contact, request);
        return contact;
    }

    private CreateLeadRequest leadRequest(Map<String, Object> row) {
        return new CreateLeadRequest(
                text(row, "First_Name"),
                requiredText(row, "Last_Name"),
                requiredText(row, "Company"),
                text(row, "Email"),
                text(row, "Phone"),
                text(row, "Lead_Source"),
                text(row, "Lead_Status"),
                text(row, "Rating"),
                decimal(row, "Annual_Revenue"),
                text(row, "Salutation"),
                text(row, "Title"),
                text(row, "Mobile"),
                text(row, "Fax"),
                text(row, "Website"),
                text(row, "Industry"),
                integer(row, "Number_of_Employees"),
                text(row, "Secondary_Email"),
                text(row, "Street"),
                text(row, "City"),
                text(row, "State"),
                text(row, "Country"),
                text(row, "Zip_Code"),
                text(row, "Description")
        );
    }

    private CreateContactRequest contactRequest(Map<String, Object> row) {
        return new CreateContactRequest(
                text(row, "First_Name"),
                requiredText(row, "Last_Name"),
                longValue(row, "Account_Id"),
                text(row, "Email"),
                text(row, "Phone"),
                text(row, "Mobile"),
                text(row, "Title"),
                text(row, "Department"),
                longValue(row, "Reports_To_Contact_Id"),
                text(row, "Salutation"),
                text(row, "Lead_Source"),
                text(row, "Assistant"),
                text(row, "Assistant_Phone"),
                date(row, "Date_of_Birth"),
                text(row, "Home_Phone"),
                text(row, "Other_Phone"),
                text(row, "Fax"),
                text(row, "Secondary_Email"),
                text(row, "Skype_ID"),
                text(row, "Twitter"),
                text(row, "Mailing_Street"),
                text(row, "Mailing_City"),
                text(row, "Mailing_State"),
                text(row, "Mailing_Country"),
                text(row, "Mailing_Zip"),
                text(row, "Other_Street"),
                text(row, "Other_City"),
                text(row, "Other_State"),
                text(row, "Other_Country"),
                text(row, "Other_Zip"),
                text(row, "Description")
        );
    }

    private CreateAccountRequest accountRequest(Map<String, Object> row) {
        return new CreateAccountRequest(
                requiredText(row, "Account_Name"),
                text(row, "Account_Type"),
                longValue(row, "Parent_Account_Id"),
                text(row, "Account_Number"),
                text(row, "Account_Site"),
                text(row, "Industry"),
                text(row, "Website"),
                text(row, "Phone"),
                decimal(row, "Annual_Revenue"),
                integer(row, "Employees"),
                text(row, "Fax"),
                text(row, "Ownership"),
                text(row, "Rating"),
                text(row, "SIC_Code"),
                text(row, "Ticker_Symbol"),
                text(row, "Billing_Street"),
                text(row, "Billing_City"),
                text(row, "Billing_State"),
                text(row, "Billing_Country"),
                text(row, "Billing_Zip"),
                text(row, "Shipping_Street"),
                text(row, "Shipping_City"),
                text(row, "Shipping_State"),
                text(row, "Shipping_Country"),
                text(row, "Shipping_Zip"),
                text(row, "Description")
        );
    }

    private CreateDealRequest dealRequest(Map<String, Object> row) {
        return new CreateDealRequest(
                requiredText(row, "Deal_Name"),
                longValue(row, "Account_Id"),
                longValue(row, "Contact_Id"),
                decimal(row, "Amount"),
                text(row, "Stage"),
                integer(row, "Probability"),
                date(row, "Closing_Date"),
                text(row, "Type"),
                text(row, "Next_Step"),
                text(row, "Campaign_Source"),
                integer(row, "Sales_Cycle_Duration"),
                integer(row, "Overall_Sales_Duration"),
                text(row, "Description")
        );
    }

    private String requiredText(Map<String, Object> row, String apiName) {
        String value = text(row, apiName);
        if (value == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, apiName + " is required");
        }
        return value;
    }

    private String text(Map<String, Object> row, String apiName) {
        Object value = row.get(apiName);
        return value == null || String.valueOf(value).isBlank() ? null : String.valueOf(value).trim();
    }

    private java.math.BigDecimal decimal(Map<String, Object> row, String apiName) {
        String value = text(row, apiName);
        return value == null ? null : new java.math.BigDecimal(value);
    }

    private Integer integer(Map<String, Object> row, String apiName) {
        String value = text(row, apiName);
        return value == null ? null : Integer.valueOf(value);
    }

    private Long longValue(Map<String, Object> row, String apiName) {
        String value = text(row, apiName);
        return value == null ? null : Long.valueOf(value);
    }

    private java.time.LocalDate date(Map<String, Object> row, String apiName) {
        String value = text(row, apiName);
        return value == null ? null : java.time.LocalDate.parse(value);
    }

    private CrmLeadDetails applyLead(CrmLeadDetails lead, CreateLeadRequest request) {
        lead.setFirstName(clean(request.firstName()));
        lead.setLastName(clean(request.lastName()));
        lead.setCompany(clean(request.company()));
        lead.setEmail(clean(request.email()));
        lead.setPhone(clean(request.phone()));
        lead.setLeadSource(defaultText(request.leadSource(), "Website"));
        lead.setLeadStatus(defaultText(request.leadStatus(), "New"));
        lead.setRating(clean(request.rating()));
        lead.setAnnualRevenue(request.annualRevenue());
        lead.setSalutation(clean(request.salutation()));
        lead.setTitle(clean(request.title()));
        lead.setMobile(clean(request.mobile()));
        lead.setFax(clean(request.fax()));
        lead.setWebsite(clean(request.website()));
        lead.setIndustry(clean(request.industry()));
        lead.setNumberOfEmployees(request.numberOfEmployees());
        lead.setSecondaryEmail(clean(request.secondaryEmail()));
        lead.setStreet(clean(request.street()));
        lead.setCity(clean(request.city()));
        lead.setState(clean(request.state()));
        lead.setCountry(clean(request.country()));
        lead.setZipCode(clean(request.zipCode()));
        lead.setDescription(clean(request.description()));
        return lead;
    }

    private void applyAccount(CrmAccountDetails account, CreateAccountRequest request) {
        CrmAccountDetails parentAccount = request.parentAccountId() == null ? null : accounts.findById(request.parentAccountId()).orElse(null);
        account.setName(clean(request.accountName()));
        account.setParentAccount(parentAccount);
        account.setPhone(clean(request.phone()));
        account.setWebsite(clean(request.website()));
        account.setIndustry(clean(request.industry()));
        account.setAccountType(clean(request.accountType()));
        account.setAccountNumber(clean(request.accountNumber()));
        account.setAccountSite(clean(request.accountSite()));
        account.setAnnualRevenue(request.annualRevenue());
        account.setEmployees(request.employees());
        account.setFax(clean(request.fax()));
        account.setOwnership(clean(request.ownership()));
        account.setRating(clean(request.rating()));
        account.setSicCode(clean(request.sicCode()));
        account.setTickerSymbol(clean(request.tickerSymbol()));
        account.setBillingStreet(clean(request.billingStreet()));
        account.setBillingCity(clean(request.billingCity()));
        account.setBillingState(clean(request.billingState()));
        account.setBillingCountry(clean(request.billingCountry()));
        account.setBillingZip(clean(request.billingZip()));
        account.setShippingStreet(clean(request.shippingStreet()));
        account.setShippingCity(clean(request.shippingCity()));
        account.setShippingState(clean(request.shippingState()));
        account.setShippingCountry(clean(request.shippingCountry()));
        account.setShippingZip(clean(request.shippingZip()));
        account.setDescription(clean(request.description()));
    }

    private void applyContact(CrmContactDetails contact, CreateContactRequest request) {
        CrmAccountDetails account = request.accountId() == null ? null : accounts.findById(request.accountId()).orElse(null);
        CrmContactDetails reportsTo = request.reportsToContactId() == null ? null : contacts.findById(request.reportsToContactId()).orElse(null);
        contact.setFirstName(clean(request.firstName()));
        contact.setLastName(clean(request.lastName()));
        contact.setAccount(account);
        contact.setReportsToContact(reportsTo);
        contact.setEmail(clean(request.email()));
        contact.setPhone(clean(request.phone()));
        contact.setMobile(clean(request.mobile()));
        contact.setTitle(clean(request.title()));
        contact.setDepartment(clean(request.department()));
        contact.setSalutation(clean(request.salutation()));
        contact.setLeadSource(clean(request.leadSource()));
        contact.setAssistant(clean(request.assistant()));
        contact.setAssistantPhone(clean(request.assistantPhone()));
        contact.setDateOfBirth(request.dateOfBirth());
        contact.setHomePhone(clean(request.homePhone()));
        contact.setOtherPhone(clean(request.otherPhone()));
        contact.setFax(clean(request.fax()));
        contact.setSecondaryEmail(clean(request.secondaryEmail()));
        contact.setSkypeId(clean(request.skypeId()));
        contact.setTwitter(clean(request.twitter()));
        contact.setMailingStreet(clean(request.mailingStreet()));
        contact.setMailingCity(clean(request.mailingCity()));
        contact.setMailingState(clean(request.mailingState()));
        contact.setMailingCountry(clean(request.mailingCountry()));
        contact.setMailingZip(clean(request.mailingZip()));
        contact.setOtherStreet(clean(request.otherStreet()));
        contact.setOtherCity(clean(request.otherCity()));
        contact.setOtherState(clean(request.otherState()));
        contact.setOtherCountry(clean(request.otherCountry()));
        contact.setOtherZip(clean(request.otherZip()));
        contact.setDescription(clean(request.description()));
    }

    private void applyDeal(CrmDealDetails deal, CreateDealRequest request) {
        CrmAccountDetails account = request.accountId() == null ? null : accounts.findById(request.accountId()).orElse(null);
        CrmContactDetails contact = request.contactId() == null ? null : contacts.findById(request.contactId()).orElse(null);
        deal.setName(clean(request.dealName()));
        deal.setAccount(account);
        deal.setContact(contact);
        deal.setAmount(request.amount());
        deal.setStage(defaultText(request.stage(), "Qualification"));
        deal.setProbability(request.probability() == null ? 10 : request.probability());
        deal.setClosingDate(request.closingDate());
        deal.setType(clean(request.type()));
        deal.setNextStep(clean(request.nextStep()));
        deal.setCampaignSource(clean(request.campaignSource()));
        deal.setSalesCycleDuration(request.salesCycleDuration());
        deal.setOverallSalesDuration(request.overallSalesDuration());
        deal.setDescription(clean(request.description()));
    }

    private void applyCampaign(CrmCampaignDetails campaign, CreateCampaignRequest request) {
        campaign.setName(clean(request.campaignName()));
        campaign.setType(clean(request.type()));
        campaign.setStatus(defaultText(request.status(), "Planning"));
        campaign.setStartDate(request.startDate());
        campaign.setEndDate(request.endDate());
        campaign.setBudgetedCost(request.budgetedCost());
        campaign.setActualCost(request.actualCost());
        campaign.setExpectedRevenue(request.expectedRevenue());
        campaign.setDescription(clean(request.description()));
    }

    private List<Map<String, Object>> openActivities(RelatedModule relatedModule, Long recordId) {
        List<Map<String, Object>> data = new java.util.ArrayList<>();
        data.addAll(tasks.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId).stream()
                .filter(task -> !"Completed".equals(task.getStatus()))
                .map(task -> activity("Task", task.getId(), task.getSubject(), task.getStatus(), task.getDueDate(), task.getCreatedAt()))
                .toList());
        data.addAll(calls.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId).stream()
                .map(call -> activity("Call", call.getId(), call.getSubject(), call.getCallType(), call.getCallStartTime(), call.getCreatedAt()))
                .toList());
        data.addAll(meetings.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId).stream()
                .map(meeting -> activity("Meeting", meeting.getId(), meeting.getTitle(), meeting.getLocation(), meeting.getStartTime(), meeting.getCreatedAt()))
                .toList());
        data.sort(Comparator.comparing(item -> String.valueOf(item.get("Created_Time")), Comparator.reverseOrder()));
        return data;
    }

    private List<Map<String, Object>> timeline(RelatedModule relatedModule, Long recordId) {
        List<Map<String, Object>> data = new java.util.ArrayList<>();
        data.addAll(notes.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId).stream()
                .map(note -> activity("Note", note.getId(), note.getBody(), "Added", note.getCreatedAt(), note.getCreatedAt()))
                .toList());
        data.addAll(openActivities(relatedModule, recordId));
        data.sort(Comparator.comparing(item -> String.valueOf(item.get("Created_Time")), Comparator.reverseOrder()));
        return data;
    }

    private List<Map<String, Object>> closedActivities(RelatedModule relatedModule, Long recordId) {
        List<Map<String, Object>> data = new java.util.ArrayList<>();
        data.addAll(tasks.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId).stream()
                .filter(task -> "Completed".equals(task.getStatus()))
                .map(task -> activity("Task", task.getId(), task.getSubject(), task.getStatus(), task.getDueDate(), task.getUpdatedAt()))
                .toList());
        data.sort(Comparator.comparing(item -> String.valueOf(item.get("Created_Time")), Comparator.reverseOrder()));
        return data;
    }

    private List<Map<String, Object>> relatedCampaigns(String moduleApiName, Long recordId) {
        String campaignName = switch (moduleApiName) {
            case "Deals" -> deals.findById(recordId).map(CrmDealDetails::getCampaignSource).orElse(null);
            case "Leads" -> leads.findById(recordId).map(CrmLeadDetails::getLeadSource).orElse(null);
            default -> null;
        };
        String normalized = clean(campaignName);
        if (normalized == null) {
            return List.of();
        }
        return campaigns.findAll().stream()
                .filter(campaign -> campaign.getName() != null && campaign.getName().toLowerCase(Locale.ROOT).contains(normalized.toLowerCase(Locale.ROOT)))
                .map(RecordMapper::campaign)
                .toList();
    }

    private CrmMailDetails saveEmailMessage(CreateEmailMessageRequest request, String status) {
        RelatedModule relatedModule = RelatedModule.valueOf(request.moduleName());
        Long recordId = request.recordId();
        if (recordId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Record ID is required");
        }
        String recipients = String.join(", ", request.recipients().stream()
                .map(String::trim)
                .filter(value -> !value.isBlank())
                .distinct()
                .toList());
        if (recipients.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recipient email is required");
        }
        CrmMailDetails message = new CrmMailDetails(
                relatedModule,
                recordId,
                recipients,
                clean(request.subject()),
                clean(request.body()),
                status,
                normalizeMailType(request.mailType()),
                defaultOwner()
        );
        if (request.scheduledAt() != null) {
            message.setScheduledAt(request.scheduledAt());
        }
        return mailDetails.save(message);
    }

    private Map<String, Object> stageHistory(CrmDealDetails deal) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", deal.getId());
        row.put("Stage", deal.getStage());
        row.put("Amount", deal.getAmount());
        row.put("Probability", deal.getProbability());
        row.put("Expected_Revenue", deal.getExpectedRevenue());
        row.put("Modified_Time", deal.getUpdatedAt());
        return row;
    }

    private List<Map<String, Object>> contactRole(CrmDealDetails deal) {
        if (deal.getContact() == null) {
            return List.of();
        }
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", deal.getContact().getId());
        row.put("Contact_Name", deal.getContact().getFullName());
        row.put("Account_Name", deal.getAccount() == null ? null : deal.getAccount().getName());
        row.put("Role", "Decision Maker");
        row.put("Email", deal.getContact().getEmail());
        return List.of(row);
    }

    private List<Map<String, Object>> competitors(CrmDealDetails deal) {
        if (!List.of("Proposal/Price Quote", "Negotiation", "Closed Lost").contains(deal.getStage())) {
            return List.of();
        }
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", "tracked-competitor");
        row.put("Name", "Incumbent vendor");
        row.put("Strength", "Existing relationship");
        row.put("Status", "Tracked");
        return List.of(row);
    }

    private Map<String, Object> activity(String type, Long id, String title, String status, Object dueTime, LocalDateTime createdAt) {
        return Map.of(
                "id", id,
                "Activity_Type", type,
                "Title", title == null ? type : title,
                "Status", status == null ? "" : status,
                "Due_Time", dueTime == null ? "" : dueTime,
                "Created_Time", createdAt == null ? "" : createdAt
        );
    }

    private MutationEnvelope bulkDelete(String moduleApiName, List<Long> ids) {
        return switch (moduleApiName) {
            case "Leads" -> {
                leads.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk leads deleted successfully", (long) ids.size());
            }
            case "Accounts" -> {
                accounts.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk accounts deleted successfully", (long) ids.size());
            }
            case "Contacts" -> {
                contacts.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk contacts deleted successfully", (long) ids.size());
            }
            case "Deals" -> {
                deals.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk deals deleted successfully", (long) ids.size());
            }
            case "Tasks" -> {
                tasks.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk tasks deleted successfully", (long) ids.size());
            }
            case "Calls" -> {
                calls.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk calls deleted successfully", (long) ids.size());
            }
            case "Meetings" -> {
                meetings.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk meetings deleted successfully", (long) ids.size());
            }
            case "Campaigns" -> {
                campaigns.deleteAllById(ids);
                yield MutationEnvelope.success("Bulk campaigns deleted successfully", (long) ids.size());
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported module");
        };
    }

    private int bulkStatus(String moduleApiName, List<Long> ids, String status) {
        return switch (moduleApiName) {
            case "Leads" -> {
                List<CrmLeadDetails> records = leads.findAllById(ids);
                records.forEach(record -> record.setLeadStatus(status));
                yield records.size();
            }
            case "Deals" -> {
                List<CrmDealDetails> records = deals.findAllById(ids);
                records.forEach(record -> {
                    record.setStage(status);
                    record.setProbability(probabilityForStage(status));
                });
                yield records.size();
            }
            case "Tasks" -> {
                List<CrmTaskDetails> records = tasks.findAllById(ids);
                records.forEach(record -> record.setStatus(status));
                yield records.size();
            }
            case "Campaigns" -> {
                List<CrmCampaignDetails> records = campaigns.findAllById(ids);
                records.forEach(record -> record.setStatus(status));
                yield records.size();
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bulk status is not supported for this module");
        };
    }

    private int bulkOwner(String moduleApiName, List<Long> ids, CrmUserDetails owner) {
        return switch (moduleApiName) {
            case "Leads" -> {
                List<CrmLeadDetails> records = leads.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Accounts" -> {
                List<CrmAccountDetails> records = accounts.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Contacts" -> {
                List<CrmContactDetails> records = contacts.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Deals" -> {
                List<CrmDealDetails> records = deals.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Tasks" -> {
                List<CrmTaskDetails> records = tasks.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Calls" -> {
                List<CrmCallDetails> records = calls.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Meetings" -> {
                List<CrmMeetingDetails> records = meetings.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            case "Campaigns" -> {
                List<CrmCampaignDetails> records = campaigns.findAllById(ids);
                records.forEach(record -> record.setOwner(owner));
                yield records.size();
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported module");
        };
    }

    private String defaultText(String value, String fallback) {
        String cleaned = clean(value);
        return cleaned == null ? fallback : cleaned;
    }

    private String normalizeMailType(String value) {
        String cleaned = defaultText(value, CrmMailDetails.TYPE_INDIVIDUAL).toUpperCase(Locale.ROOT);
        if (!List.of(CrmMailDetails.TYPE_INDIVIDUAL, CrmMailDetails.TYPE_MASS).contains(cleaned)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mail type must be INDIVIDUAL or MASS");
        }
        return cleaned;
    }

    private int probabilityForStage(String stage) {
        return switch (stage) {
            case "Needs Analysis" -> 20;
            case "Value Proposition" -> 40;
            case "Negotiation" -> 60;
            case "Closed Won" -> 100;
            case "Closed Lost" -> 0;
            default -> 10;
        };
    }

    private String clean(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    private String truncate(String value, int maxLength) {
        if (value == null || value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength);
    }

    private CrmUserDetails defaultOwner() {
        return users.findByEmail(currentOwnerEmail())
                .or(() -> users.findByEmail("admin@kirancrm.local"))
                .orElseGet(() -> users.findAll().stream().findFirst()
                        .orElseGet(() -> users.save(new CrmUserDetails("MAMILLA KIRANKUMAR REDDY", "admin@kirancrm.local", "Sales Rep"))));
    }

    private String currentOwnerEmail() {
        String email = request.getHeader("X-CRM-USER");
        return email == null || email.isBlank() ? "admin@kirancrm.local" : email.trim().toLowerCase();
    }

    private void requireAdmin() {
        CrmUserDetails user = users.findByEmail(currentOwnerEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
        if (!"Administrator".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator role required");
        }
    }
}
