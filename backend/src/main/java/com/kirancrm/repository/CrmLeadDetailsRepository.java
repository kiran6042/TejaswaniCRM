package com.kirancrm.repository;

import com.kirancrm.domain.CrmLeadDetails;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmLeadDetailsRepository extends JpaRepository<CrmLeadDetails, Long> {
    long countByConvertedFalse();
}
