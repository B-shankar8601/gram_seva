package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PublicTrackResponse(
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
        String citizenName,
        String assignedStaffName,
        String assignedStaffDepartment,
        String assignedStaffDesignation,
        String workRemarks,
        List<ComplaintImageDto> beforeImages,
        List<ComplaintImageDto> afterImages,
        List<ComplaintHistoryDto> history
) {}
