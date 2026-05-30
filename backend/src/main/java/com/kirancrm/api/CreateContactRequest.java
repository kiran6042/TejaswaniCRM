package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateContactRequest(
        @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        Long accountId,
        @Size(max = 180) String email,
        @Size(max = 60) String phone,
        @Size(max = 60) String mobile,
        @Size(max = 120) String title,
        @Size(max = 120) String department,
        @Size(max = 800) String description
) {
}
