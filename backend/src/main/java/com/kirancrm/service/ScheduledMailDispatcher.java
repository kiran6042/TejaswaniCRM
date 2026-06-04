package com.kirancrm.service;

import com.kirancrm.domain.CrmMailDetails;
import com.kirancrm.repository.CrmMailDetailsRepository;
import java.time.LocalDateTime;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ScheduledMailDispatcher {
    private final CrmMailDetailsRepository mailDetails;
    private final SmtpDeliveryService smtpDelivery;

    public ScheduledMailDispatcher(CrmMailDetailsRepository mailDetails, SmtpDeliveryService smtpDelivery) {
        this.mailDetails = mailDetails;
        this.smtpDelivery = smtpDelivery;
    }

    @Scheduled(fixedDelayString = "${kirancrm.mail.scheduler.fixed-delay-ms:60000}")
    @Transactional
    public void sendDueScheduledMail() {
        mailDetails.findTop50ByStatusAndScheduledAtLessThanEqualOrderByScheduledAtAsc(
                        CrmMailDetails.STATUS_SCHEDULED,
                        LocalDateTime.now()
                )
                .forEach(this::dispatch);
    }

    private void dispatch(CrmMailDetails mail) {
        mail.setStatus(CrmMailDetails.STATUS_SENDING);
        mail.setProviderStatus("SMTP delivery started");
        try {
            smtpDelivery.send(mail);
            mail.setStatus(CrmMailDetails.STATUS_SENT);
            mail.setSentAt(LocalDateTime.now());
            mail.setProviderStatus("SMTP delivered");
            mail.setErrorMessage(null);
        } catch (RuntimeException ex) {
            mail.setStatus(CrmMailDetails.STATUS_FAILED);
            mail.setProviderStatus("SMTP failed");
            mail.setErrorMessage(truncate(ex.getMessage() == null ? "SMTP delivery failed" : ex.getMessage(), 500));
        }
    }

    private String truncate(String value, int maxLength) {
        if (value == null || value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength);
    }
}
