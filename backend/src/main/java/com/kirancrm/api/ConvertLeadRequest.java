package com.kirancrm.api;

import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ConvertLeadRequest(
        @Size(max = 180) String accountName,
        @Size(max = 180) String dealName,
        BigDecimal dealAmount,
        LocalDate closingDate,
        boolean createDeal
) {
}
