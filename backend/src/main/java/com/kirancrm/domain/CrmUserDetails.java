package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "CrmUserDetails")
public class CrmUserDetails extends BaseCrmEntity {
    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(nullable = false, length = 60)
    private String role = "Sales Rep";

    @Column(nullable = false, length = 30)
    private String status = "Active";

    @Column(name = "password_hash", nullable = false, length = 64)
    private String passwordHash = "3dd4c0c3c801c6b39f15b20b1371766876556b50590641c4504e4de2f5ae45e6";

    protected CrmUserDetails() {
    }

    public CrmUserDetails(String name, String email, String role) {
        this.name = name;
        this.email = email;
        this.role = role;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getStatus() {
        return status;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
