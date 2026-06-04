package com.kirancrm.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateAttachmentRequest(
        @NotBlank @Size(max = 220) String name,
        @Size(max = 40) String fileType,
        @Size(max = 60) String fileSize
) {
}
