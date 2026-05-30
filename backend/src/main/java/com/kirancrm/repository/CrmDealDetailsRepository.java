package com.kirancrm.repository;

import com.kirancrm.domain.CrmDealDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmDealDetailsRepository extends JpaRepository<CrmDealDetails, Long> {
    List<CrmDealDetails> findByAccountId(Long accountId);
    List<CrmDealDetails> findByContactId(Long contactId);
}
