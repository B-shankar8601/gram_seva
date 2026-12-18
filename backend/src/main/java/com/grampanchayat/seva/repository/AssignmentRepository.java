package com.grampanchayat.seva.repository;

import com.grampanchayat.seva.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    Optional<Assignment> findByComplaintIdAndActiveTrue(Long complaintId);
    List<Assignment> findByComplaintIdOrderByAssignedAtDesc(Long complaintId);
    List<Assignment> findByStaffIdAndActiveTrueOrderByAssignedAtDesc(Long staffId);
    List<Assignment> findByStaffIdOrderByAssignedAtDesc(Long staffId);
}
