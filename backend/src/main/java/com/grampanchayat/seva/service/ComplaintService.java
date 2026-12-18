package com.grampanchayat.seva.service;

import com.grampanchayat.seva.dto.*;
import com.grampanchayat.seva.entity.*;
import com.grampanchayat.seva.repository.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ComplaintService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final ComplaintRepository complaintRepository;
    private final CitizenRepository citizenRepository;
    private final AdminRepository adminRepository;
    private final StaffRepository staffRepository;
    private final ComplaintImageRepository complaintImageRepository;
    private final AssignmentRepository assignmentRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final ComplaintMapper mapper;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            CitizenRepository citizenRepository,
            AdminRepository adminRepository,
            StaffRepository staffRepository,
            ComplaintImageRepository complaintImageRepository,
            AssignmentRepository assignmentRepository,
            ComplaintStatusHistoryRepository historyRepository,
            FileStorageService fileStorageService,
            NotificationService notificationService,
            ComplaintMapper mapper
    ) {
        this.complaintRepository = complaintRepository;
        this.citizenRepository = citizenRepository;
        this.adminRepository = adminRepository;
        this.staffRepository = staffRepository;
        this.complaintImageRepository = complaintImageRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.mapper = mapper;
    }

    // =========================================================================
    // CITIZEN OPERATIONS
    // =========================================================================

    @Transactional
    public ComplaintResponse submitComplaint(
            User user,
            String title,
            String categoryStr,
            String description,
            String villageName,
            String locationAddress,
            Double latitude,
            Double longitude,
            LocalDateTime reportedAt,
            MultipartFile photo
    ) {
        Citizen citizen = citizenRepository.findByUserId(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("Citizen profile not found."));

        if (title == null || title.isBlank()) throw new IllegalArgumentException("Complaint title is required.");
        if (description == null || description.isBlank()) throw new IllegalArgumentException("Description is required.");
        if (villageName == null || villageName.isBlank()) throw new IllegalArgumentException("Village name is required.");

        ComplaintCategory category = ComplaintCategory.fromValue(categoryStr);
        if (category == null) throw new IllegalArgumentException("Category is required.");

        Complaint complaint = new Complaint();
        complaint.setComplaintCode(generateUniqueComplaintCode());
        complaint.setCitizen(citizen);
        complaint.setTitle(title.trim());
        complaint.setCategory(category);
        complaint.setDescription(description.trim());
        complaint.setVillageName(villageName.trim());
        complaint.setLocationAddress(locationAddress != null ? locationAddress.trim() : null);
        complaint.setLatitude(latitude);
        complaint.setLongitude(longitude);
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setReportedAt(reportedAt != null ? reportedAt : LocalDateTime.now());

        complaint = complaintRepository.save(complaint);

        if (photo != null && !photo.isEmpty()) {
            FileStorageService.StoredFile stored = fileStorageService.storeComplaintImage(photo, "before");
            ComplaintImage img = new ComplaintImage();
            img.setComplaint(complaint);
            img.setImageType(ImageType.BEFORE);
            img.setFileName(stored.fileName());
            img.setOriginalName(stored.originalName());
            img.setContentType(stored.contentType());
            img.setFileSize(stored.fileSize());
            img.setFilePath(stored.filePath());
            img.setUploadedBy(user);
            complaintImageRepository.save(img);
            complaint.getImages().add(img);
        }

        appendHistory(complaint, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", user);

        notificationService.notifyUser(
                user,
                complaint,
                "Complaint Submitted (" + complaint.getComplaintCode() + ")",
                "Your complaint \"" + complaint.getTitle() + "\" has been registered successfully.",
                "COMPLAINT_SUBMITTED"
        );
        notificationService.notifyAllAdmins(
                complaint,
                "New Complaint Reported (" + complaint.getComplaintCode() + ")",
                citizen.getUser().getFullName() + " reported \"" + complaint.getTitle() + "\" in " + complaint.getVillageName() + ".",
                "NEW_COMPLAINT"
        );

        Complaint saved = complaintRepository.findById(complaint.getId()).orElse(complaint);
        return mapper.toComplaintResponse(saved);
    }

    @Transactional(readOnly = true)
    public CitizenStatsDto getCitizenStats(User user) {
        Citizen citizen = citizenRepository.findByUserId(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("Citizen profile not found."));
        long total = complaintRepository.countByCitizenId(citizen.getId());
        long submitted = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.SUBMITTED);
        long underReview = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.UNDER_REVIEW);
        long assigned = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.ASSIGNED);
        long inProgress = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.REJECTED);

        return new CitizenStatsDto(
                total,
                submitted + underReview + assigned,
                inProgress,
                resolved,
                rejected
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<ComplaintResponse> getCitizenComplaints(
            User user,
            String search,
            String statusStr,
            String categoryStr,
            int page,
            int size
    ) {
        Citizen citizen = citizenRepository.findByUserId(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("Citizen profile not found."));

        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), Sort.by(Sort.Direction.DESC, "reportedAt"));
        Specification<Complaint> spec = buildSpec(citizen.getId(), search, categoryStr, null, statusStr, null, null);
        Page<Complaint> result = complaintRepository.findAll(spec, pageable);
        return toPageResponse(result);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getCitizenComplaintById(User user, Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));
        if (!complaint.getCitizen().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are only authorized to view your own complaints.");
        }
        return mapper.toComplaintResponse(complaint);
    }

    // =========================================================================
    // PUBLIC TRACKING
    // =========================================================================

    @Transactional(readOnly = true)
    public PublicTrackResponse trackByComplaintCode(String complaintCode) {
        if (complaintCode == null || complaintCode.isBlank()) {
            throw new IllegalArgumentException("Complaint ID is required.");
        }
        Complaint complaint = complaintRepository.findByComplaintCodeIgnoreCase(complaintCode.trim())
                .orElseThrow(() -> new EntityNotFoundException("No complaint found with ID: " + complaintCode));
        return mapper.toPublicTrackResponse(complaint);
    }

    // =========================================================================
    // ADMIN OPERATIONS
    // =========================================================================

    @Transactional(readOnly = true)
    public PageResponse<ComplaintResponse> getAdminComplaints(
            String search,
            String category,
            String village,
            String status,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "reportedAt"));
        Specification<Complaint> spec = buildSpec(null, search, category, village, status, fromDate, toDate);
        Page<Complaint> result = complaintRepository.findAll(spec, pageable);
        return toPageResponse(result);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getAdminComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));
        return mapper.toComplaintResponse(complaint);
    }

    @Transactional
    public ComplaintResponse assignComplaint(User adminUser, Long complaintId, AssignComplaintRequest request) {
        Admin admin = adminRepository.findByUserId(adminUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("Admin profile not found."));
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));
        Staff staff = staffRepository.findById(request.getStaffId())
                .orElseThrow(() -> new EntityNotFoundException("Staff member not found."));

        if (!Boolean.TRUE.equals(staff.getUser().getActive())) {
            throw new IllegalArgumentException("Cannot assign complaint to a deactivated staff member.");
        }

        // Deactivate any previous active assignment
        assignmentRepository.findByComplaintIdAndActiveTrue(complaint.getId()).ifPresent(prev -> {
            prev.setActive(false);
            assignmentRepository.save(prev);
        });

        Assignment assignment = new Assignment();
        assignment.setComplaint(complaint);
        assignment.setStaff(staff);
        assignment.setAssignedBy(admin);
        assignment.setWorkRemarks(request.getRemarks() != null ? request.getRemarks().trim() : null);
        assignment.setActive(true);
        assignmentRepository.save(assignment);

        complaint.setStatus(ComplaintStatus.ASSIGNED);
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            complaint.setAdminRemarks(request.getRemarks().trim());
        }
        complaint = complaintRepository.save(complaint);

        String historyRemark = "Assigned to " + staff.getUser().getFullName() + " (" + staff.getDepartment() + ")"
                + (request.getRemarks() != null && !request.getRemarks().isBlank() ? " - " + request.getRemarks().trim() : "");
        appendHistory(complaint, ComplaintStatus.ASSIGNED, historyRemark, adminUser);

        notificationService.notifyUser(
                complaint.getCitizen().getUser(),
                complaint,
                "Staff Assigned (" + complaint.getComplaintCode() + ")",
                "Your complaint has been assigned to " + staff.getUser().getFullName() + " (" + staff.getDesignation() + ").",
                "COMPLAINT_ASSIGNED"
        );
        notificationService.notifyUser(
                staff.getUser(),
                complaint,
                "New Task Assigned (" + complaint.getComplaintCode() + ")",
                "You have been assigned complaint \"" + complaint.getTitle() + "\" in " + complaint.getVillageName() + ".",
                "TASK_ASSIGNED"
        );

        return mapper.toComplaintResponse(complaintRepository.findById(complaint.getId()).orElse(complaint));
    }

    @Transactional
    public ComplaintResponse updateComplaintStatusByAdmin(User adminUser, Long complaintId, UpdateComplaintStatusRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));

        ComplaintStatus newStatus = ComplaintStatus.fromValue(request.getStatus());
        String remarks = request.getRemarks() != null ? request.getRemarks().trim() : "";

        complaint.setStatus(newStatus);
        if (!remarks.isBlank()) {
            complaint.setAdminRemarks(remarks);
        }
        if (newStatus == ComplaintStatus.RESOLVED) {
            if (complaint.getResolvedAt() == null) {
                complaint.setResolvedAt(LocalDateTime.now());
            }
            if (!remarks.isBlank() && (complaint.getResolutionSummary() == null || complaint.getResolutionSummary().isBlank())) {
                complaint.setResolutionSummary(remarks);
            }
        }
        final Complaint saved = complaintRepository.save(complaint);

        appendHistory(
                saved,
                newStatus,
                !remarks.isBlank() ? remarks : "Status updated to " + newStatus.getLabel() + " by Admin.",
                adminUser
        );

        notificationService.notifyUser(
                saved.getCitizen().getUser(),
                saved,
                "Complaint Update (" + saved.getComplaintCode() + ")",
                "Status changed to " + newStatus.getLabel() + (!remarks.isBlank() ? ". Remarks: " + remarks : "."),
                newStatus == ComplaintStatus.RESOLVED ? "COMPLAINT_RESOLVED" : "ADMIN_UPDATE"
        );

        assignmentRepository.findByComplaintIdAndActiveTrue(saved.getId()).ifPresent(a ->
                notificationService.notifyUser(
                        a.getStaff().getUser(),
                        saved,
                        "Admin Remark on " + saved.getComplaintCode(),
                        "Admin updated status to " + newStatus.getLabel() + (!remarks.isBlank() ? ": " + remarks : "."),
                        "ADMIN_UPDATE"
                )
        );

        return mapper.toComplaintResponse(complaintRepository.findById(saved.getId()).orElse(saved));
    }

    @Transactional(readOnly = true)
    public AdminAnalyticsDto getAdminAnalytics() {
        List<Complaint> all = complaintRepository.findAll();

        long total = all.size();
        long submitted = all.stream().filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED).count();
        long underReview = all.stream().filter(c -> c.getStatus() == ComplaintStatus.UNDER_REVIEW).count();
        long assigned = all.stream().filter(c -> c.getStatus() == ComplaintStatus.ASSIGNED).count();
        long inProgress = all.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = all.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
        long rejected = all.stream().filter(c -> c.getStatus() == ComplaintStatus.REJECTED).count();
        long pending = submitted + underReview + assigned;

        List<AdminAnalyticsDto.CategoryCount> byCategory = Arrays.stream(ComplaintCategory.values())
                .map(cat -> new AdminAnalyticsDto.CategoryCount(
                        cat.getLabel(),
                        all.stream().filter(c -> c.getCategory() == cat).count()
                ))
                .toList();

        // Last 6 months stats
        YearMonth currentYm = YearMonth.now();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MMM yyyy");
        List<AdminAnalyticsDto.MonthlyCount> monthlyStats = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentYm.minusMonths(i);
            List<Complaint> inMonth = all.stream()
                    .filter(c -> YearMonth.from(c.getReportedAt()).equals(ym))
                    .toList();
            long mResolved = inMonth.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
            long mPending = inMonth.stream().filter(c ->
                    c.getStatus() != ComplaintStatus.RESOLVED && c.getStatus() != ComplaintStatus.REJECTED
            ).count();
            monthlyStats.add(new AdminAnalyticsDto.MonthlyCount(ym.format(monthFmt), inMonth.size(), mResolved, mPending));
        }

        List<AdminAnalyticsDto.StatusSummary> pendingVsResolved = List.of(
                new AdminAnalyticsDto.StatusSummary("Pending", pending),
                new AdminAnalyticsDto.StatusSummary("In Progress", inProgress),
                new AdminAnalyticsDto.StatusSummary("Resolved", resolved),
                new AdminAnalyticsDto.StatusSummary("Rejected", rejected)
        );

        List<Staff> allStaff = staffRepository.findAll();
        List<AdminAnalyticsDto.StaffPerformance> staffPerf = allStaff.stream()
                .map(s -> {
                    List<Assignment> staffAssignments = assignmentRepository.findByStaffIdAndActiveTrueOrderByAssignedAtDesc(s.getId());
                    long sInProgress = staffAssignments.stream()
                            .filter(a -> a.getComplaint().getStatus() == ComplaintStatus.IN_PROGRESS)
                            .count();
                    long sCompleted = staffAssignments.stream()
                            .filter(a -> a.getComplaint().getStatus() == ComplaintStatus.RESOLVED)
                            .count();
                    return new AdminAnalyticsDto.StaffPerformance(
                            s.getId(),
                            s.getUser().getFullName(),
                            s.getDepartment(),
                            staffAssignments.size(),
                            sInProgress,
                            sCompleted
                    );
                })
                .toList();

        List<String> villages = complaintRepository.findDistinctVillages();

        return new AdminAnalyticsDto(
                total,
                pending,
                inProgress,
                resolved,
                rejected,
                byCategory,
                monthlyStats,
                pendingVsResolved,
                staffPerf,
                villages
        );
    }

    // =========================================================================
    // STAFF OPERATIONS
    // =========================================================================

    @Transactional(readOnly = true)
    public StaffStatsDto getStaffStats(User staffUser) {
        Staff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("Staff profile not found."));
        List<Complaint> assigned = complaintRepository.findActiveAssignedByStaffId(staff.getId());

        long total = assigned.size();
        long pending = assigned.stream().filter(c ->
                c.getStatus() == ComplaintStatus.ASSIGNED
                        || c.getStatus() == ComplaintStatus.SUBMITTED
                        || c.getStatus() == ComplaintStatus.UNDER_REVIEW
        ).count();
        long inProgress = assigned.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long completed = assigned.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();

        return new StaffStatsDto(total, pending, inProgress, completed);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getStaffAssignedComplaints(User staffUser, String statusStr, String search) {
        Staff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("Staff profile not found."));

        List<Complaint> assigned = complaintRepository.findActiveAssignedByStaffId(staff.getId());

        ComplaintStatus filterStatus = (statusStr != null && !statusStr.isBlank() && !"ALL".equalsIgnoreCase(statusStr))
                ? ComplaintStatus.fromValue(statusStr)
                : null;
        String q = search != null ? search.trim().toLowerCase() : "";

        return assigned.stream()
                .filter(c -> filterStatus == null || c.getStatus() == filterStatus)
                .filter(c -> q.isEmpty()
                        || c.getComplaintCode().toLowerCase().contains(q)
                        || c.getTitle().toLowerCase().contains(q)
                        || c.getVillageName().toLowerCase().contains(q)
                        || c.getCitizen().getUser().getFullName().toLowerCase().contains(q))
                .map(mapper::toComplaintResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getStaffComplaintById(User staffUser, Long complaintId) {
        Staff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("Staff profile not found."));
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));

        Assignment activeAssignment = assignmentRepository.findByComplaintIdAndActiveTrue(complaintId)
                .orElseThrow(() -> new AccessDeniedException("This complaint is not assigned to you."));
        if (!activeAssignment.getStaff().getId().equals(staff.getId())) {
            throw new AccessDeniedException("You can only view complaints assigned to you.");
        }
        return mapper.toComplaintResponse(complaint);
    }

    @Transactional
    public ComplaintResponse updateStaffWork(
            User staffUser,
            Long complaintId,
            String statusStr,
            String workRemarks,
            MultipartFile afterPhoto
    ) {
        Staff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("Staff profile not found."));
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found."));

        Assignment assignment = assignmentRepository.findByComplaintIdAndActiveTrue(complaintId)
                .orElseThrow(() -> new AccessDeniedException("This complaint is not assigned to you."));
        if (!assignment.getStaff().getId().equals(staff.getId())) {
            throw new AccessDeniedException("You can only update complaints assigned to you.");
        }

        ComplaintStatus newStatus = ComplaintStatus.fromValue(statusStr);
        if (newStatus != ComplaintStatus.IN_PROGRESS && newStatus != ComplaintStatus.RESOLVED) {
            throw new IllegalArgumentException("Staff can only update status to 'In Progress' or 'Resolved'.");
        }

        String remarks = workRemarks != null ? workRemarks.trim() : "";

        // IMPORTANT: Save AFTER photo separately in complaint_images without modifying BEFORE photos
        if (afterPhoto != null && !afterPhoto.isEmpty()) {
            FileStorageService.StoredFile stored = fileStorageService.storeComplaintImage(afterPhoto, "after");
            ComplaintImage afterImg = new ComplaintImage();
            afterImg.setComplaint(complaint);
            afterImg.setImageType(ImageType.AFTER);
            afterImg.setFileName(stored.fileName());
            afterImg.setOriginalName(stored.originalName());
            afterImg.setContentType(stored.contentType());
            afterImg.setFileSize(stored.fileSize());
            afterImg.setFilePath(stored.filePath());
            afterImg.setUploadedBy(staffUser);
            complaintImageRepository.save(afterImg);
            complaint.getImages().add(afterImg);
        }

        if (newStatus == ComplaintStatus.IN_PROGRESS) {
            if (assignment.getStartedAt() == null) {
                assignment.setStartedAt(LocalDateTime.now());
            }
            if (!remarks.isBlank()) {
                assignment.setWorkRemarks(remarks);
            }
        } else if (newStatus == ComplaintStatus.RESOLVED) {
            if (assignment.getStartedAt() == null) {
                assignment.setStartedAt(LocalDateTime.now());
            }
            assignment.setCompletedAt(LocalDateTime.now());
            if (!remarks.isBlank()) {
                assignment.setWorkRemarks(remarks);
                complaint.setResolutionSummary(remarks);
            } else if (complaint.getResolutionSummary() == null || complaint.getResolutionSummary().isBlank()) {
                complaint.setResolutionSummary("Work completed and verified by Panchayat field staff.");
            }
            complaint.setResolvedAt(LocalDateTime.now());
        }

        assignmentRepository.save(assignment);
        complaint.setStatus(newStatus);
        complaint = complaintRepository.save(complaint);

        String historyMsg = !remarks.isBlank()
                ? remarks
                : (newStatus == ComplaintStatus.IN_PROGRESS ? "Field work started by " + staffUser.getFullName() : "Work completed by " + staffUser.getFullName());
        appendHistory(complaint, newStatus, historyMsg, staffUser);

        if (newStatus == ComplaintStatus.IN_PROGRESS) {
            notificationService.notifyUser(
                    complaint.getCitizen().getUser(),
                    complaint,
                    "Work Started (" + complaint.getComplaintCode() + ")",
                    staffUser.getFullName() + " has started working on your complaint." + (!remarks.isBlank() ? " Note: " + remarks : ""),
                    "WORK_STARTED"
            );
            notificationService.notifyAllAdmins(
                    complaint,
                    "Work Started (" + complaint.getComplaintCode() + ")",
                    staffUser.getFullName() + " started work on \"" + complaint.getTitle() + "\".",
                    "WORK_STARTED"
            );
        } else {
            notificationService.notifyUser(
                    complaint.getCitizen().getUser(),
                    complaint,
                    "Complaint Resolved (" + complaint.getComplaintCode() + ")",
                    "Your complaint \"" + complaint.getTitle() + "\" has been resolved. View the Before & After photos in your dashboard.",
                    "COMPLAINT_RESOLVED"
            );
            notificationService.notifyAllAdmins(
                    complaint,
                    "Complaint Resolved (" + complaint.getComplaintCode() + ")",
                    staffUser.getFullName() + " marked \"" + complaint.getTitle() + "\" as Resolved.",
                    "COMPLAINT_RESOLVED"
            );
        }

        return mapper.toComplaintResponse(complaintRepository.findById(complaint.getId()).orElse(complaint));
    }

    // =========================================================================
    // HELPERS
    // =========================================================================

    private void appendHistory(Complaint complaint, ComplaintStatus status, String remarks, User actor) {
        ComplaintStatusHistory h = new ComplaintStatusHistory();
        h.setComplaint(complaint);
        h.setStatus(status);
        h.setRemarks(remarks);
        h.setChangedBy(actor);
        historyRepository.save(h);
        complaint.getStatusHistory().add(h);
    }

    private String generateUniqueComplaintCode() {
        int year = LocalDate.now().getYear();
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder suffix = new StringBuilder(5);
            for (int i = 0; i < 5; i++) {
                suffix.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            String code = "GPS-" + year + "-" + suffix;
            if (complaintRepository.findByComplaintCodeIgnoreCase(code).isEmpty()) {
                return code;
            }
        }
        return "GPS-" + year + "-" + System.currentTimeMillis() % 100000;
    }

    private Specification<Complaint> buildSpec(
            Long citizenId,
            String search,
            String categoryStr,
            String village,
            String statusStr,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (citizenId != null) {
                predicates.add(cb.equal(root.get("citizen").get("id"), citizenId));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("complaintCode")), pattern),
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("villageName")), pattern),
                        cb.like(cb.lower(root.get("citizen").get("user").get("fullName")), pattern)
                ));
            }
            if (categoryStr != null && !categoryStr.isBlank() && !"ALL".equalsIgnoreCase(categoryStr)) {
                ComplaintCategory cat = ComplaintCategory.fromValue(categoryStr);
                predicates.add(cb.equal(root.get("category"), cat));
            }
            if (village != null && !village.isBlank() && !"ALL".equalsIgnoreCase(village)) {
                predicates.add(cb.equal(cb.lower(root.get("villageName")), village.trim().toLowerCase()));
            }
            if (statusStr != null && !statusStr.isBlank() && !"ALL".equalsIgnoreCase(statusStr)) {
                ComplaintStatus st = ComplaintStatus.fromValue(statusStr);
                predicates.add(cb.equal(root.get("status"), st));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("reportedAt"), fromDate.atStartOfDay()));
            }
            if (toDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("reportedAt"), toDate.atTime(23, 59, 59)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private PageResponse<ComplaintResponse> toPageResponse(Page<Complaint> page) {
        List<ComplaintResponse> items = page.getContent().stream()
                .map(mapper::toComplaintResponse)
                .toList();
        return new PageResponse<>(
                items,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }
}
