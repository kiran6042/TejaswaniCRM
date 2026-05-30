package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmTaskDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmTaskDetailsRepository extends JpaRepository<CrmTaskDetails, Long> {
    List<CrmTaskDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);
}
