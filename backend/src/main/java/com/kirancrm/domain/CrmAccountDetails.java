package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "CrmAccountDetails")
public class CrmAccountDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_account_id")
    private CrmAccountDetails parentAccount;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(name = "account_type", length = 80)
    private String accountType;

    @Column(length = 100)
    private String industry;

    @Column(length = 180)
    private String website;

    @Column(length = 60)
    private String phone;

    @Column(name = "annual_revenue")
    private BigDecimal annualRevenue;
    private Integer employees;

    @Column(length = 800)
    private String description;

    protected CrmAccountDetails() {
    }

    public CrmAccountDetails(String name, CrmUserDetails owner, String industry, String phone) {
        this.name = name;
        this.owner = owner;
        this.industry = industry;
        this.phone = phone;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getName() {
        return name;
    }

    public String getAccountType() {
        return accountType;
    }

    public String getIndustry() {
        return industry;
    }

    public String getWebsite() {
        return website;
    }

    public String getPhone() {
        return phone;
    }

    public BigDecimal getAnnualRevenue() {
        return annualRevenue;
    }

    public Integer getEmployees() {
        return employees;
    }

    public String getDescription() {
        return description;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setAccountType(String accountType) {
        this.accountType = accountType;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setAnnualRevenue(BigDecimal annualRevenue) {
        this.annualRevenue = annualRevenue;
    }

    public void setEmployees(Integer employees) {
        this.employees = employees;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
