package com.procurement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "quotation")
@Getter @Setter @NoArgsConstructor
public class Quotation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long quotationId;

    @NotBlank(message = "Quotation number is required")
    @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String quotationNumber;

    @NotNull(message = "Supplier is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "supplier_id", nullable = false)
    private Supplier supplier;

    @NotNull(message = "Requisition is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "requisition_id", nullable = false)
    private PurchaseRequisition requisition;

    @NotNull(message = "Quotation date is required")
    @Column(nullable = false)
    private LocalDate quotationDate;

    private LocalDate validityDate;

    @NotNull(message = "Quoted amount is required")
    @DecimalMin(value = "0.01", message = "Quoted amount must be greater than 0")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal quotedAmount;

    @Min(value = 0, message = "Delivery days cannot be negative")
    private Integer deliveryDays;

    @NotBlank(message = "Status is required")
    @Column(nullable = false, length = 20)
    private String status; // RECEIVED, ACCEPTED, REJECTED
}