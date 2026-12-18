package com.grampanchayat.seva.service;

import com.grampanchayat.seva.dto.NotificationDto;
import com.grampanchayat.seva.entity.Complaint;
import com.grampanchayat.seva.entity.Notification;
import com.grampanchayat.seva.entity.Role;
import com.grampanchayat.seva.entity.User;
import com.grampanchayat.seva.repository.NotificationRepository;
import com.grampanchayat.seva.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notifyUser(User user, Complaint complaint, String title, String message, String type) {
        if (user == null) return;
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setComplaint(complaint);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifyAllAdmins(Complaint complaint, String title, String message, String type) {
        List<User> admins = userRepository.findByRole(Role.ADMIN);
        for (User admin : admins) {
            if (Boolean.TRUE.equals(admin.getActive())) {
                notifyUser(admin, complaint, title, message, type);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getUserNotifications(Long userId) {
        return notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationDto markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found."));
        if (!notification.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Cannot access another user's notification.");
        }
        notification.setIsRead(true);
        return toDto(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> list = notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(userId);
        list.stream()
                .filter(n -> !Boolean.TRUE.equals(n.getIsRead()))
                .forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(list);
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(
                n.getId(),
                n.getComplaint() != null ? n.getComplaint().getId() : null,
                n.getComplaint() != null ? n.getComplaint().getComplaintCode() : null,
                n.getTitle(),
                n.getMessage(),
                n.getType(),
                n.getIsRead(),
                n.getCreatedAt()
        );
    }
}
