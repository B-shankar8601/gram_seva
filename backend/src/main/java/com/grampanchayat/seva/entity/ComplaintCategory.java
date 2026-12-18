package com.grampanchayat.seva.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.util.Arrays;

public enum ComplaintCategory {
    DAMAGED_ROADS("Damaged Roads"),
    WATER_LEAKAGE("Water Leakage"),
    BLOCKED_DRAINAGE("Blocked Drainage"),
    GARBAGE_DUMPING("Garbage Dumping"),
    STREETLIGHT_PROBLEMS("Streetlight Problems"),
    DRINKING_WATER_PROBLEMS("Drinking Water Problems"),
    PUBLIC_SANITATION("Public Sanitation"),
    OTHER_ISSUES("Other Issues");

    private final String label;

    ComplaintCategory(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    @JsonCreator
    public static ComplaintCategory fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.trim();
        return Arrays.stream(values())
                .filter(c -> c.label.equalsIgnoreCase(normalized) || c.name().equalsIgnoreCase(normalized))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Invalid complaint category: " + value));
    }
}
