CREATE TABLE IF NOT EXISTS CrmEmailMessageDetails (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT UNSIGNED NULL,
    related_module VARCHAR(40) NOT NULL,
    related_record_id BIGINT NOT NULL,
    recipients VARCHAR(1200) NOT NULL,
    subject VARCHAR(240) NOT NULL,
    body TEXT NULL,
    status VARCHAR(40) NOT NULL,
    provider_status VARCHAR(80) NULL,
    error_message VARCHAR(500) NULL,
    scheduled_at DATETIME(6) NULL,
    sent_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    INDEX idx_email_related (related_module, related_record_id),
    INDEX idx_email_status (status),
    CONSTRAINT fk_email_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
);
