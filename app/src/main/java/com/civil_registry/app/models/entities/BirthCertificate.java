package com.civil_registry.app.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "birth_certificates", uniqueConstraints = {
        @UniqueConstraint(columnNames = "certificate_number")
})
public class BirthCertificate extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---REGISTRATION DETAILS---
    @Column(nullable = false, unique = true, length = 20)
    private String certificateNumber;

    // --- REGISTRANT DETAILS ---
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "citizen_id", nullable = false)
    private Citizen citizen;

    // --- PARENT DETAILS ---
    // Relationship with the citizen who is the father
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "father_id", nullable = true)
    private Citizen father;

    // Relationship with the citizen who is the mother
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mother_id", nullable = true)
    private Citizen mother;

    // --- SCANNED DOCUMENT ---
    @Column(length = 500)
    private String scannedDocumentPath;


    public BirthCertificate() {
    }

    public BirthCertificate(Long id, String certificateNumber, Citizen citizen, Citizen father, Citizen mother,
            String scannedDocumentPath) {
        this.id = id;
        this.certificateNumber = certificateNumber;
        this.citizen = citizen;
        this.father = father;
        this.mother = mother;
        this.scannedDocumentPath = scannedDocumentPath;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public Citizen getCitizen() {
        return citizen;
    }

    public void setCitizen(Citizen citizen) {
        this.citizen = citizen;
    }

    public Citizen getFather() {
        return father;
    }

    public void setFather(Citizen father) {
        this.father = father;
    }

    public Citizen getMother() {
        return mother;
    }

    public void setMother(Citizen mother) {
        this.mother = mother;
    }

    public String getScannedDocumentPath() {
        return scannedDocumentPath;
    }

    public void setScannedDocumentPath(String scannedDocumentPath) {
        this.scannedDocumentPath = scannedDocumentPath;
    }

    
}    