package com.grampanchayat.seva.dto;

import com.grampanchayat.seva.entity.Role;

public record UserProfileDto(
        Long userId,
        String fullName,
        String email,
        String mobileNumber,
        Role role,
        Long profileId,
        String villageName,
        String address,
        String wardNumber,
        String employeeCode,
        String department,
        String designation,
        String panchayatName
) {}
