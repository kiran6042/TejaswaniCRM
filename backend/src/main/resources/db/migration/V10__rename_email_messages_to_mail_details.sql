SET @old_mail_table_exists = (
    SELECT COUNT(*)
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'CrmEmailMessageDetails'
);

SET @new_mail_table_exists = (
    SELECT COUNT(*)
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'CrmMailDetails'
);

SET @rename_mail_table_sql = IF(
    @old_mail_table_exists = 1 AND @new_mail_table_exists = 0,
    'RENAME TABLE CrmEmailMessageDetails TO CrmMailDetails',
    'SELECT 1'
);

PREPARE rename_mail_table_stmt FROM @rename_mail_table_sql;
EXECUTE rename_mail_table_stmt;
DEALLOCATE PREPARE rename_mail_table_stmt;

SET @mail_type_column_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'CrmMailDetails'
      AND column_name = 'mail_type'
);

SET @add_mail_type_sql = IF(
    @mail_type_column_exists = 0,
    'ALTER TABLE CrmMailDetails ADD COLUMN mail_type VARCHAR(40) NOT NULL DEFAULT ''INDIVIDUAL'' AFTER owner_id',
    'SELECT 1'
);

PREPARE add_mail_type_stmt FROM @add_mail_type_sql;
EXECUTE add_mail_type_stmt;
DEALLOCATE PREPARE add_mail_type_stmt;

UPDATE CrmMailDetails
SET status = UPPER(status)
WHERE status IN ('Draft', 'Scheduled', 'Sending', 'Sent', 'Failed');

SET @mail_scheduled_index_exists = (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'CrmMailDetails'
      AND index_name = 'idx_mail_scheduled'
);

SET @add_mail_scheduled_index_sql = IF(
    @mail_scheduled_index_exists = 0,
    'CREATE INDEX idx_mail_scheduled ON CrmMailDetails(status, scheduled_at)',
    'SELECT 1'
);

PREPARE add_mail_scheduled_index_stmt FROM @add_mail_scheduled_index_sql;
EXECUTE add_mail_scheduled_index_stmt;
DEALLOCATE PREPARE add_mail_scheduled_index_stmt;
