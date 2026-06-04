package com.kirancrm.api;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmAccountDetails;
import com.kirancrm.domain.CrmContactDetails;
import com.kirancrm.domain.CrmCustomViewDetails;
import com.kirancrm.domain.CrmDealDetails;
import com.kirancrm.domain.CrmLeadDetails;
import com.kirancrm.domain.CrmMailDetails;
import com.kirancrm.domain.CrmNoteDetails;
import com.kirancrm.domain.CrmTaskDetails;
import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmAccountDetailsRepository;
import com.kirancrm.repository.CrmAttachmentDetailsRepository;
import com.kirancrm.repository.CrmCallDetailsRepository;
import com.kirancrm.repository.CrmCampaignDetailsRepository;
import com.kirancrm.repository.CrmContactDetailsRepository;
import com.kirancrm.repository.CrmCustomViewDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import com.kirancrm.repository.CrmMailDetailsRepository;
import com.kirancrm.repository.CrmMeetingDetailsRepository;
import com.kirancrm.repository.CrmNoteDetailsRepository;
import com.kirancrm.repository.CrmSmtpSettingsRepository;
import com.kirancrm.repository.CrmTaskDetailsRepository;
import com.kirancrm.repository.CrmUserDetailsRepository;
import com.kirancrm.service.SmtpDeliveryService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({ModuleController.class, DashboardController.class, ReportsController.class, SettingsController.class, ApiCatalogController.class})
class CrmApiControllerTest {
    @Autowired
    private MockMvc mvc;

    @MockBean
    private CrmLeadDetailsRepository leads;
    @MockBean
    private CrmAccountDetailsRepository accounts;
    @MockBean
    private CrmContactDetailsRepository contacts;
    @MockBean
    private CrmDealDetailsRepository deals;
    @MockBean
    private CrmTaskDetailsRepository tasks;
    @MockBean
    private CrmCallDetailsRepository calls;
    @MockBean
    private CrmMeetingDetailsRepository meetings;
    @MockBean
    private CrmCampaignDetailsRepository campaigns;
    @MockBean
    private CrmNoteDetailsRepository notes;
    @MockBean
    private CrmAttachmentDetailsRepository attachments;
    @MockBean
    private CrmMailDetailsRepository mailDetails;
    @MockBean
    private CrmSmtpSettingsRepository smtpSettings;
    @MockBean
    private CrmCustomViewDetailsRepository customViews;
    @MockBean
    private CrmUserDetailsRepository users;
    @MockBean
    private SmtpDeliveryService smtpDelivery;

    private CrmUserDetails admin;

    @BeforeEach
    void setUp() {
        admin = withId(new CrmUserDetails("Admin User", "admin@kirancrm.local", "Administrator"), 1L);
        when(users.findByEmail("admin@kirancrm.local")).thenReturn(Optional.of(admin));
    }

