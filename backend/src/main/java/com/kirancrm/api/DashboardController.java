package com.kirancrm.api;

import com.kirancrm.repository.CrmAccountDetailsRepository;
import com.kirancrm.repository.CrmContactDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import java.math.BigDecimal;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/crm/v1/dashboard")
public class DashboardController {
    private final CrmLeadDetailsRepository leads;
    private final CrmAccountDetailsRepository accounts;
    private final CrmContactDetailsRepository contacts;
    private final CrmDealDetailsRepository deals;

    public DashboardController(CrmLeadDetailsRepository leads, CrmAccountDetailsRepository accounts, CrmContactDetailsRepository contacts, CrmDealDetailsRepository deals) {
        this.leads = leads;
        this.accounts = accounts;
        this.contacts = contacts;
        this.deals = deals;
    }

    @GetMapping
    public Map<String, Object> dashboard() {
        BigDecimal pipeline = deals.findAll().stream()
                .map(deal -> deal.getAmount() == null ? BigDecimal.ZERO : deal.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
                "openLeads", leads.countByConvertedFalse(),
                "accounts", accounts.count(),
                "contacts", contacts.count(),
                "deals", deals.count(),
                "pipelineAmount", pipeline
        );
    }
}
