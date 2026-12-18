package com.grampanchayat.seva.controller;

import com.grampanchayat.seva.dto.CitizenStatsDto;
import com.grampanchayat.seva.dto.ComplaintResponse;
import com.grampanchayat.seva.dto.PageResponse;
import com.grampanchayat.seva.security.CustomUserDetails;
import com.grampanchayat.seva.service.ComplaintService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/citizen")
public class CitizenComplaintController {

    private final ComplaintService complaintService;

    public CitizenComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/stats")
    public ResponseEntity<CitizenStatsDto> getStats(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(complaintService.getCitizenStats(principal.getUser()));
    }

    @GetMapping("/complaints")
    public ResponseEntity<PageResponse<ComplaintResponse>> getMyComplaints(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(complaintService.getCitizenComplaints(
                principal.getUser(), search, status, category, page, size
        ));
    }

    @GetMapping("/complaints/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintById(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(complaintService.getCitizenComplaintById(principal.getUser(), id));
    }

    @PostMapping(value = "/complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintResponse> submitComplaint(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam String title,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam String villageName,
            @RequestParam(required = false) String locationAddress,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime reportedAt,
            @RequestParam(required = false) MultipartFile photo
    ) {
        ComplaintResponse created = complaintService.submitComplaint(
                principal.getUser(), title, category, description, villageName,
                locationAddress, latitude, longitude, reportedAt, photo
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
