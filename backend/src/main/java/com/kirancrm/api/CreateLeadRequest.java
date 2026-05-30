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
        BigDecimal annualRevenue
) {
}
