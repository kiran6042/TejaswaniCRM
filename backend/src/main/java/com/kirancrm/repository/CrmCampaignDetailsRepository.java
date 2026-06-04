package com.kirancrm.repository;

import com.kirancrm.domain.CrmCampaignDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CrmCampaignDetailsRepository extends JpaRepository<CrmCampaignDetails, Long>, JpaSpecificationExecutor<CrmCampaignDetails> {
}
