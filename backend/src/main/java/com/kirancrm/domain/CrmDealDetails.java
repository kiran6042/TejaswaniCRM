package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "CrmDealDetails")
public class CrmDealDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private CrmAccountDetails account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id")
    private CrmContactDetails contact;

    @Column(nullable = false, length = 180)
    private String name;

    private BigDecimal amount;

    @Column(length = 80)
    private String stage;

    private Integer probability;
    @Column(name = "expected_revenue")
    private BigDecimal expectedRevenue;

    @Column(name = "closing_date")
    private LocalDate closingDate;

    @Column(length = 800)
    private String description;

    protected CrmDealDetails() {
    }

    public CrmDealDetails(String name, BigDecimal amount, String stage, Integer probability, LocalDate closingDate, CrmUserDetails owner, CrmAccountDetails account, CrmContactDetails contact) {
        this.name = name;
        this.amount = amount;
        this.stage = stage;
        this.probability = probability;
        this.expectedRevenue = amount == null || probability == null ? null : amount.multiply(BigDecimal.valueOf(probability)).divide(BigDecimal.valueOf(100));
        this.closingDate = closingDate;
        this.owner = owner;
        this.account = account;
        this.contact = contact;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public CrmAccountDetails getAccount() {
        return account;
    }

    public CrmContactDetails getContact() {
        return contact;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getStage() {
        return stage;
    }

    public Integer getProbability() {
        return probability;
    }

    public BigDecimal getExpectedRevenue() {
        return expectedRevenue;
    }

    public LocalDate getClosingDate() {
        return closingDate;
    }

    public void setAccount(CrmAccountDetails account) {
        this.account = account;
    }

    public void setContact(CrmContactDetails contact) {
        this.contact = contact;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
        refreshExpectedRevenue();
    }

    public void setStage(String stage) {
        this.stage = stage;
    }

    public void setProbability(Integer probability) {
        this.probability = probability;
        refreshExpectedRevenue();
    }

    public void setClosingDate(LocalDate closingDate) {
        this.closingDate = closingDate;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    private void refreshExpectedRevenue() {
        this.expectedRevenue = amount == null || probability == null ? null : amount.multiply(BigDecimal.valueOf(probability)).divide(BigDecimal.valueOf(100));
    }
}
