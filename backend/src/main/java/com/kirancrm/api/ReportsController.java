package com.kirancrm.api;

import com.kirancrm.domain.CrmCampaignDetails;
import com.kirancrm.domain.CrmDealDetails;
import com.kirancrm.domain.CrmLeadDetails;
import com.kirancrm.repository.CrmCallDetailsRepository;
import com.kirancrm.repository.CrmCampaignDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import com.kirancrm.repository.CrmMeetingDetailsRepository;
import com.kirancrm.repository.CrmTaskDetailsRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/crm/v1/reports")
public class ReportsController {
    private final CrmLeadDetailsRepository leads;
    private final CrmDealDetailsRepository deals;
    private final CrmTaskDetailsRepository tasks;
    private final CrmCallDetailsRepository calls;
    private final CrmMeetingDetailsRepository meetings;
    private final CrmCampaignDetailsRepository campaigns;

    public ReportsController(
            CrmLeadDetailsRepository leads,
            CrmDealDetailsRepository deals,
            CrmTaskDetailsRepository tasks,
            CrmCallDetailsRepository calls,
            CrmMeetingDetailsRepository meetings,
            CrmCampaignDetailsRepository campaigns
    ) {
        this.leads = leads;
        this.deals = deals;
        this.tasks = tasks;
        this.calls = calls;
        this.meetings = meetings;
        this.campaigns = campaigns;
    }

    @GetMapping
    public Map<String, Object> reports() {
        List<CrmDealDetails> dealList = deals.findAll();
        List<CrmLeadDetails> leadList = leads.findAll();
        List<CrmCampaignDetails> campaignList = campaigns.findAll();

        BigDecimal pipeline = dealList.stream()
                .map(deal -> deal.getAmount() == null ? BigDecimal.ZERO : deal.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal expectedRevenue = dealList.stream()
                .map(deal -> deal.getExpectedRevenue() == null ? BigDecimal.ZERO : deal.getExpectedRevenue())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "salesPipeline", Map.of(
                        "totalAmount", pipeline,
                        "expectedRevenue", expectedRevenue,
                        "byStage", groupDealsByStage(dealList)
                ),
                "leads", Map.of(
                        "byStatus", countBy(leadList, lead -> defaultText(lead.getLeadStatus(), "Unknown")),
                        "bySource", countBy(leadList, lead -> defaultText(lead.getLeadSource(), "Unknown"))
                ),
                "activities", List.of(
                        Map.of("name", "Tasks", "count", tasks.count()),
                        Map.of("name", "Calls", "count", calls.count()),
                        Map.of("name", "Meetings", "count", meetings.count())
                ),
                "campaigns", campaignList.stream()
                        .sorted(Comparator.comparing(CrmCampaignDetails::getCreatedAt).reversed())
                        .map(this::campaignPerformance)
                        .toList()
        );
    }

    private List<Map<String, Object>> groupDealsByStage(List<CrmDealDetails> deals) {
        Map<String, List<CrmDealDetails>> grouped = deals.stream()
                .collect(Collectors.groupingBy(deal -> defaultText(deal.getStage(), "Qualification"), LinkedHashMap::new, Collectors.toList()));
        return grouped.entrySet().stream()
                .map(entry -> Map.<String, Object>of(
                        "name", entry.getKey(),
                        "count", entry.getValue().size(),
                        "amount", entry.getValue().stream()
                                .map(deal -> deal.getAmount() == null ? BigDecimal.ZERO : deal.getAmount())
                                .reduce(BigDecimal.ZERO, BigDecimal::add),
                        "expectedRevenue", entry.getValue().stream()
                                .map(deal -> deal.getExpectedRevenue() == null ? BigDecimal.ZERO : deal.getExpectedRevenue())
                                .reduce(BigDecimal.ZERO, BigDecimal::add)
                ))
                .toList();
    }

    private Map<String, Long> countBy(List<CrmLeadDetails> leads, java.util.function.Function<CrmLeadDetails, String> classifier) {
        return leads.stream()
                .collect(Collectors.groupingBy(classifier, LinkedHashMap::new, Collectors.counting()));
    }

    private Map<String, Object> campaignPerformance(CrmCampaignDetails campaign) {
        return Map.of(
                "id", campaign.getId(),
                "name", campaign.getName(),
                "type", defaultText(campaign.getType(), ""),
                "status", defaultText(campaign.getStatus(), ""),
                "budgetedCost", campaign.getBudgetedCost() == null ? BigDecimal.ZERO : campaign.getBudgetedCost(),
                "actualCost", campaign.getActualCost() == null ? BigDecimal.ZERO : campaign.getActualCost(),
                "expectedRevenue", campaign.getExpectedRevenue() == null ? BigDecimal.ZERO : campaign.getExpectedRevenue()
        );
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
