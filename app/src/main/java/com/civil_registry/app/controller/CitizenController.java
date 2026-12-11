package com.civil_registry.app.controller;

import java.net.URI;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.civil_registry.app.constants.UserConstants;
import com.civil_registry.app.models.dto.ResponseDto;
import com.civil_registry.app.models.dto.citizen.CitizenCreateDto;
import com.civil_registry.app.models.dto.citizen.CitizenFilterDto;
import com.civil_registry.app.models.dto.citizen.CitizenResponseDto;
import com.civil_registry.app.services.CitizenService;

import jakarta.validation.Valid;

@RestController
@RequestMapping(path = "/citizens", produces = { MediaType.APPLICATION_JSON_VALUE })
public class CitizenController {

    private final CitizenService citizenService;

    public CitizenController(CitizenService citizenService) {
        this.citizenService = citizenService;
    }

    @GetMapping
    public ResponseEntity<Page<CitizenResponseDto>> fetchAllCitizens(
            @RequestParam(required = false) String searchTerm,
            @RequestParam(required = false) Integer birthYear,
            @RequestParam(required = false) String gender,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDirection) {

        CitizenFilterDto filter = new CitizenFilterDto();
        filter.setSearchTerm(searchTerm);
        filter.setBirthYear(birthYear);
        filter.setGender(gender);
        filter.setPage(page);
        filter.setSize(size);
        filter.setSortBy(sortBy);
        filter.setSortDirection(sortDirection);

        return ResponseEntity.ok(citizenService.fetchAllCitizens(filter));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CitizenResponseDto> fetchCitizen(@PathVariable Long id) {
        return ResponseEntity.ok(citizenService.fetchCitizen(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CitizenResponseDto> createCitizen(@Valid @RequestBody CitizenCreateDto citizenCreateDto) {
        CitizenResponseDto created = citizenService.createCitizen(citizenCreateDto);
        URI location = URI.create("/citizens/" + created.id());
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CitizenResponseDto> updateCitizen(@PathVariable Long id,
                                                            @Valid @RequestBody CitizenCreateDto citizenCreateDto) {
        CitizenResponseDto updated = citizenService.updateCitizen(id, citizenCreateDto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResponseDto> deleteCitizen(@PathVariable Long id) {
        citizenService.deleteCitizen(id);
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ResponseDto(UserConstants.STATUS_200, "Citizen deleted successfully"));
    }


    @GetMapping("/search")
    public ResponseEntity<CitizenResponseDto> fetchByDni(@RequestParam String dni) {
        return ResponseEntity.ok(citizenService.fetchCitizenByDni(dni));
    }    
}