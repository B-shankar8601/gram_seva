package com.grampanchayat.seva.config;

import com.grampanchayat.seva.entity.*;
import com.grampanchayat.seva.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CitizenRepository citizenRepository;
    private final AdminRepository adminRepository;
    private final StaffRepository staffRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintImageRepository complaintImageRepository;
    private final AssignmentRepository assignmentRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public DataInitializer(
            UserRepository userRepository,
            CitizenRepository citizenRepository,
            AdminRepository adminRepository,
            StaffRepository staffRepository,
            ComplaintRepository complaintRepository,
            ComplaintImageRepository complaintImageRepository,
            AssignmentRepository assignmentRepository,
            ComplaintStatusHistoryRepository historyRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.citizenRepository = citizenRepository;
        this.adminRepository = adminRepository;
        this.staffRepository = staffRepository;
        this.complaintRepository = complaintRepository;
        this.complaintImageRepository = complaintImageRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return;
        }

        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(uploadPath);

        // 1. Seed Admin
        User adminUser = createUser("Sarpanch / PDO Rajeshwari Devi", "admin@gramseva.gov.in", "9800000001", "Admin@123", Role.ADMIN);
        Admin admin = new Admin();
        admin.setUser(adminUser);
        admin.setDesignation("Panchayat Development Officer");
        admin.setPanchayatName("Sundarpur Gram Panchayat");
        admin.setOfficeCode("GP-KA-104");
        admin = adminRepository.save(admin);

        // 2. Seed Staff
        User staffUser1 = createUser("Ramesh Kulkarni", "ramesh.staff@gramseva.gov.in", "9800000002", "Staff@123", Role.STAFF);
        Staff staff1 = new Staff();
        staff1.setUser(staffUser1);
        staff1.setEmployeeCode("EMP-PW-101");
        staff1.setDepartment("Public Works & Roads");
        staff1.setDesignation("Junior Civil Engineer");
        staff1.setAssignedVillage("Sundarpur");
        staff1.setAvailable(true);
        staff1 = staffRepository.save(staff1);

        User staffUser2 = createUser("Sita Verma", "sita.staff@gramseva.gov.in", "9800000003", "Staff@123", Role.STAFF);
        Staff staff2 = new Staff();
        staff2.setUser(staffUser2);
        staff2.setEmployeeCode("EMP-WS-102");
        staff2.setDepartment("Water Supply & Sanitation");
        staff2.setDesignation("Field Sanitation Supervisor");
        staff2.setAssignedVillage("Rampur");
        staff2.setAvailable(true);
        staff2 = staffRepository.save(staff2);

        // 3. Seed Citizens
        User citizenUser1 = createUser("Mahesh Patil", "citizen@gramseva.gov.in", "9800000010", "Citizen@123", Role.CITIZEN);
        Citizen citizen1 = new Citizen();
        citizen1.setUser(citizenUser1);
        citizen1.setVillageName("Sundarpur");
        citizen1.setAddress("House No. 42, Near Primary School, Ward 3, Sundarpur");
        citizen1.setWardNumber("Ward 3");
        citizen1 = citizenRepository.save(citizen1);

        User citizenUser2 = createUser("Anita Deshmukh", "anita.citizen@gramseva.gov.in", "9800000011", "Citizen@123", Role.CITIZEN);
        Citizen citizen2 = new Citizen();
        citizen2.setUser(citizenUser2);
        citizen2.setVillageName("Rampur");
        citizen2.setAddress("Plot 18, Main Market Road, Ward 1, Rampur");
        citizen2.setWardNumber("Ward 1");
        citizen2 = citizenRepository.save(citizen2);

        // 4. Seed Sample Complaints (diverse statuses & categories)
        LocalDateTime now = LocalDateTime.now();

        // Resolved complaint with Before & After sample images
        Complaint c1 = createComplaint(
                "GPS-2026-1001", citizen1,
                "Deep Potholes on Sundarpur Main Approach Road",
                ComplaintCategory.DAMAGED_ROADS,
                "Multiple deep potholes near the Panchayat dairy junction are causing waterlogging and accidents for school buses and two-wheelers.",
                "Sundarpur", "Near Milk Cooperative Dairy, Main Road", 15.8497, 74.4977,
                ComplaintStatus.RESOLVED,
                "Priority road repair sanctioned under Panchayat Maintenance Fund.",
                "Potholes filled with bitumen macadam and compacted with road roller. Drainage shoulder cleared.",
                now.minusDays(12), now.minusDays(4)
        );
        saveSampleImage(uploadPath, c1, ImageType.BEFORE, "sample_road_before.png", "BEFORE - Damaged Road", new Color(120, 53, 15), citizenUser1);
        saveSampleImage(uploadPath, c1, ImageType.AFTER, "sample_road_after.png", "AFTER - Repaired Road", new Color(21, 128, 61), staffUser1);
        createAssignment(c1, staff1, admin, now.minusDays(10), now.minusDays(8), now.minusDays(4), "Resurfaced 40m road patch with asphalt mix.");
        addHistory(c1, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizenUser1, now.minusDays(12));
        addHistory(c1, ComplaintStatus.UNDER_REVIEW, "Site verified by Panchayat office.", adminUser, now.minusDays(11));
        addHistory(c1, ComplaintStatus.ASSIGNED, "Assigned to Ramesh Kulkarni (Public Works & Roads).", adminUser, now.minusDays(10));
        addHistory(c1, ComplaintStatus.IN_PROGRESS, "Repair crew and roller mobilized at site.", staffUser1, now.minusDays(8));
        addHistory(c1, ComplaintStatus.RESOLVED, "Road patch repaired and inspected.", staffUser1, now.minusDays(4));

        // In Progress complaint
        Complaint c2 = createComplaint(
                "GPS-2026-1002", citizen1,
                "Main Drinking Water Pipeline Leakage Near Ward 3",
                ComplaintCategory.WATER_LEAKAGE,
                "Continuous clean water leakage from underground PVC joint near the Anganwadi gate for the past two days.",
                "Sundarpur", "Anganwadi Kendra Gate, Ward 3", 15.8522, 74.5015,
                ComplaintStatus.IN_PROGRESS,
                "Shutoff valve inspection scheduled immediately.",
                null,
                now.minusDays(5), null
        );
        saveSampleImage(uploadPath, c2, ImageType.BEFORE, "sample_water_before.png", "BEFORE - Pipeline Leakage", new Color(30, 64, 175), citizenUser1);
        createAssignment(c2, staff2, admin, now.minusDays(4), now.minusDays(2), null, "Excavated joint; replacement HDPE collar being fitted.");
        addHistory(c2, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizenUser1, now.minusDays(5));
        addHistory(c2, ComplaintStatus.ASSIGNED, "Assigned to Sita Verma (Water Supply & Sanitation).", adminUser, now.minusDays(4));
        addHistory(c2, ComplaintStatus.IN_PROGRESS, "Pipeline excavation and valve isolation in progress.", staffUser2, now.minusDays(2));

        // Assigned complaint
        Complaint c3 = createComplaint(
                "GPS-2026-1003", citizen2,
                "Blocked Storm Drain Overflowing Near Market",
                ComplaintCategory.BLOCKED_DRAINAGE,
                "Silt and plastic waste have choked the roadside storm drain, causing foul water to stagnate near vegetable stalls.",
                "Rampur", "Weekly Haat Bazaar Entrance, Ward 1", 15.8610, 74.5120,
                ComplaintStatus.ASSIGNED,
                "Deploy desilting team with tractor trolley.",
                null,
                now.minusDays(3), null
        );
        saveSampleImage(uploadPath, c3, ImageType.BEFORE, "sample_drain_before.png", "BEFORE - Blocked Drainage", new Color(87, 83, 78), citizenUser2);
        createAssignment(c3, staff2, admin, now.minusDays(2), null, null, "Scheduled for morning desilting shift.");
        addHistory(c3, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizenUser2, now.minusDays(3));
        addHistory(c3, ComplaintStatus.ASSIGNED, "Assigned to Sita Verma.", adminUser, now.minusDays(2));

        // Under Review complaint
        Complaint c4 = createComplaint(
                "GPS-2026-1004", citizen1,
                "Non-Functional LED Streetlights on Temple Lane",
                ComplaintCategory.STREETLIGHT_PROBLEMS,
                "Four consecutive LED streetlight poles on Temple Lane have been dark for 5 nights, creating safety concerns.",
                "Sundarpur", "Hanuman Temple Lane, Ward 4", 15.8475, 74.4951,
                ComplaintStatus.UNDER_REVIEW,
                "Checking electrical feeder timer and spare LED fixtures.",
                null,
                now.minusDays(2), null
        );
        addHistory(c4, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizenUser1, now.minusDays(2));
        addHistory(c4, ComplaintStatus.UNDER_REVIEW, "Feeder line verification underway.", adminUser, now.minusDays(1));

        // Submitted complaint
        Complaint c5 = createComplaint(
                "GPS-2026-1005", citizen2,
                "Open Garbage Dumping Behind Bus Stand",
                ComplaintCategory.GARBAGE_DUMPING,
                "Uncollected household and market waste is piling up behind the Rampur bus shelter.",
                "Rampur", "Rampur Bus Stand Back Lane", 15.8632, 74.5144,
                ComplaintStatus.SUBMITTED,
                null,
                null,
                now.minusHours(12), null
        );
        addHistory(c5, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizenUser2, now.minusHours(12));

        // Seed initial notifications
        createNotification(citizenUser1, c1, "Complaint Resolved (GPS-2026-1001)", "Your road repair complaint has been resolved. View Before & After photos.", "COMPLAINT_RESOLVED", false);
        createNotification(citizenUser1, c2, "Work Started (GPS-2026-1002)", "Sita Verma has started repairing the water pipeline leakage.", "WORK_STARTED", false);
        createNotification(staffUser2, c3, "New Task Assigned (GPS-2026-1003)", "Assigned storm drain clearing near Weekly Haat Bazaar, Rampur.", "TASK_ASSIGNED", false);
        createNotification(adminUser, c5, "New Complaint Reported (GPS-2026-1005)", "Anita Deshmukh reported garbage dumping in Rampur.", "NEW_COMPLAINT", false);
    }

    private User createUser(String name, String email, String mobile, String rawPassword, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setMobileNumber(mobile);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setActive(true);
        return userRepository.save(u);
    }

    private Complaint createComplaint(
            String code, Citizen citizen, String title, ComplaintCategory category, String desc,
            String village, String locationAddr, Double lat, Double lng,
            ComplaintStatus status, String adminRemarks, String resolutionSummary,
            LocalDateTime reportedAt, LocalDateTime resolvedAt
    ) {
        Complaint c = new Complaint();
        c.setComplaintCode(code);
        c.setCitizen(citizen);
        c.setTitle(title);
        c.setCategory(category);
        c.setDescription(desc);
        c.setVillageName(village);
        c.setLocationAddress(locationAddr);
        c.setLatitude(lat);
        c.setLongitude(lng);
        c.setStatus(status);
        c.setAdminRemarks(adminRemarks);
        c.setResolutionSummary(resolutionSummary);
        c.setReportedAt(reportedAt);
        c.setResolvedAt(resolvedAt);
        return complaintRepository.save(c);
    }

    private void createAssignment(
            Complaint c, Staff staff, Admin admin,
            LocalDateTime assignedAt, LocalDateTime startedAt, LocalDateTime completedAt, String remarks
    ) {
        Assignment a = new Assignment();
        a.setComplaint(c);
        a.setStaff(staff);
        a.setAssignedBy(admin);
        a.setAssignedAt(assignedAt);
        a.setStartedAt(startedAt);
        a.setCompletedAt(completedAt);
        a.setWorkRemarks(remarks);
        a.setActive(true);
        assignmentRepository.save(a);
    }

    private void addHistory(Complaint c, ComplaintStatus status, String remarks, User actor, LocalDateTime changedAt) {
        ComplaintStatusHistory h = new ComplaintStatusHistory();
        h.setComplaint(c);
        h.setStatus(status);
        h.setRemarks(remarks);
        h.setChangedBy(actor);
        h.setChangedAt(changedAt);
        historyRepository.save(h);
    }

    private void createNotification(User user, Complaint c, String title, String msg, String type, boolean read) {
        Notification n = new Notification();
        n.setUser(user);
        n.setComplaint(c);
        n.setTitle(title);
        n.setMessage(msg);
        n.setType(type);
        n.setIsRead(read);
        notificationRepository.save(n);
    }

    private void saveSampleImage(Path uploadPath, Complaint c, ImageType type, String fileName, String label, Color bg, User uploader) {
        try {
            File outFile = uploadPath.resolve(fileName).toFile();
            if (!outFile.exists()) {
                BufferedImage img = new BufferedImage(640, 400, BufferedImage.TYPE_INT_RGB);
                Graphics2D g = img.createGraphics();
                g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                GradientPaint gp = new GradientPaint(0, 0, bg, 640, 400, bg.darker());
                g.setPaint(gp);
                g.fillRect(0, 0, 640, 400);
                g.setColor(new Color(255, 255, 255, 45));
                g.drawRect(20, 20, 600, 360);
                g.setColor(Color.WHITE);
                g.setFont(new Font("SansSerif", Font.BOLD, 28));
                g.drawString(label, 48, 180);
                g.setFont(new Font("SansSerif", Font.PLAIN, 18));
                g.drawString("Complaint ID: " + c.getComplaintCode() + " | " + c.getVillageName(), 48, 225);
                g.dispose();
                ImageIO.write(img, "png", outFile);
            }
            ComplaintImage ci = new ComplaintImage();
            ci.setComplaint(c);
            ci.setImageType(type);
            ci.setFileName(fileName);
            ci.setOriginalName(fileName);
            ci.setContentType("image/png");
            ci.setFileSize(outFile.length());
            ci.setFilePath(outFile.getAbsolutePath());
            ci.setUploadedBy(uploader);
            complaintImageRepository.save(ci);
        } catch (Exception ignored) {
        }
    }
}
