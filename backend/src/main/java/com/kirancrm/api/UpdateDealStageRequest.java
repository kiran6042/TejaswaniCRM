package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateDealStageRequest(
        @NotBlank @Size(max = 80) String stage,
        Integer probability
) {
}
