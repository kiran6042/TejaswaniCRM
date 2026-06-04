package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record BulkActionRequest(
        @NotEmpty List<Long> ids,
        @NotBlank String action,
        String status,
        String ownerEmail
) {
}
