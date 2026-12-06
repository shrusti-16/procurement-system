package com.procurement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "purchase_requisition")
@Getter @Setter @NoArgsConstructor
public class PurchaseRequisition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requisitionId;

    @NotBlank(message = "Request number is required")
    @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String requestNumber;

    @NotNull(message = "Request date is required")
    @Column(nullable = false)
    private LocalDate requestDate;

    @NotBlank(message = "Department is required")
    @Column(nullable = false, length = 50)
    private String department;

    @NotBlank(message = "Requested by is required")
    @Column(nullable = false, length = 100)
    private String requestedBy;

    @NotNull(message = "Required date is required")
    @Column(nullable = false)
    private LocalDate requiredDate;

    @NotNull(message = "Product is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Column(nullable = false)
    private Integer quantity;

    @DecimalMin(value = "0.0", message = "Estimated price cannot be negative")
    @Column(precision = 12, scale = 2)
    private BigDecimal estimatedPrice;

    @NotBlank(message = "Status is required")
    @Column(nullable = false, length = 20)
    private String status; // DRAFT, SUBMITTED, APPROVED, REJECTED, CLOSED

    @Size(max = 255)
    private String remarks;
}