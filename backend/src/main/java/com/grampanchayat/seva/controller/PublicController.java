package com.grampanchayat.seva.controller;

import com.grampanchayat.seva.dto.PublicTrackResponse;
import com.grampanchayat.seva.entity.ComplaintCategory;
import com.grampanchayat.seva.entity.ComplaintStatus;
import com.grampanchayat.seva.repository.ComplaintRepository;
import com.grampanchayat.seva.service.ComplaintService;
import com.grampanchayat.seva.service.GeocodingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final ComplaintService complaintService;
    private final ComplaintRepository complaintRepository;
    private final GeocodingService geocodingService;

    public PublicController(
            ComplaintService complaintService,
            ComplaintRepository complaintRepository,
            GeocodingService geocodingService
    ) {
        this.complaintService = complaintService;
        this.complaintRepository = complaintRepository;
        this.geocodingService = geocodingService;
    }

    @GetMapping("/track/{complaintCode}")
    public ResponseEntity<PublicTrackResponse> trackComplaint(@PathVariable String complaintCode) {
        return ResponseEntity.ok(complaintService.trackByComplaintCode(complaintCode));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(Arrays.stream(ComplaintCategory.values()).map(ComplaintCategory::getLabel).toList());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getPublicSummaryStats() {
        long total = complaintRepository.count();
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        return ResponseEntity.ok(Map.of(
                "totalComplaints", total,
                "resolvedComplaints", resolved,
                "inProgressComplaints", inProgress
        ));
    }

    @GetMapping("/geocode")
    public ResponseEntity<List<GeocodingService.GeocodeResult>> geocode(@RequestParam String query) {
        return ResponseEntity.ok(geocodingService.searchLocation(query));
    }

    @GetMapping("/reverse-geocode")
    public ResponseEntity<GeocodingService.GeocodeResult> reverseGeocode(
            @RequestParam double lat,
            @RequestParam double lon
    ) {
        return ResponseEntity.ok(geocodingService.reverseGeocode(lat, lon));
    }
}
