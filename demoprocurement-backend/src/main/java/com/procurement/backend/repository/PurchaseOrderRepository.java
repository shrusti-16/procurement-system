package com.procurement.backend.repository;

import com.procurement.backend.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    boolean existsByPoNumber(String poNumber);
    boolean existsBySupplier_SupplierId(Long supplierId);
    boolean existsByRequisition_RequisitionId(Long requisitionId);
    long countByStatus(String status);
}