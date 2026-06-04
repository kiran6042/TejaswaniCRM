package com.kirancrm.repository;

import com.kirancrm.domain.CrmLeadDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CrmLeadDetailsRepository extends JpaRepository<CrmLeadDetails, Long>, JpaSpecificationExecutor<CrmLeadDetails> {
    long countByConvertedFalse();
}
