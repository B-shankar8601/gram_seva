package com.grampanchayat.seva.dto;

public record CitizenStatsDto(
        long totalComplaints,
        long pendingComplaints,
        long inProgressComplaints,
        long resolvedComplaints,
        long rejectedComplaints
) {}
