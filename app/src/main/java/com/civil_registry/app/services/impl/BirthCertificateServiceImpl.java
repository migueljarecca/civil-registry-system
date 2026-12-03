package com.civil_registry.app.services.impl;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.civil_registry.app.exception.common.ResourceAlreadyExistsException;
import com.civil_registry.app.exception.common.ResourceNotFoundException;
import com.civil_registry.app.exception.storage.StorageException;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;
import com.civil_registry.app.models.entities.BirthCertificate;
import com.civil_registry.app.models.entities.Citizen;
import com.civil_registry.app.models.mapper.BirthCertificateMapper;
import com.civil_registry.app.repositories.BirthCertificateRepository;
import com.civil_registry.app.repositories.CitizenRepository;
import com.civil_registry.app.services.BirthCertificateService;
import com.civil_registry.app.services.StorageService;
import com.civil_registry.app.validators.PdfValidator;

@Service
public class BirthCertificateServiceImpl implements BirthCertificateService {

    private static final Logger logger = 
            LoggerFactory.getLogger(BirthCertificateServiceImpl.class);

    private final BirthCertificateRepository certificateRepository;
    private final CitizenRepository citizenRepository;
    private final StorageService storageService; 
    private final PdfValidator pdfValidator;

    public BirthCertificateServiceImpl(BirthCertificateRepository certificateRepository,
                                    CitizenRepository citizenRepository,
                                    StorageService storageService,
                                    PdfValidator pdfValidator) {
        this.certificateRepository = certificateRepository;
        this.citizenRepository = citizenRepository;
        this.storageService = storageService;
        this.pdfValidator = pdfValidator;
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

        // Validar que el ciudadano no tenga ya un acta
        certificateRepository.findByCitizenId(createDto.getCitizenId()).ifPresent(existing -> {
            throw new ResourceAlreadyExistsException("El ciudadano ya tiene un acta de nacimiento registrada.");
        });        
        
        // 1. Validar que el número de acta no exista
        certificateRepository.findByCertificateNumber(createDto.getCertificateNumber()).ifPresent(existing -> {
            throw new ResourceAlreadyExistsException(
                "Certificate with number " 
                + createDto.getCertificateNumber() + 
                " already exists.");
        });

        // 2. Buscar al ciudadano (hijo) - Este es OBLIGATORIO
        Citizen citizen = citizenRepository.findById(createDto.getCitizenId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Citizen (child)", 
                    "id", 
                    String.valueOf(createDto.getCitizenId())));

        // 3. Buscar al padre (Si el ID viene en el DTO)
        Citizen father = null;
        if (createDto.getFatherId() != null) {
            father = citizenRepository.findById(createDto.getFatherId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "Citizen (father)",
                         "id",
                        String.valueOf(createDto.getFatherId())));
        }

        // 4. Buscar a la madre (Si el ID viene en el DTO)
        Citizen mother = null;
        if (createDto.getMotherId() != null) {
            mother = citizenRepository.findById(createDto.getMotherId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "Citizen (mother)", 
                        "id", 
                        String.valueOf(createDto.getMotherId())));
        }

        // 5. Mapear y guardar
        BirthCertificate certificate = BirthCertificateMapper.toEntity(createDto, citizen, father, mother);
        BirthCertificate savedCertificate = certificateRepository.save(certificate);

        return BirthCertificateMapper.toResponseDto(savedCertificate);
  
    }

    @Override
    public void deleteCertificate(Long id) {
        BirthCertificate certificate = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "BirthCertificate", "id", String.valueOf(id)));

        // 1. Save the PDF path before deleting the entity
        String filePath = certificate.getScannedDocumentPath();

        // 2. Delete the record from the database
        certificateRepository.delete(certificate);

        // 3. If a PDF existed, delete it from Supabase
        if (filePath != null && !filePath.isBlank()) {
            try {
                storageService.deleteFile(filePath);
            } catch (Exception e) {
                // If the deletion in Supabase fails, we simply log it.
                // The record in the database has already been deleted; 
                // we don’t want the transaction to fail because of this.
                logger.error(
                    "Could not delete the PDF from Supabase when removing the record: {}", 
                    filePath, 
                    e
                );
            }
        }
    }

    
    // ==========================================
    // Document management methods
    // ==========================================

    @Override
    public void updateCertificateDocument(Long id, MultipartFile file) {

        // 1. Find the birth certificate
        BirthCertificate certificate = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "BirthCertificate", "id", String.valueOf(id)));

        // 2. Validate the uploaded PDF
        pdfValidator.validate(file);

        // 3. Keep the current document path
        String oldFilePath = certificate.getScannedDocumentPath();

        // 4. Upload the new PDF to Supabase
        String newFilePath;

        try {
            newFilePath = storageService.uploadFile(file);
        } catch (IOException e) {
            throw new StorageException("Error processing the PDF file", e);
        }

        try {
            // 5. Update the document path in the database
            certificate.setScannedDocumentPath(newFilePath);
            certificateRepository.save(certificate);

        } catch (Exception e) {

            try {
                // 6. Delete the new PDF if the database update fails
                storageService.deleteFile(newFilePath);
            } catch (Exception deleteException) {
                e.addSuppressed(deleteException);
            }

            throw new StorageException(
                    "Error updating the document in the database", e);
        }

        // 7. Delete the previous PDF after a successful update
        if (oldFilePath != null && !oldFilePath.isBlank()) {
            storageService.deleteFile(oldFilePath);
        }
    }

    @Override
    public String generateDocumentUrl(Long id) {

        // 1. Find the birth certificate
        BirthCertificate certificate = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "BirthCertificate", "id", String.valueOf(id)));

        // 2. Get the stored document path
        String filePath = certificate.getScannedDocumentPath();

        // 3. Check if a document is associated with the certificate
        if (filePath == null || filePath.isBlank()) {
            throw new ResourceNotFoundException(
                    "BirthCertificate document", "id", String.valueOf(id));
        }

        // 4. Generate a temporary signed URL
        return storageService.generateSignedUrl(filePath);
    }    
    
}