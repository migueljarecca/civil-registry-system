package com.civil_registry.app.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.civil_registry.app.models.entities.BirthCertificate;

@Repository
public interface BirthCertificateRepository extends JpaRepository<BirthCertificate, Long> {
    
    // To validate that the record number is not repeated
    Optional<BirthCertificate> findByCertificateNumber(String certificateNumber);
    
    // To find the birth certificate for a specific citizen
    Optional<BirthCertificate> findByCitizenId(Long citizenId);
}