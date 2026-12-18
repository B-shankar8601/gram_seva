package com.grampanchayat.seva.dto;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserProfileDto user
) {}
