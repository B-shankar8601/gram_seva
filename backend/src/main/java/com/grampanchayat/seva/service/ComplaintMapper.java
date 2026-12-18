package com.grampanchayat.seva.service;

import com.grampanchayat.seva.dto.*;
import com.grampanchayat.seva.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ComplaintMapper {

    public ComplaintResponse toComplaintResponse(Complaint c) {
        Citizen citizen = c.getCitizen();
        ComplaintResponse.CitizenSummaryDto citizenDto = new ComplaintResponse.CitizenSummaryDto(
                citizen.getId(),
                citizen.getUser().getFullName(),
                citizen.getUser().getMobileNumber(),
                citizen.getUser().getEmail(),
                citizen.getVillageName(),
                citizen.getAddress()
        );

        Assignment activeAssignment = c.getAssignments().stream()
                .filter(a -> Boolean.TRUE.equals(a.getActive()))
                .findFirst()
                .orElse(c.getAssignments().isEmpty() ? null : c.getAssignments().get(0));

        AssignmentDto assignmentDto = activeAssignment == null ? null : toAssignmentDto(activeAssignment);

        List<ComplaintImageDto> beforeImages = c.getImages().stream()
                .filter(img -> img.getImageType() == ImageType.BEFORE)
                .map(this::toImageDto)
                .toList();

        List<ComplaintImageDto> afterImages = c.getImages().stream()
                .filter(img -> img.getImageType() == ImageType.AFTER)
                .map(this::toImageDto)
                .toList();

        List<ComplaintHistoryDto> historyDtos = c.getStatusHistory().stream()
                .map(this::toHistoryDto)
                .toList();

        return new ComplaintResponse(
                c.getId(),
                c.getComplaintCode(),
                c.getTitle(),
                c.getCategory().getLabel(),
                c.getDescription(),
                c.getVillageName(),
                c.getLocationAddress(),
                c.getLatitude(),
                c.getLongitude(),
                c.getStatus().getLabel(),
                c.getAdminRemarks(),
                c.getResolutionSummary(),
                c.getReportedAt(),
                c.getResolvedAt(),
                c.getCreatedAt(),
                c.getUpdatedAt(),
                citizenDto,
                assignmentDto,
                beforeImages,
                afterImages,
                historyDtos
        );
    }

    public PublicTrackResponse toPublicTrackResponse(Complaint c) {
        Assignment activeAssignment = c.getAssignments().stream()
                .filter(a -> Boolean.TRUE.equals(a.getActive()))
                .findFirst()
                .orElse(c.getAssignments().isEmpty() ? null : c.getAssignments().get(0));

        List<ComplaintImageDto> beforeImages = c.getImages().stream()
                .filter(img -> img.getImageType() == ImageType.BEFORE)
                .map(this::toImageDto)
                .toList();

        List<ComplaintImageDto> afterImages = c.getImages().stream()
                .filter(img -> img.getImageType() == ImageType.AFTER)
                .map(this::toImageDto)
                .toList();

        List<ComplaintHistoryDto> historyDtos = c.getStatusHistory().stream()
                .map(this::toHistoryDto)
                .toList();

        return new PublicTrackResponse(
                c.getComplaintCode(),
                c.getTitle(),
                c.getCategory().getLabel(),
                c.getDescription(),
                c.getVillageName(),
                c.getLocationAddress(),
                c.getLatitude(),
                c.getLongitude(),
                c.getStatus().getLabel(),
                c.getAdminRemarks(),
                c.getResolutionSummary(),
                c.getReportedAt(),
                c.getResolvedAt(),
                c.getCitizen().getUser().getFullName(),
                activeAssignment != null ? activeAssignment.getStaff().getUser().getFullName() : null,
                activeAssignment != null ? activeAssignment.getStaff().getDepartment() : null,
                activeAssignment != null ? activeAssignment.getStaff().getDesignation() : null,
                activeAssignment != null ? activeAssignment.getWorkRemarks() : null,
                beforeImages,
                afterImages,
                historyDtos
        );
    }

    private AssignmentDto toAssignmentDto(Assignment a) {
        Staff s = a.getStaff();
        return new AssignmentDto(
                a.getId(),
                s.getId(),
                s.getUser().getFullName(),
                s.getEmployeeCode(),
                s.getDepartment(),
                s.getDesignation(),
                s.getUser().getMobileNumber(),
                a.getAssignedBy().getUser().getFullName(),
                a.getAssignedAt(),
                a.getWorkRemarks(),
                a.getStartedAt(),
                a.getCompletedAt(),
                a.getActive()
        );
    }

    private ComplaintImageDto toImageDto(ComplaintImage img) {
        return new ComplaintImageDto(
                img.getId(),
                img.getImageType(),
                img.getFileName(),
                img.getOriginalName(),
                img.getContentType(),
                img.getFileSize(),
                "/api/files/" + img.getFileName(),
                img.getUploadedBy().getFullName(),
                img.getUploadedAt()
        );
    }

    private ComplaintHistoryDto toHistoryDto(ComplaintStatusHistory h) {
        return new ComplaintHistoryDto(
                h.getId(),
                h.getStatus().getLabel(),
                h.getRemarks(),
                h.getChangedBy().getFullName(),
                h.getChangedBy().getRole().name(),
                h.getChangedAt()
        );
    }
}
