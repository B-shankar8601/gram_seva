package com.grampanchayat.seva.service;

import com.grampanchayat.seva.dto.AuthResponse;
import com.grampanchayat.seva.dto.LoginRequest;
import com.grampanchayat.seva.dto.RegisterCitizenRequest;
import com.grampanchayat.seva.dto.UserProfileDto;
import com.grampanchayat.seva.entity.*;
import com.grampanchayat.seva.repository.*;
import com.grampanchayat.seva.security.CustomUserDetails;
import com.grampanchayat.seva.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CitizenRepository citizenRepository;
    private final AdminRepository adminRepository;
    private final StaffRepository staffRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            CitizenRepository citizenRepository,
            AdminRepository adminRepository,
            StaffRepository staffRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.citizenRepository = citizenRepository;
        this.adminRepository = adminRepository;
        this.staffRepository = staffRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registerCitizen(RegisterCitizenRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Password and Confirm Password do not match.");
        }
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedMobile = request.getMobileNumber().trim();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if (userRepository.existsByMobileNumber(normalizedMobile)) {
            throw new IllegalArgumentException("An account with this mobile number already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setMobileNumber(normalizedMobile);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.CITIZEN);
        user.setActive(true);
        user = userRepository.save(user);

        Citizen citizen = new Citizen();
        citizen.setUser(user);
        citizen.setVillageName(request.getVillageName().trim());
        citizen.setAddress(request.getAddress().trim());
        citizen.setWardNumber(request.getWardNumber() != null ? request.getWardNumber().trim() : null);
        citizenRepository.save(citizen);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), buildUserProfile(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getIdentifier().trim(), request.getPassword())
        );

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        User user = principal.getUser();

        if (request.getExpectedRole() != null && !request.getExpectedRole().isBlank()) {
            Role expected = Role.valueOf(request.getExpectedRole().trim().toUpperCase());
            if (user.getRole() != expected) {
                throw new IllegalArgumentException(
                        "Invalid portal for this account. Please sign in using the " + user.getRole().name() + " login portal."
                );
            }
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), buildUserProfile(user));
    }

    @Transactional(readOnly = true)
    public UserProfileDto buildUserProfile(User user) {
        return switch (user.getRole()) {
            case CITIZEN -> {
                Citizen citizen = citizenRepository.findByUserId(user.getId()).orElse(null);
                yield new UserProfileDto(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getMobileNumber(),
                        user.getRole(),
                        citizen != null ? citizen.getId() : null,
                        citizen != null ? citizen.getVillageName() : null,
                        citizen != null ? citizen.getAddress() : null,
                        citizen != null ? citizen.getWardNumber() : null,
                        null, null, null, null
                );
            }
            case ADMIN -> {
                Admin admin = adminRepository.findByUserId(user.getId()).orElse(null);
                yield new UserProfileDto(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getMobileNumber(),
                        user.getRole(),
                        admin != null ? admin.getId() : null,
                        null, null, null, null, null,
                        admin != null ? admin.getDesignation() : "Panchayat Admin",
                        admin != null ? admin.getPanchayatName() : "Gram Panchayat Seva"
                );
            }
            case STAFF -> {
                Staff staff = staffRepository.findByUserId(user.getId()).orElse(null);
                yield new UserProfileDto(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getMobileNumber(),
                        user.getRole(),
                        staff != null ? staff.getId() : null,
                        staff != null ? staff.getAssignedVillage() : null,
                        null, null,
                        staff != null ? staff.getEmployeeCode() : null,
                        staff != null ? staff.getDepartment() : null,
                        staff != null ? staff.getDesignation() : null,
                        null
                );
            }
        };
    }
}
