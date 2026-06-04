package com.kirancrm.service;

import com.kirancrm.domain.CrmMailDetails;
import com.kirancrm.domain.CrmSmtpSettings;
import com.kirancrm.repository.CrmSmtpSettingsRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.util.Arrays;
import java.util.Properties;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class SmtpDeliveryService {
    private final CrmSmtpSettingsRepository settingsRepository;

    public SmtpDeliveryService(CrmSmtpSettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public void send(CrmMailDetails message) {
        try {
            CrmSmtpSettings settings = currentEnabledSettings();
            JavaMailSenderImpl sender = sender(settings);
            MimeMessage mail = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mail, false, "UTF-8");
            helper.setFrom(fromAddress(settings));
            if (StringUtils.hasText(settings.getReplyToEmail())) {
                helper.setReplyTo(settings.getReplyToEmail());
            }
            helper.setTo(recipients(message));
            helper.setSubject(message.getSubject());
            helper.setText(message.getBody() == null ? "" : message.getBody(), false);
            sender.send(mail);
        } catch (MessagingException ex) {
            throw new IllegalStateException("SMTP delivery failed: " + ex.getMessage(), ex);
        }
    }

    private InternetAddress fromAddress(CrmSmtpSettings settings) throws MessagingException {
        try {
            return StringUtils.hasText(settings.getFromName())
                    ? new InternetAddress(settings.getFromEmail(), settings.getFromName())
                    : new InternetAddress(settings.getFromEmail());
        } catch (java.io.UnsupportedEncodingException ex) {
            throw new MessagingException("Invalid SMTP from name", ex);
        }
    }

    private String[] recipients(CrmMailDetails message) {
        String[] values = Arrays.stream(message.getRecipients().split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .toArray(String[]::new);
        if (values.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recipient email is required");
        }
        return values;
    }

    public void testConnection() {
        try {
            sender(currentEnabledSettings()).testConnection();
        } catch (MessagingException ex) {
            throw new IllegalStateException("SMTP connection failed: " + ex.getMessage(), ex);
        }
    }

    private CrmSmtpSettings currentEnabledSettings() {
        CrmSmtpSettings settings = settingsRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "SMTP is not configured"));
        if (!settings.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "SMTP is disabled");
        }
        if (!StringUtils.hasText(settings.getHost()) || settings.getPort() == null || !StringUtils.hasText(settings.getFromEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "SMTP host, port, and from email are required");
        }
        return settings;
    }

    private JavaMailSenderImpl sender(CrmSmtpSettings settings) {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(settings.getHost());
        sender.setPort(settings.getPort());
        if (StringUtils.hasText(settings.getUsername())) {
            sender.setUsername(settings.getUsername());
        }
        if (StringUtils.hasText(settings.getPassword())) {
            sender.setPassword(settings.getPassword());
        }
        Properties properties = sender.getJavaMailProperties();
        properties.put("mail.smtp.auth", String.valueOf(StringUtils.hasText(settings.getUsername())));
        properties.put("mail.smtp.connectiontimeout", "10000");
        properties.put("mail.smtp.timeout", "10000");
        properties.put("mail.smtp.writetimeout", "10000");
        String securityMode = settings.getSecurityMode() == null ? "STARTTLS" : settings.getSecurityMode();
        if ("SSL".equalsIgnoreCase(securityMode)) {
            properties.put("mail.smtp.ssl.enable", "true");
        } else if ("STARTTLS".equalsIgnoreCase(securityMode)) {
            properties.put("mail.smtp.starttls.enable", "true");
        }
        return sender;
    }
}
