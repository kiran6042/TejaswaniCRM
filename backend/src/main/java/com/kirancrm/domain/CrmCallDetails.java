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
import java.time.LocalDateTime;

@Entity
@Table(name = "CrmCallDetails")
public class CrmCallDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(nullable = false, length = 180)
    private String subject;

    @Column(name = "call_type", length = 60)
    private String callType;

    @Column(name = "call_start_time")
    private LocalDateTime callStartTime;

    @Column(name = "call_duration", length = 40)
    private String callDuration;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module")
    private RelatedModule relatedModule;

    @Column(name = "related_record_id")
    private Long relatedRecordId;

    protected CrmCallDetails() {
    }

    public CrmCallDetails(String subject, String callType, LocalDateTime callStartTime, String callDuration, CrmUserDetails owner, RelatedModule relatedModule, Long relatedRecordId) {
        this.subject = subject;
        this.callType = callType;
        this.callStartTime = callStartTime;
        this.callDuration = callDuration;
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

    public String getCallType() {
        return callType;
    }

    public LocalDateTime getCallStartTime() {
        return callStartTime;
    }

    public String getCallDuration() {
        return callDuration;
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

    public void setCallType(String callType) {
        this.callType = callType;
    }

    public void setCallStartTime(LocalDateTime callStartTime) {
        this.callStartTime = callStartTime;
    }

    public void setCallDuration(String callDuration) {
        this.callDuration = callDuration;
    }

    public void setRelatedModule(RelatedModule relatedModule) {
        this.relatedModule = relatedModule;
    }

    public void setRelatedRecordId(Long relatedRecordId) {
        this.relatedRecordId = relatedRecordId;
    }
}
