package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;

public record AssignmentDto(
        Long id,
        Long staffId,
        String staffName,
        String employeeCode,
        String department,
        String designation,
        String staffMobile,
        String assignedByName,
        LocalDateTime assignedAt,
        String workRemarks,
        LocalDateTime startedAt,
        LocalDateTime completedAt,
        Boolean active
) {}
