package com.kirancrm.repository;

import com.kirancrm.domain.CrmContactDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CrmContactDetailsRepository extends JpaRepository<CrmContactDetails, Long>, JpaSpecificationExecutor<CrmContactDetails> {
    List<CrmContactDetails> findByAccountId(Long accountId);
    List<CrmContactDetails> findByReportsToContactId(Long reportsToContactId);
}
