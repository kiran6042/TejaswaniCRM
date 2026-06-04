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
@Table(name = "CrmCampaignDetails")
public class CrmCampaignDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(length = 80)
    private String type;

    @Column(length = 80)
    private String status;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "budgeted_cost")
    private BigDecimal budgetedCost;

    @Column(name = "actual_cost")
    private BigDecimal actualCost;

    @Column(name = "expected_revenue")
    private BigDecimal expectedRevenue;

    @Column(length = 800)
    private String description;

    protected CrmCampaignDetails() {
    }

    public CrmCampaignDetails(String name, String type, String status, LocalDate startDate, LocalDate endDate, CrmUserDetails owner) {
        this.name = name;
        this.type = type;
        this.status = status;
        this.startDate = startDate;
        this.endDate = endDate;
        this.owner = owner;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getName() {
        return name;
    }

    public String getType() {
        return type;
    }

    public String getStatus() {
        return status;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public BigDecimal getBudgetedCost() {
        return budgetedCost;
    }

    public BigDecimal getActualCost() {
        return actualCost;
    }

    public BigDecimal getExpectedRevenue() {
        return expectedRevenue;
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

    public void setType(String type) {
        this.type = type;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public void setBudgetedCost(BigDecimal budgetedCost) {
        this.budgetedCost = budgetedCost;
    }

    public void setActualCost(BigDecimal actualCost) {
        this.actualCost = actualCost;
    }

    public void setExpectedRevenue(BigDecimal expectedRevenue) {
        this.expectedRevenue = expectedRevenue;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
