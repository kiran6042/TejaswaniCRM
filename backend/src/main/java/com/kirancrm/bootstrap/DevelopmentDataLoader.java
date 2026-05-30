package com.kirancrm.bootstrap;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmAccountDetails;
import com.kirancrm.domain.CrmContactDetails;
import com.kirancrm.domain.CrmDealDetails;
import com.kirancrm.domain.CrmLeadDetails;
import com.kirancrm.domain.CrmNoteDetails;
import com.kirancrm.domain.CrmUserDetails;
import com.kirancrm.repository.CrmAccountDetailsRepository;
import com.kirancrm.repository.CrmContactDetailsRepository;
import com.kirancrm.repository.CrmDealDetailsRepository;
import com.kirancrm.repository.CrmLeadDetailsRepository;
import com.kirancrm.repository.CrmNoteDetailsRepository;
import com.kirancrm.repository.CrmUserDetailsRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("dev")
public class DevelopmentDataLoader {
    @Bean
    CommandLineRunner seed(
            CrmUserDetailsRepository users,
            CrmAccountDetailsRepository accounts,
            CrmContactDetailsRepository contacts,
            CrmLeadDetailsRepository leads,
            CrmDealDetailsRepository deals,
            CrmNoteDetailsRepository notes
    ) {
        return args -> {
            if (users.count() > 0) {
                return;
            }

            CrmUserDetails admin = users.save(new CrmUserDetails("MAMILLA KIRANKUMAR REDDY", "admin@kirancrm.local", "Administrator"));
            CrmAccountDetails account = accounts.save(new CrmAccountDetails("ZOHO", admin, "Software", "(979) 190-5345"));
            CrmContactDetails contact = contacts.save(new CrmContactDetails("Ravi", "kumar", "ravi@example.com", "(979) 190-5345", admin, account));
            CrmLeadDetails lead = leads.save(new CrmLeadDetails("Kiran", "Reddy", "Test Company", "kiran@example.com", "9999999999", admin));
            CrmDealDetails deal = deals.save(new CrmDealDetails("ZOHO-", new BigDecimal("3420000.00"), "Value Proposition", 40, LocalDate.now().plusMonths(2), admin, account, contact));

            notes.save(new CrmNoteDetails(RelatedModule.Leads, lead.getId(), "Initial lead captured from website.", admin));
            notes.save(new CrmNoteDetails(RelatedModule.Accounts, account.getId(), "Account created as a sample company record.", admin));
            notes.save(new CrmNoteDetails(RelatedModule.Deals, deal.getId(), "Deal is currently in Value Proposition stage.", admin));
        };
    }
}
