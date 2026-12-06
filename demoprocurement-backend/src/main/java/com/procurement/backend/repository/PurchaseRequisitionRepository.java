package com.procurement.backend.repository;

import com.procurement.backend.entity.PurchaseRequisition;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition, Long> {
    boolean existsByRequestNumber(String requestNumber);
    boolean existsByProduct_ProductId(Long productId);
    long countByStatus(String status);
}