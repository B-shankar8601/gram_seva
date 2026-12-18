package com.grampanchayat.seva.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ComplaintStatusConverter implements AttributeConverter<ComplaintStatus, String> {
    @Override
    public String convertToDatabaseColumn(ComplaintStatus attribute) {
        return attribute == null ? null : attribute.getLabel();
    }

    @Override
    public ComplaintStatus convertToEntityAttribute(String dbData) {
        return dbData == null ? null : ComplaintStatus.fromValue(dbData);
    }
}
