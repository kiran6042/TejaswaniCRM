package com.kirancrm.repository;

import com.kirancrm.domain.CrmDealDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CrmDealDetailsRepository extends JpaRepository<CrmDealDetails, Long>, JpaSpecificationExecutor<CrmDealDetails> {
    List<CrmDealDetails> findByAccountId(Long accountId);
    List<CrmDealDetails> findByContactId(Long contactId);
}
