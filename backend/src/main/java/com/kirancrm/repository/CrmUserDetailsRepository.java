package com.kirancrm.repository;

import com.kirancrm.domain.CrmUserDetails;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CrmUserDetailsRepository extends JpaRepository<CrmUserDetails, Long> {
    Optional<CrmUserDetails> findByEmail(String email);
}
