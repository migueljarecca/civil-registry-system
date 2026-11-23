package com.civil_registry.app.models.mapper;

import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateCreateDto;
import com.civil_registry.app.models.dto.birthcertificate.BirthCertificateResponseDto;
import com.civil_registry.app.models.entities.BirthCertificate;
import com.civil_registry.app.models.entities.Citizen;

public class BirthCertificateMapper {

    public static BirthCertificate toEntity(BirthCertificateCreateDto dto, Citizen citizen, Citizen father, Citizen mother) {
        BirthCertificate certificate = new BirthCertificate();
        certificate.setCertificateNumber(dto.getCertificateNumber());
        certificate.setCitizen(citizen);
        certificate.setFather(father);
        certificate.setMother(mother);
        return certificate;
    }

    public static BirthCertificateResponseDto toResponseDto(BirthCertificate certificate) {
        Citizen citizen = certificate.getCitizen();
        Citizen father = certificate.getFather();
        Citizen mother = certificate.getMother();

        return new BirthCertificateResponseDto(
                certificate.getId(),
                certificate.getCertificateNumber(),
                citizen.getId(),
                getFullName(citizen),
                father != null ? father.getId() : null,
                father != null ? getFullName(father) : "No registrado",
                mother != null ? mother.getId() : null,
                mother != null ? getFullName(mother) : "No registrado",
                certificate.getScannedDocumentPath(),
                
                certificate.getCreatedAt(),
                certificate.getCreatedBy()
        );
    }

    private static String getFullName(Citizen citizen) {
        return citizen.getFirstName() + " " + 
               (citizen.getSecondName() != null ? citizen.getSecondName() + " " : "") +
               citizen.getFatherLastname() + " " + 
               citizen.getMotherLastname();
    }
}