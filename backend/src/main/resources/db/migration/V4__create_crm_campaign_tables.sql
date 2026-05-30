CREATE TABLE CrmCampaignDetails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    name VARCHAR(180) NOT NULL,
    type VARCHAR(80) NULL,
    status VARCHAR(80) NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    budgeted_cost DECIMAL(18,2) NULL,
    actual_cost DECIMAL(18,2) NULL,
    expected_revenue DECIMAL(18,2) NULL,
    description VARCHAR(800) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_crm_campaign_owner (owner_id),
    KEY idx_crm_campaign_status (status),
    CONSTRAINT fk_crm_campaign_owner FOREIGN KEY (owner_id) REFERENCES CrmUserDetails(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
