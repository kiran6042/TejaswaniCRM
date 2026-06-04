package com.kirancrm.domain;

import com.kirancrm.common.RelatedModule;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "CrmTaskDetails")
public class CrmTaskDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(nullable = false, length = 180)
    private String subject;

    @Column(length = 60)
    private String status = "Not Started";

    @Column(length = 60)
    private String priority = "Normal";

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module")
    private RelatedModule relatedModule;

    @Column(name = "related_record_id")
    private Long relatedRecordId;

    protected CrmTaskDetails() {
    }

    public CrmTaskDetails(String subject, LocalDate dueDate, String status, String priority, CrmUserDetails owner, RelatedModule relatedModule, Long relatedRecordId) {
        this.subject = subject;
        this.dueDate = dueDate;
        this.status = status;
        this.priority = priority;
        this.owner = owner;
        this.relatedModule = relatedModule;
        this.relatedRecordId = relatedRecordId;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getSubject() {
        return subject;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public RelatedModule getRelatedModule() {
        return relatedModule;
    }

    public Long getRelatedRecordId() {
        return relatedRecordId;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public void setRelatedModule(RelatedModule relatedModule) {
        this.relatedModule = relatedModule;
    }

    public void setRelatedRecordId(Long relatedRecordId) {
        this.relatedRecordId = relatedRecordId;
    }
}
