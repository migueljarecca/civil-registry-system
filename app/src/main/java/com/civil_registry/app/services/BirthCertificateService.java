package com.civil_registry.app.services;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;

public interface BirthCertificateService {

    List<BirthCertificateResponseDto> fetchAllCertificates();

    BirthCertificateResponseDto fetchCertificate(Long id);

    BirthCertificateResponseDto createCertificate(BirthCertificateCreateDto createDto);

    void deleteCertificate(Long id);
    

    void updateCertificateDocument(Long id, MultipartFile file);

    String generateDocumentUrl(Long id);
}