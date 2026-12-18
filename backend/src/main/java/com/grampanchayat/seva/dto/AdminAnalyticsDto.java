package com.grampanchayat.seva.dto;

import java.util.List;

public record AdminAnalyticsDto(
        long totalComplaints,
        long pendingComplaints,
        long inProgressComplaints,
        long resolvedComplaints,
        long rejectedComplaints,
        List<CategoryCount> byCategory,
        List<MonthlyCount> monthlyStats,
        List<StatusSummary> pendingVsResolved,
        List<StaffPerformance> staffPerformance,
        List<String> villages
) {
    public record CategoryCount(String category, long count) {}
    public record MonthlyCount(String month, long total, long resolved, long pending) {}
    public record StatusSummary(String label, long value) {}
    public record StaffPerformance(
            Long staffId,
            String staffName,
            String department,
            long assigned,
            long inProgress,
            long completed
    ) {}
}
