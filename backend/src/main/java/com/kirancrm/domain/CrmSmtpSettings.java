package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "CrmSmtpSettings")
public class CrmSmtpSettings extends BaseCrmEntity {
    @Column(nullable = false)
    private boolean enabled;

    @Column(length = 180)
    private String host;

    private Integer port;

    @Column(length = 180)
    private String username;

    @Column(name = "password_value", length = 500)
    private String password;

    @Column(name = "from_email", length = 180)
    private String fromEmail;

    @Column(name = "from_name", length = 180)
    private String fromName;

    @Column(name = "reply_to_email", length = 180)
    private String replyToEmail;

    @Column(name = "security_mode", nullable = false, length = 40)
    private String securityMode = "STARTTLS";

    public boolean isEnabled() {
        return enabled;
    }

    public String getHost() {
        return host;
    }

    public Integer getPort() {
        return port;
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }

    public String getFromEmail() {
        return fromEmail;
    }

    public String getFromName() {
        return fromName;
    }

    public String getReplyToEmail() {
        return replyToEmail;
    }

    public String getSecurityMode() {
        return securityMode;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public void setHost(String host) {
        this.host = host;
    }

    public void setPort(Integer port) {
        this.port = port;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setFromEmail(String fromEmail) {
        this.fromEmail = fromEmail;
    }

    public void setFromName(String fromName) {
        this.fromName = fromName;
    }

    public void setReplyToEmail(String replyToEmail) {
        this.replyToEmail = replyToEmail;
    }

    public void setSecurityMode(String securityMode) {
        this.securityMode = securityMode;
    }
}
