package com.grampanchayat.seva.service;

import com.grampanchayat.seva.dto.StaffCreateRequest;
import com.grampanchayat.seva.dto.StaffResponse;
import com.grampanchayat.seva.dto.StaffUpdateRequest;
import com.grampanchayat.seva.entity.*;
import com.grampanchayat.seva.repository.AssignmentRepository;
import com.grampanchayat.seva.repository.StaffRepository;
import com.grampanchayat.seva.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StaffService {

    private final StaffRepository staffRepository;
    private final UserRepository userRepository;
    private final AssignmentRepository assignmentRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffService(
            StaffRepository staffRepository,
            UserRepository userRepository,
            AssignmentRepository assignmentRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.staffRepository = staffRepository;
        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff() {
        return staffRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public StaffResponse createStaff(StaffCreateRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        String mobile = request.getMobileNumber().trim();
        String empCode = request.getEmployeeCode().trim().toUpperCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email is already registered.");
        }
        if (userRepository.existsByMobileNumber(mobile)) {
            throw new IllegalArgumentException("Mobile number is already registered.");
        }
        if (staffRepository.existsByEmployeeCodeIgnoreCase(empCode)) {
            throw new IllegalArgumentException("Employee code already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setMobileNumber(mobile);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STAFF);
        user.setActive(true);
        user = userRepository.save(user);

        Staff staff = new Staff();
        staff.setUser(user);
        staff.setEmployeeCode(empCode);
        staff.setDepartment(request.getDepartment().trim());
        staff.setDesignation(request.getDesignation().trim());
        staff.setAssignedVillage(request.getAssignedVillage() != null ? request.getAssignedVillage().trim() : null);
        staff.setAvailable(true);
        staff = staffRepository.save(staff);

        return toResponse(staff);
    }

    @Transactional
    public StaffResponse updateStaff(Long staffId, StaffUpdateRequest request) {
        Staff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new EntityNotFoundException("Staff member not found."));
        User user = staff.getUser();

        String email = request.getEmail().trim().toLowerCase();
        String mobile = request.getMobileNumber().trim();

        userRepository.findByEmailIgnoreCase(email).ifPresent(existing -> {
            if (!existing.getId().equals(user.getId())) {
                throw new IllegalArgumentException("Email is already in use by another account.");
            }
        });
        userRepository.findByMobileNumber(mobile).ifPresent(existing -> {
            if (!existing.getId().equals(user.getId())) {
                throw new IllegalArgumentException("Mobile number is already in use by another account.");
            }
        });

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setMobileNumber(mobile);
        if (request.getActive() != null) {
            user.setActive(request.getActive());
        }
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6) {
                throw new IllegalArgumentException("New password must be at least 6 characters.");
            }
            user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        }
        userRepository.save(user);

        staff.setDepartment(request.getDepartment().trim());
        staff.setDesignation(request.getDesignation().trim());
        staff.setAssignedVillage(request.getAssignedVillage() != null ? request.getAssignedVillage().trim() : null);
        if (request.getAvailable() != null) {
            staff.setAvailable(request.getAvailable());
        }
        staff = staffRepository.save(staff);

        return toResponse(staff);
    }

    @Transactional
    public String deleteStaff(Long staffId) {
        Staff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new EntityNotFoundException("Staff member not found."));

        List<Assignment> assignments = assignmentRepository.findByStaffIdOrderByAssignedAtDesc(staffId);
        boolean hasCompletedHistory = assignments.stream()
                .anyMatch(a -> a.getComplaint().getStatus() == ComplaintStatus.RESOLVED || a.getCompletedAt() != null);

        if (hasCompletedHistory) {
            // Preserve audit history and uploaded evidence; deactivate login & unassign pending work
            User user = staff.getUser();
            user.setActive(false);
            userRepository.save(user);
            staff.setAvailable(false);
            staffRepository.save(staff);
            return "Staff member has completed complaint audit history; account was deactivated to preserve evidence.";
        }

        assignmentRepository.deleteAll(assignments);
        User user = staff.getUser();
        staffRepository.delete(staff);
        userRepository.delete(user);
        return "Staff account deleted successfully.";
    }

    private StaffResponse toResponse(Staff s) {
        List<Assignment> activeAssignments = assignmentRepository.findByStaffIdAndActiveTrueOrderByAssignedAtDesc(s.getId());
        long completed = activeAssignments.stream()
                .filter(a -> a.getComplaint().getStatus() == ComplaintStatus.RESOLVED)
                .count();
        long activeTasks = activeAssignments.stream()
                .filter(a -> a.getComplaint().getStatus() != ComplaintStatus.RESOLVED
                        && a.getComplaint().getStatus() != ComplaintStatus.REJECTED)
                .count();

        return new StaffResponse(
                s.getId(),
                s.getUser().getId(),
                s.getUser().getFullName(),
                s.getUser().getEmail(),
                s.getUser().getMobileNumber(),
                s.getEmployeeCode(),
                s.getDepartment(),
                s.getDesignation(),
                s.getAssignedVillage(),
                s.getAvailable(),
                s.getUser().getActive(),
                activeAssignments.size(),
                activeTasks,
                completed,
                s.getCreatedAt()
        );
    }
}
