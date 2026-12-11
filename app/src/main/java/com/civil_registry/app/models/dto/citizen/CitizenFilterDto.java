package com.civil_registry.app.models.dto.citizen;

public class CitizenFilterDto {

    // To search by first names, surnames, or ID number (global search)
    private String searchTerm;
    private Integer birthYear;
    private String gender;
    
    // Pagination
    private int page = 0;
    private int size = 10;
    private String sortBy = "id";
    private String sortDirection = "asc";

    public CitizenFilterDto () {
    }

    public CitizenFilterDto(String searchTerm, Integer birthYear, String gender, int page, int size, String sortBy,
            String sortDirection) {
        this.searchTerm = searchTerm;
        this.birthYear = birthYear;
        this.gender = gender;
        this.page = page;
        this.size = size;
        this.sortBy = sortBy;
        this.sortDirection = sortDirection;
    }

    public String getSearchTerm() {
        return searchTerm;
    }

    public void setSearchTerm(String searchTerm) {
        this.searchTerm = searchTerm;
    }

    public Integer getBirthYear() {
        return birthYear;
    }

    public void setBirthYear(Integer birthYear) {
        this.birthYear = birthYear;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public int getPage() {
        return page;
    }

    public void setPage(int page) {
        this.page = page;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }

    public String getSortBy() {
        return sortBy;
    }

    public void setSortBy(String sortBy) {
        this.sortBy = sortBy;
    }

    public String getSortDirection() {
        return sortDirection;
    }

    public void setSortDirection(String sortDirection) {
        this.sortDirection = sortDirection;
    }

    
}