    @Test
    void listsLeadsWithPagingEnvelope() throws Exception {
        CrmLeadDetails lead = withId(new CrmLeadDetails("Anu", "Rao", "Acme", "anu@example.com", "999", admin), 10L);
        when(leads.findAll(anyLeadSpec(), any(Pageable.class))).thenReturn(new PageImpl<>(List.of(lead)));
        when(leads.count(anyLeadSpec())).thenReturn(7L);

        mvc.perform(get("/api/crm/v1/Leads")
                        .param("page", "1")
                        .param("per_page", "25")
                        .param("cvid", "Leads.Open_Leads")
                        .param("related_filter", "Has Notes")
                        .param("criteria", "(Company:equals:Acme)"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].Lead_Name").value("Anu Rao"))
                .andExpect(jsonPath("$.info.count").value(1));

        mvc.perform(get("/api/crm/v1/Leads/actions/count")
                        .param("view", "Open Leads")
                        .param("filter_field", "Email")
                        .param("filter_value", "anu@example.com")
                        .param("filter_operator", "equals")
                        .param("related_filter", "Has Notes")
                        .param("criteria", "(Email:is_not_empty:)"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.counts[0].module.api_name").value("Leads"))
                .andExpect(jsonPath("$.counts[0].count").value(7));

        mvc.perform(get("/api/crm/v1/Leads/actions/count")
                        .param("filter_field", "Email")
                        .param("filter_operator", "is_not_empty"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.counts[0].count").value(7));

        mvc.perform(get("/api/crm/v1/Leads/search").param("email", "anu@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Email").value("anu@example.com"));

        mvc.perform(get("/api/crm/v1/Leads/search").param("criteria", "(Company:equals:Acme)"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Company").value("Acme"));

        mvc.perform(get("/api/crm/v1/Leads")
                        .param("fields", "Lead_Name,Email"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(10))
                .andExpect(jsonPath("$.data[0].Lead_Name").value("Anu Rao"))
                .andExpect(jsonPath("$.data[0].Email").value("anu@example.com"))
                .andExpect(jsonPath("$.data[0].Company").doesNotExist())
                .andExpect(jsonPath("$.data[0].Phone").doesNotExist());

        mvc.perform(get("/api/crm/v1/Leads")
                        .param("criteria", "(Company:equals:Acme) or (Email:equals:anu@example.com)")
                        .param("fields", "Lead_Name,Company,Email"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Lead_Name").value("Anu Rao"))
                .andExpect(jsonPath("$.data[0].Company").value("Acme"))
                .andExpect(jsonPath("$.data[0].Email").value("anu@example.com"));
    }

    @Test
    void queriesRecordsWithCompactCoql() throws Exception {
        CrmLeadDetails lead = withId(new CrmLeadDetails("Anu", "Rao", "Acme", "anu@example.com", "999", admin), 10L);
        when(leads.findAll(anyLeadSpec(), any(Pageable.class))).thenReturn(new PageImpl<>(List.of(lead)));

        mvc.perform(post("/api/crm/v1/coql")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"select_query":"select Lead_Name, Company, Email from Leads where Company = 'Acme' limit 10"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(10))
                .andExpect(jsonPath("$.data[0].Lead_Name").value("Anu Rao"))
                .andExpect(jsonPath("$.data[0].Company").value("Acme"))
                .andExpect(jsonPath("$.data[0].Email").value("anu@example.com"))
                .andExpect(jsonPath("$.data[0].Phone").doesNotExist());

        mvc.perform(post("/api/crm/v1/coql")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"select_query":"from Leads select Email"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data[0].code").value("INVALID_DATA"));
    }

    @Test
    void projectsFieldsForSingleRecordAndRelatedRecords() throws Exception {
        CrmLeadDetails lead = withId(new CrmLeadDetails("Anu", "Rao", "Acme", "anu@example.com", "999", admin), 10L);
        CrmNoteDetails note = withId(new CrmNoteDetails(RelatedModule.Leads, 10L, "Call back tomorrow", admin), 61L);
        when(leads.findById(10L)).thenReturn(Optional.of(lead));
        when(notes.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule.Leads, 10L)).thenReturn(List.of(note));

        mvc.perform(get("/api/crm/v1/Leads/10").param("fields", "Lead_Name,Email"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(10))
                .andExpect(jsonPath("$.data[0].Lead_Name").value("Anu Rao"))
                .andExpect(jsonPath("$.data[0].Email").value("anu@example.com"))
                .andExpect(jsonPath("$.data[0].Company").doesNotExist());

        mvc.perform(get("/api/crm/v1/Leads/10/Notes").param("fields", "Note_Content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(61))
                .andExpect(jsonPath("$.data[0].Note_Content").value("Call back tomorrow"))
                .andExpect(jsonPath("$.data[0].Parent_Module").doesNotExist());
    }

    @Test
    void createsLeadAndRejectsInvalidLeadPayload() throws Exception {
        when(leads.save(any(CrmLeadDetails.class))).thenAnswer(invocation -> withId(invocation.getArgument(0), 21L));

        mvc.perform(post("/api/crm/v1/Leads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"firstName":"Anu","lastName":"Rao","company":"Acme","email":"anu@example.com","phone":"999"}
                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Lead created successfully"))
                .andExpect(jsonPath("$.data[0].details.id").value(21));

        mvc.perform(post("/api/crm/v1/Leads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"firstName":"Missing Company","lastName":"","company":""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data[0].code").value("INVALID_DATA"))
                .andExpect(jsonPath("$.data[0].status").value("error"))
                .andExpect(jsonPath("$.data[0].details.lastName").value("must not be blank"));
    }

    @Test
    void upsertsLeadUsingZohoStyleDuplicateCheckFields() throws Exception {
        when(leads.findAll(anyLeadSpec(), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));
        when(leads.save(any(CrmLeadDetails.class))).thenAnswer(invocation -> withId(invocation.getArgument(0), 31L));

        mvc.perform(post("/api/crm/v1/Leads/upsert")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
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
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Records upserted successfully"))
                .andExpect(jsonPath("$.data[0].details.id").value(31));
    }

    @Test
    void convertsLeadIntoAccountContactAndDeal() throws Exception {
        CrmLeadDetails lead = withId(new CrmLeadDetails("Anu", "Rao", "Acme", "anu@example.com", "999", admin), 10L);
        when(leads.findById(10L)).thenReturn(Optional.of(lead));
        when(accounts.save(any(CrmAccountDetails.class))).thenAnswer(invocation -> withId(invocation.getArgument(0), 31L));
        when(contacts.save(any())).thenAnswer(invocation -> withId(invocation.getArgument(0), 41L));
        when(deals.save(any(CrmDealDetails.class))).thenAnswer(invocation -> withId(invocation.getArgument(0), 51L));

        mvc.perform(post("/api/crm/v1/Leads/10/actions/convert")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"accountName":"Acme India","dealName":"Acme Expansion","dealAmount":250000,"closingDate":"2026-06-30","createDeal":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leadId").value(10))
                .andExpect(jsonPath("$.accountId").value(31))
                .andExpect(jsonPath("$.contactId").value(41))
                .andExpect(jsonPath("$.dealId").value(51));
    }

    @Test
    void updatesDealStageWithDefaultProbability() throws Exception {
        CrmDealDetails deal = withId(new CrmDealDetails("Acme Expansion", BigDecimal.valueOf(250000), "Qualification", 10, LocalDate.now(), admin, null, null), 51L);
        when(deals.findById(51L)).thenReturn(Optional.of(deal));

        mvc.perform(patch("/api/crm/v1/Deals/51/stage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stage":"Negotiation"}
                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Deal stage updated successfully"));

        org.assertj.core.api.Assertions.assertThat(deal.getStage()).isEqualTo("Negotiation");
        org.assertj.core.api.Assertions.assertThat(deal.getProbability()).isEqualTo(60);
    }

    @Test
    void createsAndReadsRelatedNotes() throws Exception {
        CrmNoteDetails note = withId(new CrmNoteDetails(RelatedModule.Leads, 10L, "Call back tomorrow", admin), 61L);
        when(notes.save(any(CrmNoteDetails.class))).thenReturn(note);
        when(notes.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule.Leads, 10L)).thenReturn(List.of(note));

        mvc.perform(post("/api/crm/v1/Leads/10/Notes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"body":"Call back tomorrow"}
                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Note created successfully"))
                .andExpect(jsonPath("$.data[0].details.id").value(61));

        mvc.perform(get("/api/crm/v1/Leads/10/Notes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Note_Content").value("Call back tomorrow"));
    }

    @Test
    void savesDraftSendsSingleEmailAndReadsRelatedEmails() throws Exception {
        CrmMailDetails draft = withId(new CrmMailDetails(RelatedModule.Leads, 10L, "anu@example.com", "Follow up", "Hello", CrmMailDetails.STATUS_DRAFT, CrmMailDetails.TYPE_INDIVIDUAL, admin), 81L);
        CrmMailDetails sent = withId(new CrmMailDetails(RelatedModule.Leads, 10L, "anu@example.com", "Follow up", "Hello", CrmMailDetails.STATUS_SENT, CrmMailDetails.TYPE_INDIVIDUAL, admin), 82L);
        CrmMailDetails scheduled = withId(new CrmMailDetails(RelatedModule.Leads, 10L, "anu@example.com", "Follow up", "Hello", CrmMailDetails.STATUS_SCHEDULED, CrmMailDetails.TYPE_MASS, admin), 83L);
        when(mailDetails.save(any(CrmMailDetails.class))).thenReturn(draft, sent, scheduled);
        when(mailDetails.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule.Leads, 10L)).thenReturn(List.of(sent, scheduled, draft));

        mvc.perform(post("/api/crm/v1/emails/drafts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"moduleName":"Leads","recordId":10,"recipients":["anu@example.com"],"subject":"Follow up","body":"Hello"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Email draft saved"))
                .andExpect(jsonPath("$.data[0].details.id").value(81));

        mvc.perform(post("/api/crm/v1/emails/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"moduleName":"Leads","recordId":10,"recipients":["anu@example.com"],"subject":"Follow up","body":"Hello","mailType":"INDIVIDUAL"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Email sent successfully"))
                .andExpect(jsonPath("$.data[0].details.id").value(82));

        mvc.perform(post("/api/crm/v1/emails/schedule")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"moduleName":"Leads","recordId":10,"recipients":["anu@example.com"],"subject":"Follow up","body":"Hello","scheduledAt":"2026-06-02T09:30:00","mailType":"MASS"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Email scheduled"))
                .andExpect(jsonPath("$.data[0].details.id").value(83));

        mvc.perform(get("/api/crm/v1/Leads/10/Emails"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(3)))
                .andExpect(jsonPath("$.data[0].Subject").value("Follow up"))
                .andExpect(jsonPath("$.data[0].Status").value("SENT"))
                .andExpect(jsonPath("$.data[1].Mail_Type").value("MASS"));
    }

    @Test
    void returnsOperationalRelatedListsForDetailTabs() throws Exception {
        CrmAccountDetails parent = withId(new CrmAccountDetails("Acme", admin, "Software", "999"), 31L);
        CrmAccountDetails child = withId(new CrmAccountDetails("Acme Regional", admin, "Software", "888"), 32L);
        child.setParentAccount(parent);
        CrmContactDetails manager = withId(new CrmContactDetails("Anu", "Rao", "anu@example.com", "999", admin, parent), 41L);
        CrmContactDetails report = withId(new CrmContactDetails("Dev", "Shah", "dev@example.com", "777", admin, parent), 42L);
        report.setReportsToContact(manager);
        CrmTaskDetails completedTask = withId(new CrmTaskDetails("Send summary", LocalDate.now(), "Completed", "Normal", admin, RelatedModule.Leads, 10L), 71L);
        CrmDealDetails deal = withId(new CrmDealDetails("Acme Renewal", BigDecimal.valueOf(100000), "Negotiation", 60, LocalDate.now(), admin, parent, manager), 51L);

        when(accounts.findByParentAccountId(31L)).thenReturn(List.of(child));
        when(contacts.findByReportsToContactId(41L)).thenReturn(List.of(report));
        when(tasks.findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule.Leads, 10L)).thenReturn(List.of(completedTask));
        when(deals.findById(51L)).thenReturn(Optional.of(deal));

        mvc.perform(get("/api/crm/v1/Accounts/31/MemberAccounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Account_Name").value("Acme Regional"));

        mvc.perform(get("/api/crm/v1/Accounts/31/actions/get_related_records_count").param("related_list", "MemberAccounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.counts[0].api_name").value("MemberAccounts"))
                .andExpect(jsonPath("$.counts[0].count").value(1));

        mvc.perform(get("/api/crm/v1/Contacts/41/ReportingContacts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Contact_Name").value("Dev Shah"));

        mvc.perform(get("/api/crm/v1/Leads/10/ClosedActivities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Title").value("Send summary"));

        mvc.perform(get("/api/crm/v1/Deals/51/StageHistory"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Stage").value("Negotiation"));

        mvc.perform(get("/api/crm/v1/Deals/51/ContactRoles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].Contact_Name").value("Anu Rao"));
    }

    @Test
    void enforcesAdminForDeleteAndAllowsAdminDelete() throws Exception {
        CrmUserDetails salesRep = withId(new CrmUserDetails("Sales Rep", "rep@kirancrm.local", "Sales Rep"), 2L);
        when(users.findByEmail("rep@kirancrm.local")).thenReturn(Optional.of(salesRep));

        mvc.perform(delete("/api/crm/v1/Leads/10").header("X-CRM-USER", "rep@kirancrm.local"))
                .andExpect(status().isForbidden());

        mvc.perform(delete("/api/crm/v1/Leads/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Lead deleted successfully"));
        verify(leads).deleteById(10L);
    }

    @Test
    void returnsDashboardAndReportsRollups() throws Exception {
        CrmLeadDetails lead = withId(new CrmLeadDetails("Anu", "Rao", "Acme", "anu@example.com", "999", admin), 10L);
        CrmDealDetails deal = withId(new CrmDealDetails("Acme Expansion", BigDecimal.valueOf(250000), "Qualification", 10, LocalDate.now(), admin, null, null), 51L);
        when(leads.countByConvertedFalse()).thenReturn(1L);
        when(accounts.count()).thenReturn(2L);
        when(contacts.count()).thenReturn(3L);
        when(deals.count()).thenReturn(1L);
        when(deals.findAll()).thenReturn(List.of(deal));
        when(leads.findAll()).thenReturn(List.of(lead));
        when(tasks.count()).thenReturn(4L);
        when(calls.count()).thenReturn(5L);
        when(meetings.count()).thenReturn(6L);
        when(campaigns.findAll()).thenReturn(List.of());

        mvc.perform(get("/api/crm/v1/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openLeads").value(1))
                .andExpect(jsonPath("$.pipelineAmount").value(250000));

        mvc.perform(get("/api/crm/v1/reports"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.salesPipeline.byStage[0].name").value("Qualification"))
                .andExpect(jsonPath("$.leads.byStatus.New").value(1))
                .andExpect(jsonPath("$.activities[0].count").value(4));
    }

    @Test
    void returnsZohoStyleModuleAndFieldMetadata() throws Exception {
        mvc.perform(get("/api/crm/v1/settings/modules"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modules", hasSize(8)))
                .andExpect(jsonPath("$.modules[0].api_name").value("Leads"))
                .andExpect(jsonPath("$.modules[0].singular_label").value("Lead"))
                .andExpect(jsonPath("$.modules[0].creatable").value(true));

        mvc.perform(get("/api/crm/v1/settings/modules/Leads"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modules[0].api_name").value("Leads"))
                .andExpect(jsonPath("$.modules[0].fields[0].api_name").value("Lead_Name"))
                .andExpect(jsonPath("$.modules[0].related_lists[0].api_name").value("Notes"))
                .andExpect(jsonPath("$.modules[0].related_lists[0].href").value("Leads/{ENTITYID}/Notes"))
                .andExpect(jsonPath("$.modules[0].layouts[0].api_name").value("Standard"));

        mvc.perform(get("/api/crm/v1/settings/fields").param("module", "Deals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fields[0].api_name").value("Deal_Name"))
                .andExpect(jsonPath("$.fields[4].data_type").value("picklist"))
                .andExpect(jsonPath("$.fields[4].pick_list_values[0].actual_value").value("Qualification"));

        mvc.perform(get("/api/crm/v1/settings/fields/Owner").param("module", "Contacts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fields[0].api_name").value("Owner"))
                .andExpect(jsonPath("$.fields[0].lookup.module").value("Users"));

        mvc.perform(get("/api/crm/v1/settings/related_lists").param("module", "Accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.related_lists[0].api_name").value("Contacts"))
                .andExpect(jsonPath("$.related_lists[0].module.api_name").value("Accounts"))
                .andExpect(jsonPath("$.related_lists[0].href").value("Accounts/{ENTITYID}/Contacts"))
                .andExpect(jsonPath("$.related_lists[0].status").value("visible"));

        mvc.perform(get("/api/crm/v1/settings/layouts").param("module", "Leads"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.layouts[0].api_name").value("Standard"))
                .andExpect(jsonPath("$.layouts[0].module.api_name").value("Leads"))
                .andExpect(jsonPath("$.layouts[0].sections", hasSize(2)))
                .andExpect(jsonPath("$.layouts[0].sections[0].fields[0].api_name").value("Lead_Name"));

        CrmCustomViewDetails savedView = withId(new CrmCustomViewDetails(), 81L);
        savedView.setOwner(admin);
        savedView.setModuleApiName("Deals");
        savedView.setName("Negotiation Deals");
        savedView.setFilterField("Stage");
        savedView.setFilterOperator("equals");
        savedView.setFilterValue("Negotiation");
        savedView.setRelatedFilter("Has Open Activities");
        savedView.setCriteriaExpression("(Amount:is_not_empty:)");
        savedView.setSortBy("Amount");
        savedView.setSortOrder("desc");
        savedView.setPerPage(50);
        savedView.setVisibleColumns("Deal_Name,Amount,Stage");
        when(customViews.findByOwnerAndModuleApiNameOrderByNameAsc(admin, "Deals")).thenReturn(List.of(savedView));

        mvc.perform(get("/api/crm/v1/settings/custom_views").param("module", "Deals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.custom_views", hasSize(5)))
                .andExpect(jsonPath("$.custom_views[0].api_name").value("All Deals"))
                .andExpect(jsonPath("$.custom_views[0].default").value(true))
                .andExpect(jsonPath("$.custom_views[2].criteria.field").value("Stage"))
                .andExpect(jsonPath("$.custom_views[4].id").value(81))
                .andExpect(jsonPath("$.custom_views[4].system_defined").value(false))
                .andExpect(jsonPath("$.custom_views[4].criteria.comparator").value("equals"))
                .andExpect(jsonPath("$.custom_views[4].related_filter").value("Has Open Activities"))
                .andExpect(jsonPath("$.custom_views[4].criteria_expression").value("(Amount:is_not_empty:)"))
                .andExpect(jsonPath("$.custom_views[4].fields[1]").value("Amount"));

        mvc.perform(get("/api/crm/v1/settings/modules/Unknown"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.data[0].code").value("INVALID_URL_PATTERN"))
                .andExpect(jsonPath("$.data[0].message").value("Module not found"));

        mvc.perform(get("/api/crm/v1/settings/fields"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data[0].code").value("MANDATORY_NOT_FOUND"))
                .andExpect(jsonPath("$.data[0].details.api_name").value("module"));
    }

    @Test
    void savesAndDeletesPersistedCustomViews() throws Exception {
        when(customViews.findByOwnerAndModuleApiNameAndName(admin, "Deals", "Negotiation Deals")).thenReturn(Optional.empty());
        when(customViews.save(any(CrmCustomViewDetails.class))).thenAnswer(invocation -> withId(invocation.getArgument(0), 88L));

        mvc.perform(post("/api/crm/v1/settings/custom_views")
                        .param("module", "Deals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Negotiation Deals",
                                  "filterField": "Stage",
                                  "filterOperator": "equals",
                                  "filterValue": "Negotiation",
                                  "relatedFilter": "Has Open Activities",
                                  "criteriaExpression": "(Amount:is_not_empty:)",
                                  "sortBy": "Amount",
                                  "sortOrder": "desc",
                                  "perPage": 50,
                                  "visibleColumns": ["Deal_Name", "Amount", "Stage"]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.custom_views[0].id").value(88))
                .andExpect(jsonPath("$.custom_views[0].api_name").value("Negotiation Deals"))
                .andExpect(jsonPath("$.custom_views[0].criteria.field").value("Stage"))
                .andExpect(jsonPath("$.custom_views[0].sort_order").value("desc"))
                .andExpect(jsonPath("$.custom_views[0].per_page").value(50));

        CrmCustomViewDetails savedView = withId(new CrmCustomViewDetails(), 88L);
        savedView.setOwner(admin);
        savedView.setModuleApiName("Deals");
        savedView.setName("Negotiation Deals");
        when(customViews.findById(88L)).thenReturn(Optional.of(savedView));

        mvc.perform(delete("/api/crm/v1/settings/custom_views/88"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].message").value("Custom view deleted successfully"))
                .andExpect(jsonPath("$.data[0].details.id").value(88));
        verify(customViews).delete(savedView);
    }

    @Test
    void returnsCompactApiCatalog() throws Exception {
        mvc.perform(get("/api/crm/v1/__apis"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.apis", hasSize(38)))
                .andExpect(jsonPath("$.apis[0].method").value("GET"))
                .andExpect(jsonPath("$.apis[0].path").value("/settings/modules"))
                .andExpect(jsonPath("$.apis[0].category").value("metadata"))
                .andExpect(jsonPath("$.apis[8].method").value("DELETE"))
                .andExpect(jsonPath("$.apis[8].path").value("/settings/custom_views/{viewId}"))
                .andExpect(jsonPath("$.apis[11].method").value("POST"))
                .andExpect(jsonPath("$.apis[11].path").value("/coql"));

        mvc.perform(get("/api/crm/v1/__apis").param("method", "POST").param("category", "mail"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.apis", hasSize(3)))
                .andExpect(jsonPath("$.apis[0].path").value("/emails/drafts"))
                .andExpect(jsonPath("$.apis[2].path").value("/emails/schedule"));
    }

    @SuppressWarnings("unchecked")
    private Specification<CrmLeadDetails> anyLeadSpec() {
        return any(Specification.class);
    }

    private <T> T withId(T entity, Long id) {
        ReflectionTestUtils.setField(entity, "id", id);
        return entity;
    }
}
