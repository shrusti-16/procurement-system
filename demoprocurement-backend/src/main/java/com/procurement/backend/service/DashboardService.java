package com.procurement.backend.service;

import com.procurement.backend.entity.PurchaseOrder;
import com.procurement.backend.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final PurchaseRequisitionRepository requisitionRepo;
    private final QuotationRepository quotationRepo;
    private final PurchaseOrderRepository orderRepo;
    private final SupplierRepository supplierRepo;
    private final ProductRepository productRepo;

    public DashboardService(PurchaseRequisitionRepository requisitionRepo, QuotationRepository quotationRepo,
                            PurchaseOrderRepository orderRepo, SupplierRepository supplierRepo,
                            ProductRepository productRepo) {
        this.requisitionRepo = requisitionRepo;
        this.quotationRepo = quotationRepo;
        this.orderRepo = orderRepo;
        this.supplierRepo = supplierRepo;
        this.productRepo = productRepo;
    }

    public Map<String, Object> summary() {
        List<PurchaseOrder> openOrders = orderRepo.findAll().stream()
                .filter(o -> "CREATED".equals(o.getStatus())).toList();
        BigDecimal outstanding = BigDecimal.ZERO;
        for (PurchaseOrder o : openOrders) {
                outstanding = outstanding.add(o.getTotalAmount());
        
        }
        long delayed = openOrders.stream()
                .filter(o -> o.getExpectedDeliveryDate().isBefore(LocalDate.now())).count();
        long openRequisitions = requisitionRepo.countByStatus("DRAFT")
                + requisitionRepo.countByStatus("SUBMITTED")
                + requisitionRepo.countByStatus("APPROVED");

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalSuppliers", supplierRepo.count());
        m.put("totalProducts", productRepo.count());
        m.put("openRequisitions", openRequisitions);
        m.put("quotationsAwaitingReview", quotationRepo.countByStatus("RECEIVED"));
        m.put("openPurchaseOrders", openOrders.size());
        m.put("delayedOrders", delayed);
        m.put("outstandingOrderValue", outstanding);
        return m;
    }
}