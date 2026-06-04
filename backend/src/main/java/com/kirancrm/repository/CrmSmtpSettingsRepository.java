package com.kirancrm.repository;

import com.kirancrm.domain.CrmSmtpSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmSmtpSettingsRepository extends JpaRepository<CrmSmtpSettings, Long> {
}
