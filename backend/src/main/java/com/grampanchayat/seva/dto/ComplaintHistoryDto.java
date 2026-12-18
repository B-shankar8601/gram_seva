package com.grampanchayat.seva.dto;

import java.time.LocalDateTime;

public record ComplaintHistoryDto(
        Long id,
        String status,
        String remarks,
        String changedByName,
        String changedByRole,
        LocalDateTime changedAt
) {}
