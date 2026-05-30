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
}
