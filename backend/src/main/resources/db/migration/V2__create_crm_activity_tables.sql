CREATE TABLE CrmCallDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    subject VARCHAR(180) NOT NULL,
    call_type VARCHAR(60) NULL,
    call_start_time DATETIME NULL,
    call_duration VARCHAR(40) NULL,
    related_module VARCHAR(40) NULL,
    related_record_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_call_owner (owner_id),
    KEY idx_crm_call_related (related_module, related_record_id),
    CONSTRAINT fk_crm_call_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmMeetingDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    title VARCHAR(180) NOT NULL,
    start_time DATETIME NULL,
    end_time DATETIME NULL,
    location VARCHAR(180) NULL,
    related_module VARCHAR(40) NULL,
    related_record_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_meeting_owner (owner_id),
    KEY idx_crm_meeting_related (related_module, related_record_id),
    CONSTRAINT fk_crm_meeting_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
