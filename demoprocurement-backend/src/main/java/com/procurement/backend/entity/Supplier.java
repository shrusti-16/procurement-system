package com.procurement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "supplier")
@Getter @Setter @NoArgsConstructor
public class Supplier {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long supplierId;

    @NotBlank(message = "Supplier code is required")
    @Size(max = 20)
    @Column(nullable = false, unique = true, length = 20)
    private String supplierCode;

    @NotBlank(message = "Company name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String companyName;

    @Size(max = 100)
    private String contactPerson;

    @Email(message = "Invalid email")
    private String email;

    @Pattern(regexp = "^[0-9+\\- ]{7,15}$", message = "Invalid phone number")
    private String phone;

    private String address;
    private String city;

    @NotBlank(message = "Status is required")
    @Column(nullable = false, length = 20)
    private String status; // ACTIVE or INACTIVE
}