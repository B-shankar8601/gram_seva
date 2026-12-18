package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ComplaintResponse(
        Long id,
        String complaintCode,
        String title,
        String category,
        String description,
        String villageName,
        String locationAddress,
        Double latitude,
        Double longitude,
        String status,
        String adminRemarks,
        String resolutionSummary,
        LocalDateTime reportedAt,
        LocalDateTime resolvedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        CitizenSummaryDto citizen,
        AssignmentDto activeAssignment,
        List<ComplaintImageDto> beforeImages,
        List<ComplaintImageDto> afterImages,
        List<ComplaintHistoryDto> history
) {
    public record CitizenSummaryDto(
            Long citizenId,
            String fullName,
            String mobileNumber,
            String email,
            String villageName,
            String address
    ) {}
}
