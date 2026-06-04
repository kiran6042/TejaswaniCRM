CREATE TABLE CrmAttachmentDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    related_module VARCHAR(40) NOT NULL,
    related_record_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(220) NOT NULL,
    file_type VARCHAR(40) NULL,
    file_size VARCHAR(60) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_attachment_owner (owner_id),
    KEY idx_crm_attachment_related (related_module, related_record_id),
    CONSTRAINT fk_crm_attachment_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
