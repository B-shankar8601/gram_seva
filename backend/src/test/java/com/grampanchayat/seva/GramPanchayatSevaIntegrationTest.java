package com.grampanchayat.seva;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GramPanchayatSevaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullEndToEndWorkflowWorksWithRbacAndBeforeAfterPreservation() throws Exception {
        // 1. Public tracking of seeded complaint
        mockMvc.perform(get("/api/public/track/GPS-2026-1001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.complaintCode").value("GPS-2026-1001"))
                .andExpect(jsonPath("$.status").value("Resolved"))
                .andExpect(jsonPath("$.beforeImages.length()").value(1))
                .andExpect(jsonPath("$.afterImages.length()").value(1));

        // 2. Register a new citizen
        String registerPayload = """
                {
                  "fullName": "Vikram Joshi",
                  "mobileNumber": "9811122233",
                  "email": "vikram.test@gramseva.gov.in",
                  "villageName": "Sundarpur",
                  "address": "Ward 2, Near Panchayat Tank",
                  "wardNumber": "Ward 2",
                  "password": "Password123",
                  "confirmPassword": "Password123"
                }
                """;

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("CITIZEN"))
                .andReturn();

        String citizenToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // 3. Citizen RBAC check: cannot access admin or staff endpoints
        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/staff/complaints")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isForbidden());

        // 4. Citizen submits a complaint with a BEFORE photo
        MockMultipartFile beforePhoto = new MockMultipartFile(
                "photo", "pothole.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5, 6}
        );

        MvcResult submitRes = mockMvc.perform(multipart("/api/citizen/complaints")
                        .file(beforePhoto)
                        .param("title", "Broken Culvert Near School")
                        .param("category", "Damaged Roads")
                        .param("description", "Culvert slab cracked due to heavy rain.")
                        .param("villageName", "Sundarpur")
                        .param("locationAddress", "Primary School Road")
                        .param("latitude", "15.8501")
                        .param("longitude", "74.4992")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Submitted"))
                .andExpect(jsonPath("$.beforeImages.length()").value(1))
                .andExpect(jsonPath("$.afterImages.length()").value(0))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(submitRes.getResponse().getContentAsString());
        long complaintId = createdNode.get("id").asLong();
        String complaintCode = createdNode.get("complaintCode").asText();
        String originalFileName = createdNode.get("beforeImages").get(0).get("fileName").asText();

        // 5. Admin logs in, fetches analytics, and assigns complaint to Staff 1
        String adminLogin = """
                {"identifier":"admin@gramseva.gov.in","password":"Admin@123","expectedRole":"ADMIN"}
                """;
        MvcResult adminLoginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLoginRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalComplaints").isNumber());

        MvcResult staffListRes = mockMvc.perform(get("/api/admin/staff")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        long staffId = objectMapper.readTree(staffListRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        mockMvc.perform(post("/api/admin/complaints/" + complaintId + "/assign")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"staffId\":" + staffId + ",\"remarks\":\"Urgent repair required\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Assigned"));

        // 6. Staff logs in, updates work with AFTER photo & marks Resolved
        String staffLogin = """
                {"identifier":"ramesh.staff@gramseva.gov.in","password":"Staff@123","expectedRole":"STAFF"}
                """;
        MvcResult staffLoginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(staffLogin))
                .andExpect(status().isOk())
                .andReturn();
        String staffToken = objectMapper.readTree(staffLoginRes.getResponse().getContentAsString()).get("token").asText();

        MockMultipartFile afterPhoto = new MockMultipartFile(
                "afterPhoto", "repaired.png", "image/png", new byte[]{9, 8, 7, 6, 5}
        );

        MvcResult resolveRes = mockMvc.perform(multipart("/api/staff/complaints/" + complaintId + "/work")
                        .file(afterPhoto)
                        .param("status", "Resolved")
                        .param("workRemarks", "Replaced concrete slab and cleared road.")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Resolved"))
                .andExpect(jsonPath("$.beforeImages.length()").value(1))
                .andExpect(jsonPath("$.afterImages.length()").value(1))
                .andReturn();

        JsonNode resolvedNode = objectMapper.readTree(resolveRes.getResponse().getContentAsString());
        // Verify original BEFORE photo was preserved intact
        assertThat(resolvedNode.get("beforeImages").get(0).get("fileName").asText()).isEqualTo(originalFileName);
        assertThat(resolvedNode.get("afterImages").get(0).get("imageType").asText()).isEqualTo("AFTER");
        assertThat(resolvedNode.get("history").size()).isGreaterThanOrEqualTo(3);

        // 7. Citizen checks notifications and sees submission, assignment, and resolution alerts
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));

        // 8. Admin creates and deletes a staff account cleanly
        String createStaffJson = """
                {
                  "fullName": "Kiran Rao",
                  "email": "kiran.staff@gramseva.gov.in",
                  "mobileNumber": "9822233344",
                  "employeeCode": "EMP-EL-999",
                  "department": "Streetlights",
                  "designation": "Electrician",
                  "assignedVillage": "Sundarpur",
                  "password": "Password123"
                }
                """;
        MvcResult staffCreated = mockMvc.perform(post("/api/admin/staff")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createStaffJson))
                .andExpect(status().isCreated())
                .andReturn();
        long newStaffId = objectMapper.readTree(staffCreated.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/admin/staff/" + newStaffId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // 9. Public track verifies Before & After for the newly resolved complaint
        mockMvc.perform(get("/api/public/track/" + complaintCode))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Resolved"))
                .andExpect(jsonPath("$.beforeImages.length()").value(1))
                .andExpect(jsonPath("$.afterImages.length()").value(1));
    }
}
