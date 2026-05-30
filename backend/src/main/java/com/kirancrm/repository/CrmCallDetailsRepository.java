package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmCallDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmCallDetailsRepository extends JpaRepository<CrmCallDetails, Long> {
    List<CrmCallDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);
}
