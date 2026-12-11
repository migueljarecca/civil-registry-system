package com.civil_registry.app.services;

import org.springframework.data.domain.Page;

import com.civil_registry.app.models.dto.citizen.CitizenCreateDto;
import com.civil_registry.app.models.dto.citizen.CitizenFilterDto;
import com.civil_registry.app.models.dto.citizen.CitizenResponseDto;

public interface CitizenService {

    Page<CitizenResponseDto> fetchAllCitizens(CitizenFilterDto filter);

    CitizenResponseDto fetchCitizen(Long id);

    CitizenResponseDto createCitizen(CitizenCreateDto citizenCreateDto);

    CitizenResponseDto updateCitizen(Long id, CitizenCreateDto citizenCreateDto);

    void deleteCitizen(Long id);
    

    CitizenResponseDto fetchCitizenByDni(String dni);
}