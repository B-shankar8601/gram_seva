package com.grampanchayat.seva.dto;

public record StaffStatsDto(
        long assignedTasks,
        long pendingTasks,
        long workInProgress,
        long completedTasks
) {}
