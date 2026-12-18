package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        Long complaintId,
        String complaintCode,
        String title,
        String message,
        String type,
        Boolean isRead,
        LocalDateTime createdAt
) {}
