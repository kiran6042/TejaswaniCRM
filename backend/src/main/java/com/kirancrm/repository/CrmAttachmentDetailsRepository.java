package com.kirancrm.repository;

import com.kirancrm.common.RelatedModule;
import com.kirancrm.domain.CrmAttachmentDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmAttachmentDetailsRepository extends JpaRepository<CrmAttachmentDetails, Long> {
    List<CrmAttachmentDetails> findByRelatedModuleAndRelatedRecordIdOrderByCreatedAtDesc(RelatedModule relatedModule, Long relatedRecordId);
}
