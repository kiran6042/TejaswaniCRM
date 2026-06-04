ALTER TABLE CrmUserDetails
    ADD COLUMN password_hash VARCHAR(64) NOT NULL DEFAULT '3dd4c0c3c801c6b39f15b20b1371766876556b50590641c4504e4de2f5ae45e6';

INSERT IGNORE INTO CrmUserDetails (name, email, role, status, password_hash, created_at, updated_at)
VALUES
    ('Sales Rep One', 'sales@kirancrm.local', 'Sales Rep', 'Active', '3dd4c0c3c801c6b39f15b20b1371766876556b50590641c4504e4de2f5ae45e6', NOW(), NOW());
