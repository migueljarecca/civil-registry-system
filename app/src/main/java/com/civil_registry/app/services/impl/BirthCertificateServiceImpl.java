package com.civil_registry.app.services.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.civil_registry.app.exception.common.ResourceAlreadyExistsException;
import com.civil_registry.app.exception.common.ResourceNotFoundException;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;
import com.civil_registry.app.models.entities.BirthCertificate;
import com.civil_registry.app.models.entities.Citizen;
import com.civil_registry.app.models.mapper.BirthCertificateMapper;
import com.civil_registry.app.repositories.BirthCertificateRepository;
import com.civil_registry.app.repositories.CitizenRepository;
import com.civil_registry.app.services.BirthCertificateService;

@Service
public class BirthCertificateServiceImpl implements BirthCertificateService {

    private final BirthCertificateRepository certificateRepository;
    private final CitizenRepository citizenRepository;

    public BirthCertificateServiceImpl(BirthCertificateRepository certificateRepository,
                                       CitizenRepository citizenRepository) {
        this.certificateRepository = certificateRepository;
        this.citizenRepository = citizenRepository;
    }

    @Override
    public List<BirthCertificateResponseDto> fetchAllCertificates() {
        List<BirthCertificate> certificates = certificateRepository.findAll();
        List<BirthCertificateResponseDto> response = new ArrayList<>();

        for (BirthCertificate cert : certificates) {
            response.add(BirthCertificateMapper.toResponseDto(cert));
        }
        return response;
    }

    @Override
    public BirthCertificateResponseDto fetchCertificate(Long id) {
        BirthCertificate certificate = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BirthCertificate", "id", String.valueOf(id)));
        
        return BirthCertificateMapper.toResponseDto(certificate);
    }

    @Override
    public BirthCertificateResponseDto createCertificate(BirthCertificateCreateDto createDto) {
        
        certificateRepository.findByCertificateNumber(createDto.getCertificateNumber()).ifPresent(existing -> {
            throw new ResourceAlreadyExistsException(
                "Certificate with number " 
                + createDto.getCertificateNumber() 
                + " already exists.");
        });

        Citizen citizen = citizenRepository.findById(createDto.getCitizenId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Citizen (child)", "id", String.valueOf(createDto.getCitizenId())));

        Citizen father = citizenRepository.findById(createDto.getFatherId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Citizen (father)", "id", String.valueOf(createDto.getFatherId())));

        Citizen mother = citizenRepository.findById(createDto.getMotherId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Citizen (mother)", "id", String.valueOf(createDto.getMotherId())));

        BirthCertificate certificate = BirthCertificateMapper.toEntity(createDto, citizen, father, mother);
        BirthCertificate savedCertificate = certificateRepository.save(certificate);

        return BirthCertificateMapper.toResponseDto(savedCertificate);
    }

    @Override
    public void deleteCertificate(Long id) {
        BirthCertificate certificate = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "BirthCertificate", "id", String.valueOf(id)));
        
        certificateRepository.delete(certificate);
    }


    @Override
    public void updateDocumentPath(Long id, String fileUrl) {
        BirthCertificate cert = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "BirthCertificate", "id", String.valueOf(id)));
        cert.setScannedDocumentPath(fileUrl);
        certificateRepository.save(cert);
    }    
}