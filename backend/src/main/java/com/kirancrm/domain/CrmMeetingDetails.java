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
@Table(name = "CrmMeetingDetails")
public class CrmMeetingDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(length = 180)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module")
    private RelatedModule relatedModule;

    @Column(name = "related_record_id")
    private Long relatedRecordId;

    protected CrmMeetingDetails() {
    }

    public CrmMeetingDetails(String title, LocalDateTime startTime, LocalDateTime endTime, String location, CrmUserDetails owner, RelatedModule relatedModule, Long relatedRecordId) {
        this.title = title;
        this.startTime = startTime;
        this.endTime = endTime;
        this.location = location;
        this.owner = owner;
        this.relatedModule = relatedModule;
        this.relatedRecordId = relatedRecordId;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getTitle() {
        return title;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public String getLocation() {
        return location;
    }

    public RelatedModule getRelatedModule() {
        return relatedModule;
    }

    public Long getRelatedRecordId() {
        return relatedRecordId;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setOwner(CrmUserDetails owner) {
        this.owner = owner;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setRelatedModule(RelatedModule relatedModule) {
        this.relatedModule = relatedModule;
    }

    public void setRelatedRecordId(Long relatedRecordId) {
        this.relatedRecordId = relatedRecordId;
    }
}
