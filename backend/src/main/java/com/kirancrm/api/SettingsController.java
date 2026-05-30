package com.kirancrm.api;

import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/crm/v1/settings")
public class SettingsController {
    @GetMapping("/modules")
    public List<Map<String, Object>> modules() {
        return List.of(
                module("Leads", "Leads"),
                module("Contacts", "Contacts"),
                module("Accounts", "Accounts"),
                module("Deals", "Deals"),
                module("Tasks", "Tasks"),
                module("Meetings", "Meetings"),
                module("Calls", "Calls"),
                module("Campaigns", "Campaigns")
        );
    }

    @GetMapping("/fields")
    public List<String> fields(@RequestParam String module) {
        return switch (module) {
            case "Leads" -> List.of("Lead_Name", "Company", "Email", "Phone", "Lead_Source", "Lead_Status", "Owner");
            case "Contacts" -> List.of("Contact_Name", "Account_Name", "Email", "Phone", "Mobile", "Title", "Owner");
            case "Accounts" -> List.of("Account_Name", "Phone", "Website", "Industry", "Annual_Revenue", "Owner");
            case "Deals" -> List.of("Deal_Name", "Account_Name", "Contact_Name", "Amount", "Stage", "Probability", "Closing_Date", "Owner");
            default -> List.of();
        };
    }

    private Map<String, Object> module(String apiName, String displayName) {
        return Map.of("api_name", apiName, "display_name", displayName);
    }
}
