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
@Table(name = "CrmAttachmentDetails")
public class CrmAttachmentDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @Enumerated(EnumType.STRING)
    @Column(name = "related_module", nullable = false, length = 40)
    private RelatedModule relatedModule;

    @Column(name = "related_record_id", nullable = false)
    private Long relatedRecordId;

    @Column(nullable = false, length = 220)
    private String name;

    @Column(name = "file_type", length = 40)
    private String fileType;

    @Column(name = "file_size", length = 60)
    private String fileSize;

    protected CrmAttachmentDetails() {
    }

    public CrmAttachmentDetails(RelatedModule relatedModule, Long relatedRecordId, String name, String fileType, String fileSize, CrmUserDetails owner) {
        this.relatedModule = relatedModule;
        this.relatedRecordId = relatedRecordId;
        this.name = name;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.owner = owner;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public RelatedModule getRelatedModule() {
        return relatedModule;
    }

    public Long getRelatedRecordId() {
        return relatedRecordId;
    }

    public String getName() {
        return name;
    }

    public String getFileType() {
        return fileType;
    }

    public String getFileSize() {
        return fileSize;
    }
}
