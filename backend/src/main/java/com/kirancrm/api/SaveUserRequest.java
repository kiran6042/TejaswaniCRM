package com.kirancrm.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SaveUserRequest(
        @NotBlank String name,
        @Email @NotBlank String email,
        @NotBlank String role,
        @NotBlank String status,
        String password
) {
}
