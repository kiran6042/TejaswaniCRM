package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmNoteDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmNoteDetailsRepository extends JpaRepository<CrmNoteDetails, Long> {
    List<CrmNoteDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);
}
