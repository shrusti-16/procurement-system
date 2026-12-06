package com.procurement.backend.repository;

import com.procurement.backend.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    boolean existsByQuotationNumber(String quotationNumber);
    boolean existsBySupplier_SupplierId(Long supplierId);
    boolean existsByRequisition_RequisitionId(Long requisitionId);
    List<Quotation> findByRequisition_RequisitionId(Long requisitionId);
    long countByStatus(String status);
}