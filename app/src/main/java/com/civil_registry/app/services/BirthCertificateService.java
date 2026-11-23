package com.civil_registry.app.services;

import java.util.List;

import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;

public interface BirthCertificateService {

    List<BirthCertificateResponseDto> fetchAllCertificates();

    BirthCertificateResponseDto fetchCertificate(Long id);

    BirthCertificateResponseDto createCertificate(BirthCertificateCreateDto createDto);

    void deleteCertificate(Long id);

    void updateDocumentPath(Long id, String fileUrl);
}