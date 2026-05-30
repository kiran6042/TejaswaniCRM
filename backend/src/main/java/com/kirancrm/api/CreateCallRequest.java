package com.kirancrm.api;

import com.kirancrm.common.RelatedModule;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record CreateCallRequest(
        @NotBlank @Size(max = 180) String subject,
        @Size(max = 60) String callType,
        LocalDateTime callStartTime,
        @Size(max = 40) String callDuration,
        RelatedModule relatedModule,
        Long relatedRecordId
) {
}
