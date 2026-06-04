package com.kirancrm.repository;

import com.kirancrm.domain.CrmAccountDetails;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CrmAccountDetailsRepository extends JpaRepository<CrmAccountDetails, Long>, JpaSpecificationExecutor<CrmAccountDetails> {
    List<CrmAccountDetails> findByParentAccountId(Long parentAccountId);
}
