package com.grampanchayat.seva.repository;

import com.grampanchayat.seva.entity.Complaint;
import com.grampanchayat.seva.entity.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {

    Optional<Complaint> findByComplaintCodeIgnoreCase(String complaintCode);

    Page<Complaint> findByCitizenIdOrderByReportedAtDesc(Long citizenId, Pageable pageable);

    List<Complaint> findByCitizenIdOrderByReportedAtDesc(Long citizenId);

    long countByCitizenId(Long citizenId);

    long countByCitizenIdAndStatus(Long citizenId, ComplaintStatus status);

    long countByStatus(ComplaintStatus status);

    @Query("SELECT DISTINCT c.villageName FROM Complaint c ORDER BY c.villageName ASC")
    List<String> findDistinctVillages();

    @Query("SELECT c FROM Complaint c JOIN c.assignments a WHERE a.staff.id = :staffId AND a.active = true ORDER BY c.reportedAt DESC")
    List<Complaint> findActiveAssignedByStaffId(Long staffId);

    @Query("SELECT c FROM Complaint c JOIN c.assignments a WHERE a.staff.id = :staffId ORDER BY c.reportedAt DESC")
    List<Complaint> findAllByAssignedStaffId(Long staffId);
}
