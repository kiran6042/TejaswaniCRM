package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "CrmCustomViewDetails",
        uniqueConstraints = @UniqueConstraint(name = "uk_custom_view_owner_module_name", columnNames = {"owner_id", "module_api_name", "name"})
)
public class CrmCustomViewDetails extends BaseCrmEntity {
    @ManyToOne
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(name = "module_api_name", nullable = false, length = 80)
    private String moduleApiName;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(name = "filter_field", length = 120)
    private String filterField;

    @Column(name = "filter_operator", nullable = false, length = 40)
    private String filterOperator = "contains";

    @Column(name = "filter_value", length = 400)
    private String filterValue;

    @Column(name = "related_filter", length = 120)
    private String relatedFilter;

    @Column(name = "criteria_expression", length = 1200)
    private String criteriaExpression;

    @Column(name = "sort_by", length = 120)
    private String sortBy;

    @Column(name = "sort_order", nullable = false, length = 20)
    private String sortOrder = "asc";

    @Column(name = "per_page", nullable = false)
    private Integer perPage = 25;

    @Column(name = "visible_columns", length = 1200)
    private String visibleColumns;

    public CrmUserDetails getOwner() {
        return owner;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public String getModuleApiName() {
        return moduleApiName;
    }

    public void setModuleApiName(String moduleApiName) {
        this.moduleApiName = moduleApiName;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFilterField() {
        return filterField;
    }

    public void setFilterField(String filterField) {
        this.filterField = filterField;
    }

    public String getFilterOperator() {
        return filterOperator;
    }

    public void setFilterOperator(String filterOperator) {
        this.filterOperator = filterOperator;
    }

    public String getFilterValue() {
        return filterValue;
    }

    public void setFilterValue(String filterValue) {
        this.filterValue = filterValue;
    }

    public String getRelatedFilter() {
        return relatedFilter;
    }

    public void setRelatedFilter(String relatedFilter) {
        this.relatedFilter = relatedFilter;
    }

    public String getCriteriaExpression() {
        return criteriaExpression;
    }

    public void setCriteriaExpression(String criteriaExpression) {
        this.criteriaExpression = criteriaExpression;
    }

    public String getSortBy() {
        return sortBy;
    }

    public void setSortBy(String sortBy) {
        this.sortBy = sortBy;
    }

    public String getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(String sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Integer getPerPage() {
        return perPage;
    }

    public void setPerPage(Integer perPage) {
        this.perPage = perPage;
    }

    public String getVisibleColumns() {
        return visibleColumns;
    }

    public void setVisibleColumns(String visibleColumns) {
        this.visibleColumns = visibleColumns;
    }
}
