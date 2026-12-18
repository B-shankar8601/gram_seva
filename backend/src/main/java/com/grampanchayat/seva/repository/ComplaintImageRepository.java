package com.grampanchayat.seva.repository;

import com.grampanchayat.seva.entity.ComplaintImage;
import com.grampanchayat.seva.entity.ImageType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintImageRepository extends JpaRepository<ComplaintImage, Long> {
    List<ComplaintImage> findByComplaintIdOrderByUploadedAtAsc(Long complaintId);
    List<ComplaintImage> findByComplaintIdAndImageType(Long complaintId, ImageType imageType);
}
