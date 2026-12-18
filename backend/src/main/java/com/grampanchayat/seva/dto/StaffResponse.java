package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;

public record StaffResponse(
        Long id,
        Long userId,
        String fullName,
        String email,
        String mobileNumber,
        String employeeCode,
        String department,
        String designation,
        String assignedVillage,
        Boolean available,
        Boolean active,
        long totalAssigned,
        long activeTasks,
        long completedTasks,
        LocalDateTime createdAt
) {}
