package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateContactRequest(
        @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        Long accountId,
        @Size(max = 180) String email,
        @Size(max = 60) String phone,
        @Size(max = 60) String mobile,
        @Size(max = 120) String title,
        @Size(max = 120) String department,
        Long reportsToContactId,
        @Size(max = 40) String salutation,
        @Size(max = 80) String leadSource,
        @Size(max = 120) String assistant,
        @Size(max = 60) String assistantPhone,
        LocalDate dateOfBirth,
        @Size(max = 60) String homePhone,
        @Size(max = 60) String otherPhone,
        @Size(max = 60) String fax,
        @Size(max = 180) String secondaryEmail,
        @Size(max = 120) String skypeId,
        @Size(max = 120) String twitter,
        @Size(max = 240) String mailingStreet,
        @Size(max = 100) String mailingCity,
        @Size(max = 100) String mailingState,
        @Size(max = 100) String mailingCountry,
        @Size(max = 30) String mailingZip,
        @Size(max = 240) String otherStreet,
        @Size(max = 100) String otherCity,
        @Size(max = 100) String otherState,
        @Size(max = 100) String otherCountry,
        @Size(max = 30) String otherZip,
        @Size(max = 800) String description
) {
}
