package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "CrmLeadDetails")
public class CrmLeadDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(nullable = false, length = 180)
    private String company;

    @Column(length = 180)
    private String email;

    @Column(length = 60)
    private String phone;

    @Column(name = "lead_source", length = 80)
    private String leadSource;

    @Column(name = "lead_status", length = 80)
    private String leadStatus;

    @Column(length = 80)
    private String rating;

    @Column(name = "annual_revenue")
    private BigDecimal annualRevenue;
    @Column(length = 40)
    private String salutation;
    @Column(length = 120)
    private String title;
    @Column(length = 60)
    private String mobile;
    @Column(length = 60)
    private String fax;
    @Column(length = 180)
    private String website;
    @Column(length = 100)
    private String industry;
    @Column(name = "number_of_employees")
    private Integer numberOfEmployees;
    @Column(name = "secondary_email", length = 180)
    private String secondaryEmail;
    @Column(length = 240)
    private String street;
    @Column(length = 100)
    private String city;
    @Column(length = 100)
    private String state;
    @Column(length = 100)
    private String country;
    @Column(name = "zip_code", length = 30)
    private String zipCode;
    @Column(length = 800)
    private String description;
    private boolean converted;
    @Column(name = "converted_at")
    private LocalDateTime convertedAt;
    @Column(name = "converted_account_id")
    private Long convertedAccountId;
    @Column(name = "converted_contact_id")
    private Long convertedContactId;
    @Column(name = "converted_deal_id")
    private Long convertedDealId;

    protected CrmLeadDetails() {
    }

    public CrmLeadDetails(String firstName, String lastName, String company, String email, String phone, CrmUserDetails owner) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.company = company;
        this.email = email;
        this.phone = phone;
        this.owner = owner;
        this.leadStatus = "New";
        this.leadSource = "Website";
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getLeadName() {
        return ((firstName == null ? "" : firstName + " ") + lastName).trim();
    }

    public String getCompany() {
        return company;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getLeadSource() {
        return leadSource;
    }

    public String getLeadStatus() {
        return leadStatus;
    }

    public boolean isConverted() {
        return converted;
    }

    public LocalDateTime getConvertedAt() {
        return convertedAt;
    }

    public Long getConvertedAccountId() {
        return convertedAccountId;
    }

    public Long getConvertedContactId() {
        return convertedContactId;
    }

    public Long getConvertedDealId() {
        return convertedDealId;
    }

    public String getRating() {
        return rating;
    }

    public BigDecimal getAnnualRevenue() {
        return annualRevenue;
    }

    public String getSalutation() {
        return salutation;
    }

    public String getTitle() {
        return title;
    }

    public String getMobile() {
        return mobile;
    }

    public String getFax() {
        return fax;
    }

    public String getWebsite() {
        return website;
    }

    public String getIndustry() {
        return industry;
    }

    public Integer getNumberOfEmployees() {
        return numberOfEmployees;
    }

    public String getSecondaryEmail() {
        return secondaryEmail;
    }

    public String getStreet() {
        return street;
    }

    public String getCity() {
        return city;
    }

    public String getState() {
        return state;
    }

    public String getCountry() {
        return country;
    }

    public String getZipCode() {
        return zipCode;
    }

    public String getDescription() {
        return description;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setLeadSource(String leadSource) {
        this.leadSource = leadSource;
    }

    public void setLeadStatus(String leadStatus) {
        this.leadStatus = leadStatus;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public void setAnnualRevenue(BigDecimal annualRevenue) {
        this.annualRevenue = annualRevenue;
    }

    public void setSalutation(String salutation) {
        this.salutation = salutation;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public void setFax(String fax) {
        this.fax = fax;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public void setNumberOfEmployees(Integer numberOfEmployees) {
        this.numberOfEmployees = numberOfEmployees;
    }

    public void setSecondaryEmail(String secondaryEmail) {
        this.secondaryEmail = secondaryEmail;
    }

    public void setStreet(String street) {
        this.street = street;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public void setState(String state) {
        this.state = state;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public void setZipCode(String zipCode) {
        this.zipCode = zipCode;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void markConverted(Long accountId, Long contactId, Long dealId) {
        this.converted = true;
        this.convertedAt = LocalDateTime.now();
        this.convertedAccountId = accountId;
        this.convertedContactId = contactId;
        this.convertedDealId = dealId;
        this.leadStatus = "Converted";
    }
}
