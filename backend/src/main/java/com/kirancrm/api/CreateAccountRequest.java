package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateAccountRequest(
        @NotBlank @Size(max = 180) String accountName,
        @Size(max = 80) String accountType,
        Long parentAccountId,
        @Size(max = 80) String accountNumber,
        @Size(max = 120) String accountSite,
        @Size(max = 100) String industry,
        @Size(max = 180) String website,
        @Size(max = 60) String phone,
        BigDecimal annualRevenue,
        Integer employees,
        @Size(max = 60) String fax,
        @Size(max = 80) String ownership,
        @Size(max = 80) String rating,
        @Size(max = 40) String sicCode,
        @Size(max = 40) String tickerSymbol,
        @Size(max = 240) String billingStreet,
        @Size(max = 100) String billingCity,
        @Size(max = 100) String billingState,
        @Size(max = 100) String billingCountry,
        @Size(max = 30) String billingZip,
        @Size(max = 240) String shippingStreet,
        @Size(max = 100) String shippingCity,
        @Size(max = 100) String shippingState,
        @Size(max = 100) String shippingCountry,
        @Size(max = 30) String shippingZip,
        @Size(max = 800) String description
) {
}
