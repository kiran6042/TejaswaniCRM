package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmMeetingDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmMeetingDetailsRepository extends JpaRepository<CrmMeetingDetails, Long> {
    List<CrmMeetingDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);
}
