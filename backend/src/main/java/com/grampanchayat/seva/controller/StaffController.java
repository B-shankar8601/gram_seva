package com.grampanchayat.seva.controller;

import com.grampanchayat.seva.dto.ComplaintResponse;
import com.grampanchayat.seva.dto.StaffStatsDto;
import com.grampanchayat.seva.security.CustomUserDetails;
import com.grampanchayat.seva.service.ComplaintService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
public class StaffController {

    private final ComplaintService complaintService;

    public StaffController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/stats")
    public ResponseEntity<StaffStatsDto> getStats(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(complaintService.getStaffStats(principal.getUser()));
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<ComplaintResponse>> getAssignedComplaints(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(complaintService.getStaffAssignedComplaints(principal.getUser(), status, search));
    }

    @GetMapping("/complaints/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintById(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(complaintService.getStaffComplaintById(principal.getUser(), id));
    }

    @PostMapping(value = "/complaints/{id}/work", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintResponse> updateWorkProgress(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String workRemarks,
            @RequestParam(required = false) MultipartFile afterPhoto
    ) {
        return ResponseEntity.ok(complaintService.updateStaffWork(
                principal.getUser(), id, status, workRemarks, afterPhoto
        ));
    }
}
