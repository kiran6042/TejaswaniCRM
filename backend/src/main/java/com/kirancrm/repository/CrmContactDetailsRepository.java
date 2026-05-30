package com.kirancrm.repository;

import com.kirancrm.domain.CrmContactDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmContactDetailsRepository extends JpaRepository<CrmContactDetails, Long> {
    List<CrmContactDetails> findByAccountId(Long accountId);
}
