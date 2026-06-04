package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateLeadRequest(
        @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Size(max = 180) String company,
        @Size(max = 180) String email,
        @Size(max = 60) String phone,
        @Size(max = 80) String leadSource,
        @Size(max = 80) String leadStatus,
        @Size(max = 80) String rating,
        BigDecimal annualRevenue,
        @Size(max = 40) String salutation,
        @Size(max = 120) String title,
        @Size(max = 60) String mobile,
        @Size(max = 60) String fax,
        @Size(max = 180) String website,
        @Size(max = 100) String industry,
        Integer numberOfEmployees,
        @Size(max = 180) String secondaryEmail,
        @Size(max = 240) String street,
        @Size(max = 100) String city,
        @Size(max = 100) String state,
        @Size(max = 100) String country,
        @Size(max = 30) String zipCode,
        @Size(max = 800) String description
) {
}
