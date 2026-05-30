package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateCampaignRequest(
        @NotBlank @Size(max = 180) String campaignName,
        @Size(max = 80) String type,
        @Size(max = 80) String status,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal budgetedCost,
        BigDecimal actualCost,
        BigDecimal expectedRevenue,
        @Size(max = 800) String description
) {
}
