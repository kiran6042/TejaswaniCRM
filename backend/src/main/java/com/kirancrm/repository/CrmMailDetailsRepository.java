package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmMailDetails;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmMailDetailsRepository extends JpaRepository<CrmMailDetails, Long> {
    List<CrmMailDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);

    List<CrmMailDetails> findTop50ByStatusAndScheduledAtLessThanEqualOrderByScheduledAtAsc(String status, LocalDateTime scheduledAt);
}
