package com.kirancrm.api;

import com.kirancrm.common.RelatedModule;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateTaskRequest(
        @NotBlank @Size(max = 180) String subject,
        @Size(max = 60) String status,
        @Size(max = 60) String priority,
        LocalDate dueDate,
        RelatedModule relatedModule,
        Long relatedRecordId
) {
}
