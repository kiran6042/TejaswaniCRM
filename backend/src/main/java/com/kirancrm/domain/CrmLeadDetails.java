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

    public void setFirstName(String firstName) {
        this.firstName = firstName;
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

    public void markConverted(Long accountId, Long contactId, Long dealId) {
        this.converted = true;
        this.convertedAt = LocalDateTime.now();
        this.convertedAccountId = accountId;
        this.convertedContactId = contactId;
        this.convertedDealId = dealId;
        this.leadStatus = "Converted";
    }
}
