package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateAccountRequest(
        @NotBlank @Size(max = 180) String accountName,
        @Size(max = 80) String accountType,
        @Size(max = 100) String industry,
        @Size(max = 180) String website,
        @Size(max = 60) String phone,
        BigDecimal annualRevenue,
        Integer employees,
        @Size(max = 800) String description
) {
}
