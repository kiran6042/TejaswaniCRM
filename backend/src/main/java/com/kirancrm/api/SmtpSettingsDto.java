package com.kirancrm.api;

public record SmtpSettingsDto(
        boolean configured,
        boolean enabled,
        String host,
        Integer port,
        String username,
        boolean passwordSet,
        String fromEmail,
        String fromName,
        String replyToEmail,
        String securityMode
) {
}
