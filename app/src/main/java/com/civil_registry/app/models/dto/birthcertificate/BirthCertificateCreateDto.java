package com.civil_registry.app.models.dto.birthcertificate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class BirthCertificateCreateDto {
   
    @NotBlank(message = "Certificate number is required")
    @Pattern (regexp = "^ACTA-\\d{4}-\\d{4}$", message = "The format must be ACTA-YYYY-NNNN (example: ACTA-2026-0005)")
    private String certificateNumber;

    @NotNull (message = "Citizen ID (child) is required")
    private Long citizenId;

    private Long fatherId;

    private Long motherId;

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public BirthCertificateCreateDto(
            String certificateNumber,
            Long citizenId,
            Long fatherId,
            Long motherId) {
        this.certificateNumber = certificateNumber;
        this.citizenId = citizenId;
        this.fatherId = fatherId;
        this.motherId = motherId;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public Long getCitizenId() {
        return citizenId;
    }

    public void setCitizenId(Long citizenId) {
        this.citizenId = citizenId;
    }

    public Long getFatherId() {
        return fatherId;
    }

    public void setFatherId(Long fatherId) {
        this.fatherId = fatherId;
    }

    public Long getMotherId() {
        return motherId;
    }

    public void setMotherId(Long motherId) {
        this.motherId = motherId;
    }    

}
