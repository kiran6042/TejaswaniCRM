CREATE TABLE IF NOT EXISTS CrmSmtpSettings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    enabled BIT NOT NULL DEFAULT 0,
    host VARCHAR(180) NULL,
    port INT NULL,
    username VARCHAR(180) NULL,
    password_value VARCHAR(500) NULL,
    from_email VARCHAR(180) NULL,
    from_name VARCHAR(180) NULL,
    reply_to_email VARCHAR(180) NULL,
    security_mode VARCHAR(40) NOT NULL DEFAULT 'STARTTLS',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
);
