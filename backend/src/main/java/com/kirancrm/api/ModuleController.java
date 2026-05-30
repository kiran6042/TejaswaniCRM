package com.kirancrm.api;

import com.kirancrm.common.ApiEnvelope;
import com.kirancrm.common.MutationEnvelope;
import com.kirancrm.common.PageInfo;
import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmAccountDetails;
import com.kirancrm.domain.CrmCallDetails;
import com.kirancrm.domain.CrmCampaignDetails;
import com.kirancrm.domain.CrmContactDetails;
import com.kirancrm.domain.CrmDealDetails;
import com.kirancrm.domain.CrmLeadDetails;
import com.kirancrm.domain.CrmMeetingDetails;
import com.kirancrm.domain.CrmNoteDetails;
import com.kirancrm.domain.CrmTaskDetails;
import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmAccountDetailsRepository;
import com.kirancrm.repository.CrmCallDetailsRepository;
import com.kirancrm.repository.CrmCampaignDetailsRepository;
import com.kirancrm.repository.CrmContactDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import com.kirancrm.repository.CrmMeetingDetailsRepository;
import com.kirancrm.repository.CrmNoteDetailsRepository;
import com.kirancrm.repository.CrmTaskDetailsRepository;
import com.kirancrm.repository.CrmUserDetailsRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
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

