package com.kirancrm.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record SmtpSettingsRequest(
        boolean enabled,
        @Size(max = 180) String host,
        @Min(1) @Max(65535) Integer port,
        @Size(max = 180) String username,
        @Size(max = 500) String password,
        @Email @Size(max = 180) String fromEmail,
        @Size(max = 180) String fromName,
        @Email @Size(max = 180) String replyToEmail,
        @Size(max = 40) String securityMode
) {
}
