package com.civil_registry.app.models.dto.birthcertificate;

import java.time.LocalDateTime;

public record BirthCertificateResponseDto(
        Long id,
        String certificateNumber,
        Long citizenId,
        String citizenFullName,
        Long fatherId,
        String fatherFullName,
        Long motherId,
        String motherFullName,
        String scannedDocumentPath,
        
        LocalDateTime createdAt,
        String createdBy
) {
}