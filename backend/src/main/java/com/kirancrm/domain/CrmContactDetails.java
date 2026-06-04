package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "CrmContactDetails")
public class CrmContactDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private CrmAccountDetails account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reports_to_contact_id")
    private CrmContactDetails reportsToContact;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(length = 180)
    private String email;

    @Column(length = 60)
    private String phone;

    @Column(length = 60)
    private String mobile;

    @Column(length = 120)
    private String title;

    @Column(length = 120)
    private String department;

    @Column(length = 40)
    private String salutation;
    @Column(name = "lead_source", length = 80)
    private String leadSource;
    @Column(name = "assistant", length = 120)
    private String assistant;
    @Column(name = "assistant_phone", length = 60)
    private String assistantPhone;
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;
    @Column(name = "home_phone", length = 60)
    private String homePhone;
    @Column(name = "other_phone", length = 60)
    private String otherPhone;
    @Column(length = 60)
    private String fax;
    @Column(name = "secondary_email", length = 180)
    private String secondaryEmail;
    @Column(name = "skype_id", length = 120)
    private String skypeId;
    @Column(length = 120)
    private String twitter;
    @Column(name = "mailing_street", length = 240)
    private String mailingStreet;
    @Column(name = "mailing_city", length = 100)
    private String mailingCity;
    @Column(name = "mailing_state", length = 100)
    private String mailingState;
    @Column(name = "mailing_country", length = 100)
    private String mailingCountry;
    @Column(name = "mailing_zip", length = 30)
    private String mailingZip;
    @Column(name = "other_street", length = 240)
    private String otherStreet;
    @Column(name = "other_city", length = 100)
    private String otherCity;
    @Column(name = "other_state", length = 100)
    private String otherState;
    @Column(name = "other_country", length = 100)
    private String otherCountry;
    @Column(name = "other_zip", length = 30)
    private String otherZip;

    @Column(length = 800)
    private String description;

    protected CrmContactDetails() {
    }

    public CrmContactDetails(String firstName, String lastName, String email, String phone, CrmUserDetails owner, CrmAccountDetails account) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.owner = owner;
        this.account = account;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public CrmAccountDetails getAccount() {
        return account;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getFullName() {
        return ((firstName == null ? "" : firstName + " ") + lastName).trim();
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getMobile() {
        return mobile;
    }

    public String getTitle() {
        return title;
    }

    public String getDepartment() {
        return department;
    }

    public CrmContactDetails getReportsToContact() {
        return reportsToContact;
    }

    public String getSalutation() {
        return salutation;
    }

    public String getLeadSource() {
        return leadSource;
    }

    public String getAssistant() {
        return assistant;
    }

    public String getAssistantPhone() {
        return assistantPhone;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public String getHomePhone() {
        return homePhone;
    }

    public String getOtherPhone() {
        return otherPhone;
    }

    public String getFax() {
        return fax;
    }

    public String getSecondaryEmail() {
        return secondaryEmail;
    }

    public String getSkypeId() {
        return skypeId;
    }

    public String getTwitter() {
        return twitter;
    }

    public String getMailingStreet() {
        return mailingStreet;
    }

    public String getMailingCity() {
        return mailingCity;
    }

    public String getMailingState() {
        return mailingState;
    }

    public String getMailingCountry() {
        return mailingCountry;
    }

    public String getMailingZip() {
        return mailingZip;
    }

    public String getOtherStreet() {
        return otherStreet;
    }

    public String getOtherCity() {
        return otherCity;
    }

    public String getOtherState() {
        return otherState;
    }

    public String getOtherCountry() {
        return otherCountry;
    }

    public String getOtherZip() {
        return otherZip;
    }

    public String getDescription() {
        return description;
    }

    public void setAccount(CrmAccountDetails account) {
        this.account = account;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public void setReportsToContact(CrmContactDetails reportsToContact) {
        this.reportsToContact = reportsToContact;
    }

    public void setSalutation(String salutation) {
        this.salutation = salutation;
    }

    public void setLeadSource(String leadSource) {
        this.leadSource = leadSource;
    }

    public void setAssistant(String assistant) {
        this.assistant = assistant;
    }

    public void setAssistantPhone(String assistantPhone) {
        this.assistantPhone = assistantPhone;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public void setHomePhone(String homePhone) {
        this.homePhone = homePhone;
    }

    public void setOtherPhone(String otherPhone) {
        this.otherPhone = otherPhone;
    }

    public void setFax(String fax) {
        this.fax = fax;
    }

    public void setSecondaryEmail(String secondaryEmail) {
        this.secondaryEmail = secondaryEmail;
    }

    public void setSkypeId(String skypeId) {
        this.skypeId = skypeId;
    }

    public void setTwitter(String twitter) {
        this.twitter = twitter;
    }

    public void setMailingStreet(String mailingStreet) {
        this.mailingStreet = mailingStreet;
    }

    public void setMailingCity(String mailingCity) {
        this.mailingCity = mailingCity;
    }

    public void setMailingState(String mailingState) {
        this.mailingState = mailingState;
    }

    public void setMailingCountry(String mailingCountry) {
        this.mailingCountry = mailingCountry;
    }

    public void setMailingZip(String mailingZip) {
        this.mailingZip = mailingZip;
    }

    public void setOtherStreet(String otherStreet) {
        this.otherStreet = otherStreet;
    }

    public void setOtherCity(String otherCity) {
        this.otherCity = otherCity;
    }

    public void setOtherState(String otherState) {
        this.otherState = otherState;
    }

    public void setOtherCountry(String otherCountry) {
        this.otherCountry = otherCountry;
    }

    public void setOtherZip(String otherZip) {
        this.otherZip = otherZip;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
