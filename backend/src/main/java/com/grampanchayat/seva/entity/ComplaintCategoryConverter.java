package com.grampanchayat.seva.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ComplaintCategoryConverter implements AttributeConverter<ComplaintCategory, String> {
    @Override
    public String convertToDatabaseColumn(ComplaintCategory attribute) {
        return attribute == null ? null : attribute.getLabel();
    }

    @Override
    public ComplaintCategory convertToEntityAttribute(String dbData) {
        return dbData == null ? null : ComplaintCategory.fromValue(dbData);
    }
}
