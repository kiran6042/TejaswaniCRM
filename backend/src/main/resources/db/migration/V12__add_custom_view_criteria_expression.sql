ALTER TABLE CrmCustomViewDetails
    ADD COLUMN criteria_expression VARCHAR(1200) NULL AFTER related_filter;
