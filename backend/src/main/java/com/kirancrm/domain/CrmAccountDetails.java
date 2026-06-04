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

    @Column(name = "account_number", length = 80)
    private String accountNumber;
    @Column(name = "account_site", length = 120)
    private String accountSite;
    @Column(length = 100)
    private String industry;

    @Column(length = 180)
    private String website;

    @Column(length = 60)
    private String phone;

    @Column(name = "annual_revenue")
    private BigDecimal annualRevenue;
    private Integer employees;
    @Column(length = 60)
    private String fax;
    @Column(length = 80)
    private String ownership;
    @Column(length = 80)
    private String rating;
    @Column(name = "sic_code", length = 40)
    private String sicCode;
    @Column(name = "ticker_symbol", length = 40)
    private String tickerSymbol;
    @Column(name = "billing_street", length = 240)
    private String billingStreet;
    @Column(name = "billing_city", length = 100)
    private String billingCity;
    @Column(name = "billing_state", length = 100)
    private String billingState;
    @Column(name = "billing_country", length = 100)
    private String billingCountry;
    @Column(name = "billing_zip", length = 30)
    private String billingZip;
    @Column(name = "shipping_street", length = 240)
    private String shippingStreet;
    @Column(name = "shipping_city", length = 100)
    private String shippingCity;
    @Column(name = "shipping_state", length = 100)
    private String shippingState;
    @Column(name = "shipping_country", length = 100)
    private String shippingCountry;
    @Column(name = "shipping_zip", length = 30)
    private String shippingZip;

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

    public CrmAccountDetails getParentAccount() {
        return parentAccount;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getAccountSite() {
        return accountSite;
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

    public String getFax() {
        return fax;
    }

    public String getOwnership() {
        return ownership;
    }

    public String getRating() {
        return rating;
    }

    public String getSicCode() {
        return sicCode;
    }

    public String getTickerSymbol() {
        return tickerSymbol;
    }

    public String getBillingStreet() {
        return billingStreet;
    }

    public String getBillingCity() {
        return billingCity;
    }

    public String getBillingState() {
        return billingState;
    }

    public String getBillingCountry() {
        return billingCountry;
    }

    public String getBillingZip() {
        return billingZip;
    }

    public String getShippingStreet() {
        return shippingStreet;
    }

    public String getShippingCity() {
        return shippingCity;
    }

    public String getShippingState() {
        return shippingState;
    }

    public String getShippingCountry() {
        return shippingCountry;
    }

    public String getShippingZip() {
        return shippingZip;
    }

    public String getDescription() {
        return description;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public void setAccountType(String accountType) {
        this.accountType = accountType;
    }

    public void setParentAccount(CrmAccountDetails parentAccount) {
        this.parentAccount = parentAccount;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public void setAccountSite(String accountSite) {
        this.accountSite = accountSite;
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

    public void setFax(String fax) {
        this.fax = fax;
    }

    public void setOwnership(String ownership) {
        this.ownership = ownership;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public void setSicCode(String sicCode) {
        this.sicCode = sicCode;
    }

    public void setTickerSymbol(String tickerSymbol) {
        this.tickerSymbol = tickerSymbol;
    }

    public void setBillingStreet(String billingStreet) {
        this.billingStreet = billingStreet;
    }

    public void setBillingCity(String billingCity) {
        this.billingCity = billingCity;
    }

    public void setBillingState(String billingState) {
        this.billingState = billingState;
    }

    public void setBillingCountry(String billingCountry) {
        this.billingCountry = billingCountry;
    }

    public void setBillingZip(String billingZip) {
        this.billingZip = billingZip;
    }

    public void setShippingStreet(String shippingStreet) {
        this.shippingStreet = shippingStreet;
    }

    public void setShippingCity(String shippingCity) {
        this.shippingCity = shippingCity;
    }

    public void setShippingState(String shippingState) {
        this.shippingState = shippingState;
    }

    public void setShippingCountry(String shippingCountry) {
        this.shippingCountry = shippingCountry;
    }

    public void setShippingZip(String shippingZip) {
        this.shippingZip = shippingZip;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
