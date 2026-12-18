package com.grampanchayat.seva.controller;

import com.grampanchayat.seva.dto.*;
import com.grampanchayat.seva.security.CustomUserDetails;
import com.grampanchayat.seva.service.ComplaintService;
import com.grampanchayat.seva.service.StaffService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ComplaintService complaintService;
    private final StaffService staffService;

    public AdminController(ComplaintService complaintService, StaffService staffService) {
        this.complaintService = complaintService;
        this.staffService = staffService;
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminAnalyticsDto> getAnalytics() {
        return ResponseEntity.ok(complaintService.getAdminAnalytics());
    }

    @GetMapping("/complaints")
    public ResponseEntity<PageResponse<ComplaintResponse>> getAllComplaints(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String village,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(complaintService.getAdminComplaints(
                search, category, village, status, fromDate, toDate, page, size
        ));
    }

    @GetMapping("/complaints/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintById(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getAdminComplaintById(id));
    }

    @PostMapping("/complaints/{id}/assign")
    public ResponseEntity<ComplaintResponse> assignComplaint(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody AssignComplaintRequest request
    ) {
        return ResponseEntity.ok(complaintService.assignComplaint(principal.getUser(), id, request));
    }

    @PatchMapping("/complaints/{id}/status")
    public ResponseEntity<ComplaintResponse> updateStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateComplaintStatusRequest request
    ) {
        return ResponseEntity.ok(complaintService.updateComplaintStatusByAdmin(principal.getUser(), id, request));
    }

    // Staff Management CRUD
    @GetMapping("/staff")
    public ResponseEntity<List<StaffResponse>> listStaff() {
        return ResponseEntity.ok(staffService.getAllStaff());
    }

    @PostMapping("/staff")
    public ResponseEntity<StaffResponse> createStaff(@Valid @RequestBody StaffCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(staffService.createStaff(request));
    }

    @PutMapping("/staff/{id}")
    public ResponseEntity<StaffResponse> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody StaffUpdateRequest request
    ) {
        return ResponseEntity.ok(staffService.updateStaff(id, request));
    }

    @DeleteMapping("/staff/{id}")
    public ResponseEntity<Map<String, String>> deleteStaff(@PathVariable Long id) {
        String message = staffService.deleteStaff(id);
        return ResponseEntity.ok(Map.of("message", message));
    }
}
