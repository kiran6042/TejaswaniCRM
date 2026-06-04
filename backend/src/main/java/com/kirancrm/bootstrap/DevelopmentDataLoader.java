package com.kirancrm.bootstrap;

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
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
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
            CrmTaskDetailsRepository tasks,
            CrmCallDetailsRepository calls,
            CrmMeetingDetailsRepository meetings,
            CrmCampaignDetailsRepository campaigns,
            CrmNoteDetailsRepository notes
    ) {
        return args -> {
            CrmUserDetails admin = users.findByEmail("admin@kirancrm.local")
                    .orElseGet(() -> users.save(new CrmUserDetails("MAMILLA KIRANKUMAR REDDY", "admin@kirancrm.local", "Administrator")));
            CrmUserDetails salesRep = users.findByEmail("sales@kirancrm.local")
                    .orElseGet(() -> users.save(new CrmUserDetails("Sales Rep One", "sales@kirancrm.local", "Sales Rep")));
            CrmUserDetails supportRep = users.findByEmail("support@kirancrm.local")
                    .orElseGet(() -> users.save(new CrmUserDetails("Support Manager", "support@kirancrm.local", "Sales Manager")));
            List<CrmUserDetails> owners = List.of(admin, salesRep, supportRep);

            List<CrmAccountDetails> seededAccounts = seedAccounts(accounts, owners);
            List<CrmContactDetails> seededContacts = seedContacts(contacts, owners, seededAccounts);
            List<CrmCampaignDetails> seededCampaigns = seedCampaigns(campaigns, owners);
            List<CrmLeadDetails> seededLeads = seedLeads(leads, owners);
            List<CrmDealDetails> seededDeals = seedDeals(deals, owners, seededAccounts, seededContacts, seededCampaigns);
            seedTasks(tasks, owners, seededLeads, seededAccounts, seededContacts, seededDeals);
            seedCalls(calls, owners, seededLeads, seededAccounts, seededContacts, seededDeals);
            seedMeetings(meetings, owners, seededLeads, seededAccounts, seededContacts, seededDeals);
            seedNotes(notes, admin, seededLeads, seededAccounts, seededDeals);
        };
    }

    private List<CrmAccountDetails> seedAccounts(CrmAccountDetailsRepository accounts, List<CrmUserDetails> owners) {
        List<CrmAccountDetails> existing = accounts.findAll();
        if (existing.size() >= 100) {
            return existing;
        }
        String[] industries = {"Software", "Manufacturing", "Financial Services", "Healthcare", "Education", "Retail", "Logistics", "Real Estate"};
        String[] cities = {"Hyderabad", "Bengaluru", "Pune", "Mumbai", "Chennai", "Delhi", "Kochi", "Ahmedabad"};
        String[] ratings = {"Hot", "Warm", "Cold"};
        for (int i = existing.size() + 1; i <= 100; i++) {
            CrmAccountDetails account = new CrmAccountDetails("Kiran Demo Account " + number(i), owner(owners, i), industries[i % industries.length], phone(i));
            account.setAccountType(i % 4 == 0 ? "Partner" : "Customer");
            account.setAccountNumber("ACC-" + number(i));
            account.setAccountSite(cities[i % cities.length] + " office");
            account.setWebsite("https://account" + number(i) + ".example.com");
            account.setAnnualRevenue(BigDecimal.valueOf(750000L + (long) i * 185000L));
            account.setEmployees(25 + (i * 13) % 950);
            account.setOwnership(i % 3 == 0 ? "Private" : "Public");
            account.setRating(ratings[i % ratings.length]);
            account.setBillingCity(cities[i % cities.length]);
            account.setBillingState(stateFor(i));
            account.setBillingCountry("India");
            account.setShippingCity(cities[(i + 2) % cities.length]);
            account.setShippingState(stateFor(i + 2));
            account.setShippingCountry("India");
            account.setDescription("Seeded account for demos with industry, territory, revenue, and contact linkage.");
            existing.add(accounts.save(account));
        }
        return existing;
    }

    private List<CrmContactDetails> seedContacts(CrmContactDetailsRepository contacts, List<CrmUserDetails> owners, List<CrmAccountDetails> accounts) {
        List<CrmContactDetails> existing = contacts.findAll();
        if (existing.size() >= 100) {
            return existing;
        }
        String[] firstNames = {"Aarav", "Ananya", "Vihaan", "Isha", "Rohan", "Neha", "Arjun", "Meera", "Dev", "Saanvi"};
        String[] lastNames = {"Rao", "Sharma", "Iyer", "Patel", "Menon", "Kumar", "Reddy", "Nair", "Das", "Mehta"};
        String[] departments = {"Sales", "Finance", "Operations", "IT", "Procurement", "Customer Success"};
        for (int i = existing.size() + 1; i <= 100; i++) {
            CrmContactDetails contact = new CrmContactDetails(
                    firstNames[i % firstNames.length],
                    lastNames[(i + 3) % lastNames.length],
                    "contact" + number(i) + "@kirandemo.example",
                    phone(i + 200),
                    owner(owners, i),
                    accounts.get((i - 1) % accounts.size()));
            contact.setTitle(i % 3 == 0 ? "VP Operations" : i % 3 == 1 ? "Procurement Manager" : "Sales Director");
            contact.setDepartment(departments[i % departments.length]);
            contact.setLeadSource(i % 2 == 0 ? "Website" : "Trade Show");
            contact.setMobile(phone(i + 400));
            contact.setMailingCity(cityFor(i));
            contact.setMailingState(stateFor(i));
            contact.setMailingCountry("India");
            contact.setDescription("Seeded buying-committee contact linked to account and opportunity workflows.");
            existing.add(contacts.save(contact));
        }
        return existing;
    }

    private List<CrmCampaignDetails> seedCampaigns(CrmCampaignDetailsRepository campaigns, List<CrmUserDetails> owners) {
        List<CrmCampaignDetails> existing = campaigns.findAll();
        if (existing.size() >= 100) {
            return existing;
        }
        String[] types = {"Webinar", "Email", "Trade Show", "Partner", "Referral"};
        String[] statuses = {"Planning", "Active", "Completed", "Paused"};
        for (int i = existing.size() + 1; i <= 100; i++) {
            LocalDate start = LocalDate.now().minusDays(30).plusDays(i);
            CrmCampaignDetails campaign = new CrmCampaignDetails("Kiran Demo Campaign " + number(i), types[i % types.length], statuses[i % statuses.length], start, start.plusDays(21), owner(owners, i));
            campaign.setBudgetedCost(BigDecimal.valueOf(25000L + (long) i * 1750L));
            campaign.setActualCost(BigDecimal.valueOf(18000L + (long) i * 1400L));
            campaign.setExpectedRevenue(BigDecimal.valueOf(125000L + (long) i * 12000L));
            campaign.setDescription("Seeded campaign with budget, actual cost, expected revenue, and linked lead/deal sources.");
            existing.add(campaigns.save(campaign));
        }
        return existing;
    }

    private List<CrmLeadDetails> seedLeads(CrmLeadDetailsRepository leads, List<CrmUserDetails> owners) {
        List<CrmLeadDetails> existing = leads.findAll();
        if (existing.size() >= 100) {
            return existing;
        }
        String[] sources = {"Website", "Trade Show", "Webinar", "Partner", "Referral"};
        String[] statuses = {"New", "Contacted", "Qualified", "Lost", "Nurture"};
        String[] industries = {"Software", "Manufacturing", "Healthcare", "Education", "Retail"};
        for (int i = existing.size() + 1; i <= 100; i++) {
            CrmLeadDetails lead = new CrmLeadDetails("Lead" + number(i), "Prospect", "Kiran Prospect Co " + number(i), "lead" + number(i) + "@kirandemo.example", phone(i + 600), owner(owners, i));
            lead.setLeadSource(sources[i % sources.length]);
            lead.setLeadStatus(statuses[i % statuses.length]);
            lead.setRating(i % 4 == 0 ? "Hot" : i % 4 == 1 ? "Warm" : "Cold");
            lead.setAnnualRevenue(BigDecimal.valueOf(300000L + (long) i * 95000L));
            lead.setTitle(i % 2 == 0 ? "Founder" : "Sales Head");
            lead.setMobile(phone(i + 700));
            lead.setWebsite("https://prospect" + number(i) + ".example.com");
            lead.setIndustry(industries[i % industries.length]);
            lead.setNumberOfEmployees(10 + (i * 9) % 800);
            lead.setCity(cityFor(i));
            lead.setState(stateFor(i));
            lead.setCountry("India");
            lead.setDescription("Seeded lead with source, status, score-relevant fields, and follow-up activity.");
            existing.add(leads.save(lead));
        }
        return existing;
    }

    private List<CrmDealDetails> seedDeals(CrmDealDetailsRepository deals, List<CrmUserDetails> owners, List<CrmAccountDetails> accounts, List<CrmContactDetails> contacts, List<CrmCampaignDetails> campaigns) {
        List<CrmDealDetails> existing = deals.findAll();
        if (existing.size() >= 100) {
            return existing;
        }
        String[] stages = {"Qualification", "Needs Analysis", "Value Proposition", "Proposal/Price Quote", "Negotiation", "Closed Won", "Closed Lost"};
        for (int i = existing.size() + 1; i <= 100; i++) {
            String stage = stages[i % stages.length];
            int probability = probabilityFor(stage);
            CrmDealDetails deal = new CrmDealDetails(
                    "Kiran Demo Deal " + number(i),
                    BigDecimal.valueOf(85000L + (long) i * 22500L),
                    stage,
                    probability,
                    LocalDate.now().plusDays(15 + i),
                    owner(owners, i),
                    accounts.get((i - 1) % accounts.size()),
                    contacts.get((i - 1) % contacts.size()));
            deal.setType(i % 3 == 0 ? "New Business" : "Existing Business");
            deal.setNextStep(i % 2 == 0 ? "Send commercial proposal" : "Schedule decision-maker review");
            deal.setCampaignSource(campaigns.get((i - 1) % campaigns.size()).getName());
            deal.setSalesCycleDuration(14 + i % 45);
            deal.setOverallSalesDuration(20 + i % 75);
            deal.setDescription("Seeded opportunity linked to account, contact, campaign, and forecast workflows.");
            existing.add(deals.save(deal));
        }
        return existing;
    }

    private void seedTasks(CrmTaskDetailsRepository tasks, List<CrmUserDetails> owners, List<CrmLeadDetails> leads, List<CrmAccountDetails> accounts, List<CrmContactDetails> contacts, List<CrmDealDetails> deals) {
        if (tasks.count() >= 100) {
            return;
        }
        String[] statuses = {"Not Started", "In Progress", "Waiting", "Completed"};
        String[] priorities = {"High", "Normal", "Low"};
        for (int i = (int) tasks.count() + 1; i <= 100; i++) {
            RelatedTarget target = relatedTarget(i, leads, accounts, contacts, deals);
            tasks.save(new CrmTaskDetails("Kiran Demo Task " + number(i) + " - " + target.name(), LocalDate.now().plusDays(i % 30), statuses[i % statuses.length], priorities[i % priorities.length], owner(owners, i), target.module(), target.id()));
        }
    }

    private void seedCalls(CrmCallDetailsRepository calls, List<CrmUserDetails> owners, List<CrmLeadDetails> leads, List<CrmAccountDetails> accounts, List<CrmContactDetails> contacts, List<CrmDealDetails> deals) {
        if (calls.count() >= 100) {
            return;
        }
        for (int i = (int) calls.count() + 1; i <= 100; i++) {
            RelatedTarget target = relatedTarget(i, leads, accounts, contacts, deals);
            calls.save(new CrmCallDetails("Discovery call " + number(i) + " - " + target.name(), i % 2 == 0 ? "Outbound" : "Inbound", LocalDateTime.now().minusDays(i % 20).plusHours(i % 8), (12 + i % 35) + " mins", owner(owners, i), target.module(), target.id()));
        }
    }

    private void seedMeetings(CrmMeetingDetailsRepository meetings, List<CrmUserDetails> owners, List<CrmLeadDetails> leads, List<CrmAccountDetails> accounts, List<CrmContactDetails> contacts, List<CrmDealDetails> deals) {
        if (meetings.count() >= 100) {
            return;
        }
        for (int i = (int) meetings.count() + 1; i <= 100; i++) {
            RelatedTarget target = relatedTarget(i, leads, accounts, contacts, deals);
            LocalDateTime start = LocalDateTime.now().plusDays(i % 21).withHour(10 + i % 6).withMinute(0).withSecond(0).withNano(0);
            meetings.save(new CrmMeetingDetails("Stakeholder meeting " + number(i) + " - " + target.name(), start, start.plusMinutes(45), cityFor(i) + " / Online", owner(owners, i), target.module(), target.id()));
        }
    }

    private void seedNotes(CrmNoteDetailsRepository notes, CrmUserDetails admin, List<CrmLeadDetails> leads, List<CrmAccountDetails> accounts, List<CrmDealDetails> deals) {
        if (notes.count() >= 100) {
            return;
        }
        for (int i = (int) notes.count() + 1; i <= 100; i++) {
            if (i % 3 == 0) {
                CrmDealDetails deal = deals.get((i - 1) % deals.size());
                notes.save(new CrmNoteDetails(RelatedModule.Deals, deal.getId(), "Seed note " + number(i) + ": validate budget, authority, need, and timeline.", admin));
            } else if (i % 3 == 1) {
                CrmLeadDetails lead = leads.get((i - 1) % leads.size());
                notes.save(new CrmNoteDetails(RelatedModule.Leads, lead.getId(), "Seed note " + number(i) + ": capture qualification context and next action.", admin));
            } else {
                CrmAccountDetails account = accounts.get((i - 1) % accounts.size());
                notes.save(new CrmNoteDetails(RelatedModule.Accounts, account.getId(), "Seed note " + number(i) + ": account planning update for demo data.", admin));
            }
        }
    }

    private RelatedTarget relatedTarget(int index, List<CrmLeadDetails> leads, List<CrmAccountDetails> accounts, List<CrmContactDetails> contacts, List<CrmDealDetails> deals) {
        return switch (index % 4) {
            case 0 -> new RelatedTarget(RelatedModule.Deals, deals.get((index - 1) % deals.size()).getId(), deals.get((index - 1) % deals.size()).getName());
            case 1 -> new RelatedTarget(RelatedModule.Leads, leads.get((index - 1) % leads.size()).getId(), leads.get((index - 1) % leads.size()).getLeadName());
            case 2 -> new RelatedTarget(RelatedModule.Accounts, accounts.get((index - 1) % accounts.size()).getId(), accounts.get((index - 1) % accounts.size()).getName());
            default -> new RelatedTarget(RelatedModule.Contacts, contacts.get((index - 1) % contacts.size()).getId(), contacts.get((index - 1) % contacts.size()).getFullName());
        };
    }

    private CrmUserDetails owner(List<CrmUserDetails> owners, int index) {
        return owners.get((index - 1) % owners.size());
    }

    private String number(int value) {
        return String.format("%03d", value);
    }

    private String phone(int value) {
        return "9" + String.format("%09d", 700000000 + value);
    }

    private String cityFor(int index) {
        String[] cities = {"Hyderabad", "Bengaluru", "Pune", "Mumbai", "Chennai", "Delhi", "Kochi", "Ahmedabad"};
        return cities[index % cities.length];
    }

    private String stateFor(int index) {
        String[] states = {"Telangana", "Karnataka", "Maharashtra", "Tamil Nadu", "Delhi", "Kerala", "Gujarat"};
        return states[index % states.length];
    }

    private int probabilityFor(String stage) {
        return switch (stage) {
            case "Needs Analysis" -> 20;
            case "Value Proposition" -> 40;
            case "Proposal/Price Quote" -> 50;
            case "Negotiation" -> 60;
            case "Closed Won" -> 100;
            case "Closed Lost" -> 0;
            default -> 10;
        };
    }

    private record RelatedTarget(RelatedModule module, Long id, String name) {
    }
}
