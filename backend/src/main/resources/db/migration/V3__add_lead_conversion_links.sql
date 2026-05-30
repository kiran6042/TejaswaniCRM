ALTER TABLE CrmLeadDetails
    ADD COLUMN converted_account_id BIGINT UNSIGNED NULL,
    ADD COLUMN converted_contact_id BIGINT UNSIGNED NULL,
    ADD COLUMN converted_deal_id BIGINT UNSIGNED NULL,
    ADD KEY idx_crm_lead_converted_account (converted_account_id),
    ADD KEY idx_crm_lead_converted_contact (converted_contact_id),
    ADD KEY idx_crm_lead_converted_deal (converted_deal_id);
