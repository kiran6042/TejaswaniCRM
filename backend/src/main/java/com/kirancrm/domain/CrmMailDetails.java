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
@Table(name = "CrmMailDetails")
public class CrmMailDetails extends BaseCrmEntity {
    public static final String TYPE_INDIVIDUAL = "INDIVIDUAL";
    public static final String TYPE_MASS = "MASS";

    public static final String STATUS_DRAFT = "DRAFT";
    public static final String STATUS_SCHEDULED = "SCHEDULED";
    public static final String STATUS_SENDING = "SENDING";
    public static final String STATUS_SENT = "SENT";
    public static final String STATUS_FAILED = "FAILED";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Column(name = "mail_type", nullable = false, length = 40)
    private String mailType = TYPE_INDIVIDUAL;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module", nullable = false, length = 40)
    private RelatedModule relatedModule;

    @Column(name = "related_record_id", nullable = false)
    private Long relatedRecordId;

    @Column(nullable = false, length = 1200)
    private String recipients;

    @Column(nullable = false, length = 240)
    private String subject;

    @Column(columnDefinition = "TEXT")
    private String body;

    @Column(nullable = false, length = 40)
    private String status;

    @Column(name = "provider_status", length = 80)
    private String providerStatus;

    @Column(name = "error_message", length = 500)
    private String errorMessage;

    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    protected CrmMailDetails() {
    }

    public CrmMailDetails(
            RelatedModule relatedModule,
            Long relatedRecordId,
            String recipients,
            String subject,
            String body,
            String status,
            String mailType,
            CrmUserDetails owner
    ) {
        this.relatedModule = relatedModule;
        this.relatedRecordId = relatedRecordId;
        this.recipients = recipients;
        this.subject = subject;
        this.body = body;
        this.status = status;
        this.mailType = mailType;
        this.owner = owner;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public String getMailType() {
        return mailType;
    }

    public RelatedModule getRelatedModule() {
        return relatedModule;
    }

    public Long getRelatedRecordId() {
        return relatedRecordId;
    }

    public String getRecipients() {
        return recipients;
    }

    public String getSubject() {
        return subject;
    }

    public String getBody() {
        return body;
    }

    public String getStatus() {
        return status;
    }

    public String getProviderStatus() {
        return providerStatus;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public LocalDateTime getScheduledAt() {
        return scheduledAt;
    }

    public LocalDateTime getSentAt() {
        return sentAt;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setProviderStatus(String providerStatus) {
        this.providerStatus = providerStatus;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }

    public void setScheduledAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
    }

    public void setSentAt(LocalDateTime sentAt) {
        this.sentAt = sentAt;
    }
}