@RestController
@RequestMapping("/api/crm/v1")
@Transactional(readOnly = true)
public class ModuleController {
    private final CrmLeadDetailsRepository leads;
    private final CrmAccountDetailsRepository accounts;
    private final CrmContactDetailsRepository contacts;
    private final CrmDealDetailsRepository deals;
    private final CrmTaskDetailsRepository tasks;
    private final CrmCallDetailsRepository calls;
    private final CrmMeetingDetailsRepository meetings;
    private final CrmCampaignDetailsRepository campaigns;
    private final CrmNoteDetailsRepository notes;
    private final CrmUserDetailsRepository users;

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
            CrmUserDetailsRepository users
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
        this.users = users;
    }

    @GetMapping("/{moduleApiName}")
    public ApiEnvelope<Map<String, Object>> list(
            @PathVariable String moduleApiName,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "25") int per_page
    ) {
        int safePage = Math.max(page, 1);
        int safePerPage = Math.max(1, Math.min(per_page, 100));
        PageRequest pageRequest = PageRequest.of(safePage - 1, safePerPage, Sort.by(Sort.Direction.DESC, "createdAt"));

        return switch (moduleApiName) {
            case "Leads" -> {
                var result = leads.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::lead).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Accounts" -> {
                var result = accounts.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::account).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Contacts" -> {
                var result = contacts.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::contact).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Deals" -> {
                var result = deals.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::deal).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Tasks" -> {
                var result = tasks.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::task).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Calls" -> {
                var result = calls.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::call).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Meetings" -> {
                var result = meetings.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::meeting).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            case "Campaigns" -> {
                var result = campaigns.findAll(pageRequest);
                yield ApiEnvelope.of(result.map(RecordMapper::campaign).toList(), PageInfo.of(safePage, safePerPage, result.getTotalElements(), result.hasNext()));
            }
            default -> ApiEnvelope.of(List.of(), PageInfo.of(safePage, safePerPage, 0, false));
        };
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
        account.setAccountType(clean(request.accountType()));
        account.setWebsite(clean(request.website()));
        account.setAnnualRevenue(request.annualRevenue());
        account.setEmployees(request.employees());
        account.setDescription(clean(request.description()));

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
        contact.setMobile(clean(request.mobile()));
        contact.setTitle(clean(request.title()));
        contact.setDepartment(clean(request.department()));
        contact.setDescription(clean(request.description()));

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
        deal.setDescription(clean(request.description()));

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
            default -> MutationEnvelope.success("No supported module deleted", recordId);
        };
    }

    @GetMapping("/{moduleApiName}/{recordId}")
    public ApiEnvelope<Map<String, Object>> get(@PathVariable String moduleApiName, @PathVariable Long recordId) {
        return switch (moduleApiName) {
            case "Leads" -> ApiEnvelope.of(leads.findById(recordId).map(RecordMapper::lead).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Accounts" -> ApiEnvelope.of(accounts.findById(recordId).map(RecordMapper::account).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Contacts" -> ApiEnvelope.of(contacts.findById(recordId).map(RecordMapper::contact).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Deals" -> ApiEnvelope.of(deals.findById(recordId).map(RecordMapper::deal).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Tasks" -> ApiEnvelope.of(tasks.findById(recordId).map(RecordMapper::task).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Calls" -> ApiEnvelope.of(calls.findById(recordId).map(RecordMapper::call).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Meetings" -> ApiEnvelope.of(meetings.findById(recordId).map(RecordMapper::meeting).stream().toList(), PageInfo.of(1, 1, 1, false));
            case "Campaigns" -> ApiEnvelope.of(campaigns.findById(recordId).map(RecordMapper::campaign).stream().toList(), PageInfo.of(1, 1, 1, false));
            default -> ApiEnvelope.of(List.of(), PageInfo.of(1, 1, 0, false));
        };
    }

    @GetMapping("/{moduleApiName}/{recordId}/{relatedListApiName}")
    public ApiEnvelope<Map<String, Object>> related(
            @PathVariable String moduleApiName,
            @PathVariable Long recordId,
            @PathVariable String relatedListApiName
    ) {
        if ("Notes".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            List<Map<String, Object>> data = notes.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(relatedModule, recordId)
                    .stream()
                    .map(RecordMapper::note)
                    .toList();
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        if ("OpenActivities".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            List<Map<String, Object>> data = openActivities(relatedModule, recordId);
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        if ("Timeline".equals(relatedListApiName)) {
            RelatedModule relatedModule = RelatedModule.valueOf(moduleApiName);
            List<Map<String, Object>> data = timeline(relatedModule, recordId);
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        if ("Accounts".equals(moduleApiName) && "Contacts".equals(relatedListApiName)) {
            List<Map<String, Object>> data = contacts.findByAccountId(recordId).stream().map(RecordMapper::contact).toList();
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        if ("Accounts".equals(moduleApiName) && "Deals".equals(relatedListApiName)) {
            List<Map<String, Object>> data = deals.findByAccountId(recordId).stream().map(RecordMapper::deal).toList();
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        if ("Contacts".equals(moduleApiName) && "Deals".equals(relatedListApiName)) {
            List<Map<String, Object>> data = deals.findByContactId(recordId).stream().map(RecordMapper::deal).toList();
            return ApiEnvelope.of(data, PageInfo.of(1, 200, data.size(), false));
        }

        return ApiEnvelope.of(List.of(), PageInfo.of(1, 200, 0, false));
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
        return lead;
    }

    private void applyAccount(CrmAccountDetails account, CreateAccountRequest request) {
        account.setName(clean(request.accountName()));
        account.setPhone(clean(request.phone()));
        account.setWebsite(clean(request.website()));
        account.setIndustry(clean(request.industry()));
        account.setAccountType(clean(request.accountType()));
        account.setAnnualRevenue(request.annualRevenue());
        account.setEmployees(request.employees());
        account.setDescription(clean(request.description()));
    }

    private void applyContact(CrmContactDetails contact, CreateContactRequest request) {
        CrmAccountDetails account = request.accountId() == null ? null : accounts.findById(request.accountId()).orElse(null);
        contact.setFirstName(clean(request.firstName()));
        contact.setLastName(clean(request.lastName()));
        contact.setAccount(account);
        contact.setEmail(clean(request.email()));
        contact.setPhone(clean(request.phone()));
        contact.setMobile(clean(request.mobile()));
        contact.setTitle(clean(request.title()));
        contact.setDepartment(clean(request.department()));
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

    private String defaultText(String value, String fallback) {
        String cleaned = clean(value);
        return cleaned == null ? fallback : cleaned;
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

    private CrmUserDetails defaultOwner() {
        return users.findByEmail("admin@kirancrm.local")
                .orElseGet(() -> users.findAll().stream().findFirst()
                        .orElseGet(() -> users.save(new CrmUserDetails("MAMILLA KIRANKUMAR REDDY", "admin@kirancrm.local", "Sales Rep"))));
    }
}
