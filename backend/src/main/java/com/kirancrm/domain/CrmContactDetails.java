package com.kirancrm.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "CrmContactDetails")
public class CrmContactDetails extends BaseCrmEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private CrmUserDetails owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private CrmAccountDetails account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reports_to_contact_id")
    private CrmContactDetails reportsToContact;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(length = 180)
    private String email;

    @Column(length = 60)
    private String phone;

    @Column(length = 60)
    private String mobile;

    @Column(length = 120)
    private String title;

    @Column(length = 120)
    private String department;

    @Column(length = 800)
    private String description;

    protected CrmContactDetails() {
    }

    public CrmContactDetails(String firstName, String lastName, String email, String phone, CrmUserDetails owner, CrmAccountDetails account) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.owner = owner;
        this.account = account;
    }

    public CrmUserDetails getOwner() {
        return owner;
    }

    public CrmAccountDetails getAccount() {
        return account;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getFullName() {
        return ((firstName == null ? "" : firstName + " ") + lastName).trim();
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getMobile() {
        return mobile;
    }

    public String getTitle() {
        return title;
    }

    public String getDepartment() {
        return department;
    }

    public void setAccount(CrmAccountDetails account) {
        this.account = account;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
