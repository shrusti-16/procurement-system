package com.procurement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "purchase_order")
@Getter @Setter @NoArgsConstructor
public class PurchaseOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long purchaseOrderId;

    @NotBlank(message = "PO number is required")
    @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String poNumber;

    @NotNull(message = "Supplier is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "supplier_id", nullable = false)
    private Supplier supplier;

    @NotNull(message = "Requisition is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "requisition_id", nullable = false)
    private PurchaseRequisition requisition;

    @NotNull(message = "Order date is required")
    @Column(nullable = false)
    private LocalDate orderDate;

    @NotNull(message = "Expected delivery date is required")
    @Column(nullable = false)
    private LocalDate expectedDeliveryDate;

    @NotNull(message = "Total amount is required")
    @DecimalMin(value = "0.01", message = "Total amount must be greater than 0")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @NotBlank(message = "Status is required")
    @Column(nullable = false, length = 20)
    private String status; // CREATED, DELIVERED, CANCELLED
}