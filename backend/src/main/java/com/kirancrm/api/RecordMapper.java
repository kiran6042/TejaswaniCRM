package com.kirancrm.api;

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
import java.util.LinkedHashMap;
import java.util.Map;

public final class RecordMapper {
    private RecordMapper() {
    }

    public static Map<String, Object> lead(CrmLeadDetails lead) {
        Map<String, Object> record = base(lead.getId(), lead.getOwner());
        record.put("Lead_Name", lead.getLeadName());
        record.put("First_Name", lead.getFirstName());
        record.put("Last_Name", lead.getLastName());
        record.put("Company", lead.getCompany());
        record.put("Email", lead.getEmail());
        record.put("Phone", lead.getPhone());
        record.put("Lead_Source", lead.getLeadSource());
        record.put("Lead_Status", lead.getLeadStatus());
        record.put("Rating", lead.getRating());
        record.put("Annual_Revenue", lead.getAnnualRevenue());
        record.put("Salutation", lead.getSalutation());
        record.put("Title", lead.getTitle());
        record.put("Mobile", lead.getMobile());
        record.put("Fax", lead.getFax());
        record.put("Website", lead.getWebsite());
        record.put("Industry", lead.getIndustry());
        record.put("Number_of_Employees", lead.getNumberOfEmployees());
        record.put("Secondary_Email", lead.getSecondaryEmail());
        record.put("Street", lead.getStreet());
        record.put("City", lead.getCity());
        record.put("State", lead.getState());
        record.put("Country", lead.getCountry());
        record.put("Zip_Code", lead.getZipCode());
        record.put("Description", lead.getDescription());
        record.put("Converted", lead.isConverted());
        record.put("Converted_Time", lead.getConvertedAt());
        record.put("Converted_Account_Id", lead.getConvertedAccountId());
        record.put("Converted_Contact_Id", lead.getConvertedContactId());
        record.put("Converted_Deal_Id", lead.getConvertedDealId());
        record.put("Created_Time", lead.getCreatedAt());
        record.put("Modified_Time", lead.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> account(CrmAccountDetails account) {
        Map<String, Object> record = base(account.getId(), account.getOwner());
        record.put("Account_Name", account.getName());
        record.put("Account_Type", account.getAccountType());
        record.put("Parent_Account_Id", account.getParentAccount() == null ? null : account.getParentAccount().getId());
        record.put("Parent_Account", account.getParentAccount() == null ? null : account.getParentAccount().getName());
        record.put("Account_Number", account.getAccountNumber());
        record.put("Account_Site", account.getAccountSite());
        record.put("Industry", account.getIndustry());
        record.put("Website", account.getWebsite());
        record.put("Phone", account.getPhone());
        record.put("Annual_Revenue", account.getAnnualRevenue());
        record.put("Employees", account.getEmployees());
        record.put("Fax", account.getFax());
        record.put("Ownership", account.getOwnership());
        record.put("Rating", account.getRating());
        record.put("SIC_Code", account.getSicCode());
        record.put("Ticker_Symbol", account.getTickerSymbol());
        record.put("Billing_Street", account.getBillingStreet());
        record.put("Billing_City", account.getBillingCity());
        record.put("Billing_State", account.getBillingState());
        record.put("Billing_Country", account.getBillingCountry());
        record.put("Billing_Zip", account.getBillingZip());
        record.put("Shipping_Street", account.getShippingStreet());
        record.put("Shipping_City", account.getShippingCity());
        record.put("Shipping_State", account.getShippingState());
        record.put("Shipping_Country", account.getShippingCountry());
        record.put("Shipping_Zip", account.getShippingZip());
        record.put("Description", account.getDescription());
        record.put("Created_Time", account.getCreatedAt());
        record.put("Modified_Time", account.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> contact(CrmContactDetails contact) {
        Map<String, Object> record = base(contact.getId(), contact.getOwner());
        record.put("Contact_Name", contact.getFullName());
        record.put("First_Name", contact.getFirstName());
        record.put("Last_Name", contact.getLastName());
        record.put("Account_Id", contact.getAccount() == null ? null : contact.getAccount().getId());
        record.put("Account_Name", contact.getAccount() == null ? null : contact.getAccount().getName());
        record.put("Email", contact.getEmail());
        record.put("Phone", contact.getPhone());
        record.put("Mobile", contact.getMobile());
        record.put("Title", contact.getTitle());
        record.put("Department", contact.getDepartment());
        record.put("Reports_To_Contact_Id", contact.getReportsToContact() == null ? null : contact.getReportsToContact().getId());
        record.put("Reports_To", contact.getReportsToContact() == null ? null : contact.getReportsToContact().getFullName());
        record.put("Salutation", contact.getSalutation());
        record.put("Lead_Source", contact.getLeadSource());
        record.put("Assistant", contact.getAssistant());
        record.put("Assistant_Phone", contact.getAssistantPhone());
        record.put("Date_of_Birth", contact.getDateOfBirth());
        record.put("Home_Phone", contact.getHomePhone());
        record.put("Other_Phone", contact.getOtherPhone());
        record.put("Fax", contact.getFax());
        record.put("Secondary_Email", contact.getSecondaryEmail());
        record.put("Skype_ID", contact.getSkypeId());
        record.put("Twitter", contact.getTwitter());
        record.put("Mailing_Street", contact.getMailingStreet());
        record.put("Mailing_City", contact.getMailingCity());
        record.put("Mailing_State", contact.getMailingState());
        record.put("Mailing_Country", contact.getMailingCountry());
        record.put("Mailing_Zip", contact.getMailingZip());
        record.put("Other_Street", contact.getOtherStreet());
        record.put("Other_City", contact.getOtherCity());
        record.put("Other_State", contact.getOtherState());
        record.put("Other_Country", contact.getOtherCountry());
        record.put("Other_Zip", contact.getOtherZip());
        record.put("Description", contact.getDescription());
        record.put("Created_Time", contact.getCreatedAt());
        record.put("Modified_Time", contact.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> deal(CrmDealDetails deal) {
        Map<String, Object> record = base(deal.getId(), deal.getOwner());
        record.put("Deal_Name", deal.getName());
        record.put("Account_Id", deal.getAccount() == null ? null : deal.getAccount().getId());
        record.put("Account_Name", deal.getAccount() == null ? null : deal.getAccount().getName());
        record.put("Contact_Id", deal.getContact() == null ? null : deal.getContact().getId());
        record.put("Contact_Name", deal.getContact() == null ? null : deal.getContact().getFullName());
        record.put("Amount", deal.getAmount());
        record.put("Stage", deal.getStage());
        record.put("Probability", deal.getProbability());
        record.put("Expected_Revenue", deal.getExpectedRevenue());
        record.put("Closing_Date", deal.getClosingDate());
        record.put("Type", deal.getType());
        record.put("Next_Step", deal.getNextStep());
        record.put("Campaign_Source", deal.getCampaignSource());
        record.put("Sales_Cycle_Duration", deal.getSalesCycleDuration());
        record.put("Overall_Sales_Duration", deal.getOverallSalesDuration());
        record.put("Description", deal.getDescription());
        record.put("Created_Time", deal.getCreatedAt());
        record.put("Modified_Time", deal.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> task(CrmTaskDetails task) {
        Map<String, Object> record = base(task.getId(), task.getOwner());
        record.put("Subject", task.getSubject());
        record.put("Status", task.getStatus());
        record.put("Priority", task.getPriority());
        record.put("Due_Date", task.getDueDate());
        record.put("Related_Module", task.getRelatedModule());
        record.put("Related_Record_Id", task.getRelatedRecordId());
        record.put("Created_Time", task.getCreatedAt());
        record.put("Modified_Time", task.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> call(CrmCallDetails call) {
        Map<String, Object> record = base(call.getId(), call.getOwner());
        record.put("Subject", call.getSubject());
        record.put("Call_Type", call.getCallType());
        record.put("Call_Start_Time", call.getCallStartTime());
        record.put("Call_Duration", call.getCallDuration());
        record.put("Related_Module", call.getRelatedModule());
        record.put("Related_Record_Id", call.getRelatedRecordId());
        record.put("Created_Time", call.getCreatedAt());
        record.put("Modified_Time", call.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> meeting(CrmMeetingDetails meeting) {
        Map<String, Object> record = base(meeting.getId(), meeting.getOwner());
        record.put("Title", meeting.getTitle());
        record.put("Start_Time", meeting.getStartTime());
        record.put("End_Time", meeting.getEndTime());
        record.put("Location", meeting.getLocation());
        record.put("Related_Module", meeting.getRelatedModule());
        record.put("Related_Record_Id", meeting.getRelatedRecordId());
        record.put("Created_Time", meeting.getCreatedAt());
        record.put("Modified_Time", meeting.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> campaign(CrmCampaignDetails campaign) {
        Map<String, Object> record = base(campaign.getId(), campaign.getOwner());
        record.put("Campaign_Name", campaign.getName());
        record.put("Type", campaign.getType());
        record.put("Status", campaign.getStatus());
        record.put("Start_Date", campaign.getStartDate());
        record.put("End_Date", campaign.getEndDate());
        record.put("Budgeted_Cost", campaign.getBudgetedCost());
        record.put("Actual_Cost", campaign.getActualCost());
        record.put("Expected_Revenue", campaign.getExpectedRevenue());
        record.put("Created_Time", campaign.getCreatedAt());
        record.put("Modified_Time", campaign.getUpdatedAt());
        return record;
    }

    public static Map<String, Object> note(CrmNoteDetails note) {
        Map<String, Object> record = new LinkedHashMap<>();
        record.put("id", note.getId());
        record.put("Note_Content", note.getBody());
        record.put("Parent_Module", note.getRelatedModule());
        record.put("Parent_Id", note.getRelatedRecordId());
        record.put("Created_By", owner(note.getAuthor()));
        record.put("Created_Time", note.getCreatedAt());
        return record;
    }

    public static Map<String, Object> attachment(CrmAttachmentDetails attachment) {
        Map<String, Object> record = new LinkedHashMap<>();
        record.put("id", attachment.getId());
        record.put("Attachment_Name", attachment.getName());
        record.put("File_Type", attachment.getFileType());
        record.put("File_Size", attachment.getFileSize());
        record.put("Parent_Module", attachment.getRelatedModule());
        record.put("Parent_Id", attachment.getRelatedRecordId());
        record.put("Owner", owner(attachment.getOwner()));
        record.put("Created_Time", attachment.getCreatedAt());
        return record;
    }

    public static Map<String, Object> email(CrmMailDetails email) {
        Map<String, Object> record = new LinkedHashMap<>();
        record.put("id", email.getId());
        record.put("Mail_Type", email.getMailType());
        record.put("Subject", email.getSubject());
        record.put("To", email.getRecipients());
        record.put("Body", email.getBody());
        record.put("Status", email.getStatus());
        record.put("Provider_Status", email.getProviderStatus());
        record.put("Error_Message", email.getErrorMessage());
        record.put("Parent_Module", email.getRelatedModule());
        record.put("Parent_Id", email.getRelatedRecordId());
        record.put("Owner", owner(email.getOwner()));
        record.put("Scheduled_Time", email.getScheduledAt());
        record.put("Sent_Time", email.getSentAt());
        record.put("Created_Time", email.getCreatedAt());
        return record;
    }

    private static Map<String, Object> base(Long id, CrmUserDetails owner) {
        Map<String, Object> record = new LinkedHashMap<>();
        record.put("id", id);
        record.put("Owner", owner(owner));
        return record;
    }

    private static OwnerDto owner(CrmUserDetails user) {
        return user == null ? null : new OwnerDto(user.getId(), user.getName(), user.getEmail());
    }
}
