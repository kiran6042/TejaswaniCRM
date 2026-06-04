package com.kirancrm.repository;

import com.kirancrm.domain.CrmCustomViewDetails;
import com.kirancrm.domain.CrmUserDetails;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmCustomViewDetailsRepository extends JpaRepository<CrmCustomViewDetails, Long> {
    List<CrmCustomViewDetails> findByOwnerAndModuleApiNameOrderByNameAsc(CrmUserDetails owner, String moduleApiName);

    Optional<CrmCustomViewDetails> findByOwnerAndModuleApiNameAndName(CrmUserDetails owner, String moduleApiName, String name);
}
