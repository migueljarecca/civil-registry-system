package com.civil_registry.app.specifications;

import org.springframework.data.jpa.domain.Specification;
import com.civil_registry.app.models.entities.Citizen;
import jakarta.persistence.criteria.Predicate;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class CitizenSpecification {

    public static Specification<Citizen> filterBy(String searchTerm, Integer birthYear, String gender) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (searchTerm != null && !searchTerm.isBlank()) {
                String searchPattern = "%" + searchTerm.toLowerCase() + "%";
                Predicate namePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("firstName")), searchPattern);
                Predicate lastNamePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("fatherLastname")), searchPattern);
                Predicate dniPredicate = criteriaBuilder.like(root.get("dni"), "%" + searchTerm + "%");
                
                // We group the search ORs
                predicates.add(criteriaBuilder.or(namePredicate, lastNamePredicate, dniPredicate));
            }

            if (birthYear != null) {
                LocalDate startOfYear = LocalDate.of(birthYear, 1, 1);
                LocalDate endOfYear = LocalDate.of(birthYear, 12, 31);

                predicates.add(criteriaBuilder.between(
                    root.get("birthDate"), 
                    startOfYear, 
                    endOfYear
                ));
            }

            if (gender != null && !gender.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("gender"), gender));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}