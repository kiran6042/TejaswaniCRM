package com.kirancrm.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public record CreateEmailMessageRequest(
        @NotBlank String moduleName,
        Long recordId,
        @NotEmpty List<@Email @Size(max = 180) String> recipients,
        @NotBlank @Size(max = 240) String subject,
        @Size(max = 8000) String body,
        LocalDateTime scheduledAt,
        @Size(max = 40) String mailType
) {
}
