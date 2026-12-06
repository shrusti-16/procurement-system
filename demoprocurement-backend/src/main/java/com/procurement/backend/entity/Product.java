package com.procurement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "product")
@Getter @Setter @NoArgsConstructor
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;

    @NotBlank(message = "SKU is required")
    @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String sku;

    @NotBlank(message = "Product name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String productName;

    @Size(max = 255)
    private String description;

    @NotBlank(message = "Unit is required")
    @Column(nullable = false, length = 20)
    private String unit;

    @NotNull(message = "Standard price is required")
    @DecimalMin(value = "0.0", message = "Price cannot be negative")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal standardPrice;

    @Column(nullable = false)
    private boolean active = true;
}