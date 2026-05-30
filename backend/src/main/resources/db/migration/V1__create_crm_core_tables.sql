CREATE TABLE CrmUserDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(160) NOT NULL,
    email VARCHAR(180) NOT NULL,
    role VARCHAR(60) NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_crm_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmAccountDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    parent_account_id BIGINT UNSIGNED NULL,
    name VARCHAR(180) NOT NULL,
    account_type VARCHAR(80) NULL,
    industry VARCHAR(100) NULL,
    website VARCHAR(180) NULL,
    phone VARCHAR(60) NULL,
    annual_revenue DECIMAL(18,2) NULL,
    employees INT NULL,
    description VARCHAR(800) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_account_owner (owner_id),
    KEY idx_crm_account_parent (parent_account_id),
    CONSTRAINT fk_crm_account_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id),
    CONSTRAINT fk_crm_account_parent FOREIGN KEY (parent_account_id) REFERENCES CrmAccountDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmContactDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    account_id BIGINT UNSIGNED NULL,
    reports_to_contact_id BIGINT UNSIGNED NULL,
    first_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(180) NULL,
    phone VARCHAR(60) NULL,
    mobile VARCHAR(60) NULL,
    title VARCHAR(120) NULL,
    department VARCHAR(120) NULL,
    description VARCHAR(800) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_contact_owner (owner_id),
    KEY idx_crm_contact_account (account_id),
    KEY idx_crm_contact_reports_to (reports_to_contact_id),
    CONSTRAINT fk_crm_contact_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id),
    CONSTRAINT fk_crm_contact_account FOREIGN KEY (account_id) REFERENCES CrmAccountDetails(id),
    CONSTRAINT fk_crm_contact_reports_to FOREIGN KEY (reports_to_contact_id) REFERENCES CrmContactDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmLeadDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    first_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NOT NULL,
    company VARCHAR(180) NOT NULL,
    email VARCHAR(180) NULL,
    phone VARCHAR(60) NULL,
    lead_source VARCHAR(80) NULL,
    lead_status VARCHAR(80) NULL,
    rating VARCHAR(80) NULL,
    annual_revenue DECIMAL(18,2) NULL,
    converted BIT NOT NULL DEFAULT 0,
    converted_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_lead_owner (owner_id),
    KEY idx_crm_lead_status (lead_status),
    CONSTRAINT fk_crm_lead_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmDealDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    account_id BIGINT UNSIGNED NULL,
    contact_id BIGINT UNSIGNED NULL,
    name VARCHAR(180) NOT NULL,
    amount DECIMAL(18,2) NULL,
    stage VARCHAR(80) NULL,
    probability INT NULL,
    expected_revenue DECIMAL(18,2) NULL,
    closing_date DATE NULL,
    description VARCHAR(800) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_deal_owner (owner_id),
    KEY idx_crm_deal_account (account_id),
    KEY idx_crm_deal_contact (contact_id),
    KEY idx_crm_deal_stage (stage),
    CONSTRAINT fk_crm_deal_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id),
    CONSTRAINT fk_crm_deal_account FOREIGN KEY (account_id) REFERENCES CrmAccountDetails(id),
    CONSTRAINT fk_crm_deal_contact FOREIGN KEY (contact_id) REFERENCES CrmContactDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmTaskDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    subject VARCHAR(180) NOT NULL,
    status VARCHAR(60) NULL,
    priority VARCHAR(60) NULL,
    due_date DATE NULL,
    related_module VARCHAR(40) NULL,
    related_record_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_task_owner (owner_id),
    KEY idx_crm_task_related (related_module, related_record_id),
    CONSTRAINT fk_crm_task_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE CrmNoteDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    author_id BIGINT UNSIGNED NULL,
    related_module VARCHAR(40) NOT NULL,
    related_record_id BIGINT UNSIGNED NOT NULL,
    body VARCHAR(1200) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_note_author (author_id),
    KEY idx_crm_note_related (related_module, related_record_id),
    CONSTRAINT fk_crm_note_author FOREIGN KEY (author_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
