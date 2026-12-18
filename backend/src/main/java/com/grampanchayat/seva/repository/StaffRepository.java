package com.grampanchayat.seva.repository;

import com.grampanchayat.seva.entity.Staff;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffRepository extends JpaRepository<Staff, Long> {
    Optional<Staff> findByUserId(Long userId);
    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);
}
