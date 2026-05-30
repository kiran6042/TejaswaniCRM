package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateDealRequest(
        @NotBlank @Size(max = 180) String dealName,
        Long accountId,
        Long contactId,
        BigDecimal amount,
        @Size(max = 80) String stage,
        Integer probability,
        LocalDate closingDate,
        @Size(max = 800) String description
) {
}
