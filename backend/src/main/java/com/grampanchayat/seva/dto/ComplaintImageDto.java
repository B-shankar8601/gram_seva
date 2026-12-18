package com.grampanchayat.seva.dto;

import com.grampanchayat.seva.entity.ImageType;
import java.time.LocalDateTime;

public record ComplaintImageDto(
        Long id,
        ImageType imageType,
        String fileName,
        String originalName,
        String contentType,
        Long fileSize,
        String imageUrl,
        String uploadedByName,
        LocalDateTime uploadedAt
) {}
