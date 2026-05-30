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

@Entity
@Table(name = "CrmNoteDetails")
public class CrmNoteDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    private CrmUserDetails author;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module", nullable = false, length = 40)
    private RelatedModule relatedModule;

    @Column(name = "related_record_id", nullable = false)
    private Long relatedRecordId;

    @Column(nullable = false, length = 1200)
    private String body;

    protected CrmNoteDetails() {
    }

    public CrmNoteDetails(RelatedModule relatedModule, Long relatedRecordId, String body, CrmUserDetails author) {
        this.relatedModule = relatedModule;
        this.relatedRecordId = relatedRecordId;
        this.body = body;
        this.author = author;
    }

    public CrmUserDetails getAuthor() {
        return author;
    }

    public RelatedModule getRelatedModule() {
        return relatedModule;
    }

    public Long getRelatedRecordId() {
        return relatedRecordId;
    }

    public String getBody() {
        return body;
    }
}
