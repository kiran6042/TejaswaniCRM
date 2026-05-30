package com.kirancrm.api;

import com.kirancrm.common.RelatedModule;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record CreateMeetingRequest(
        @NotBlank @Size(max = 180) String title,
        LocalDateTime startTime,
        LocalDateTime endTime,
        @Size(max = 180) String location,
        RelatedModule relatedModule,
        Long relatedRecordId
) {
}
