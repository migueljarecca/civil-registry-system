package com.civil_registry.app.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.civil_registry.app.constants.UserConstants;
import com.civil_registry.app.models.dto.ResponseDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;
import com.civil_registry.app.models.dto.birthcertificate.DocumentUrlResponseDto;
import com.civil_registry.app.services.BirthCertificateService;

import jakarta.validation.Valid;

@RestController
@RequestMapping(path = "/birth-certificates", produces = { MediaType.APPLICATION_JSON_VALUE })
public class BirthCertificateController {

    private final BirthCertificateService certificateService;

    public BirthCertificateController(BirthCertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @GetMapping
    public ResponseEntity<List<BirthCertificateResponseDto>> fetchAll() {
        return ResponseEntity
                .ok(certificateService.fetchAllCertificates());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BirthCertificateResponseDto> fetchById(@PathVariable Long id) {
        return ResponseEntity
                .ok(certificateService.fetchCertificate(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BirthCertificateResponseDto> create(@Valid @RequestBody BirthCertificateCreateDto dto) {

        BirthCertificateResponseDto created = certificateService.createCertificate(dto);

        URI location = URI.create("/birth-certificates/" + created.id());

        return ResponseEntity
                .created(location)
                .body(created);

    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResponseDto> delete(@PathVariable Long id) {
        certificateService.deleteCertificate(id);
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ResponseDto(UserConstants.STATUS_200, "Birth Certificate deleted successfully"));
    }

    
    // ==========================================
    // Document management endpoints
    // ==========================================

    @PostMapping("/{id}/upload")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResponseDto> uploadDocument(@PathVariable Long id, 
                                                      @RequestParam("file") MultipartFile file) {
        // The service handles everything: uploading, updating the database, and deleting the old one.
        certificateService.updateCertificateDocument(id, file);
        
        return ResponseEntity.ok(new ResponseDto("200", "File uploaded and updated successfully"));
    } 


    @GetMapping("/{id}/document-url")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DocumentUrlResponseDto> getDocumentUrl(@PathVariable Long id) {

        String signedUrl = certificateService.generateDocumentUrl(id);

        return ResponseEntity.ok(new DocumentUrlResponseDto(signedUrl));
    }    
}