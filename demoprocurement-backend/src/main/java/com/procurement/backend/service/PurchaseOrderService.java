package com.procurement.backend.service;

import com.procurement.backend.entity.PurchaseOrder;
import com.procurement.backend.entity.PurchaseRequisition;
import com.procurement.backend.entity.Supplier;
import com.procurement.backend.exception.BusinessRuleException;
import com.procurement.backend.exception.ResourceNotFoundException;
import com.procurement.backend.repository.PurchaseOrderRepository;
import com.procurement.backend.repository.PurchaseRequisitionRepository;
import com.procurement.backend.repository.SupplierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PurchaseOrderService {

    private static final List<String> STATUSES = List.of("CREATED", "DELIVERED", "CANCELLED");

    private final PurchaseOrderRepository repo;
    private final SupplierRepository supplierRepo;
    private final PurchaseRequisitionRepository requisitionRepo;

    public PurchaseOrderService(PurchaseOrderRepository repo, SupplierRepository supplierRepo,
                                PurchaseRequisitionRepository requisitionRepo) {
        this.repo = repo;
        this.supplierRepo = supplierRepo;
        this.requisitionRepo = requisitionRepo;
    }

    public List<PurchaseOrder> findAll() {
        return repo.findAll();
    }

    public PurchaseOrder findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id " + id));
    }

    private void validate(PurchaseOrder o) {
        if (!STATUSES.contains(o.getStatus())) {
            throw new BusinessRuleException("Invalid status. Allowed: " + STATUSES);
        }
        Long sid = o.getSupplier().getSupplierId();
        Long rid = o.getRequisition().getRequisitionId();
        if (sid == null || rid == null) {
            throw new BusinessRuleException("Supplier id and requisition id are required");
        }
        Supplier s = supplierRepo.findById(sid)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id " + sid));
        PurchaseRequisition r = requisitionRepo.findById(rid)
                .orElseThrow(() -> new ResourceNotFoundException("Requisition not found with id " + rid));
        if (!"ACTIVE".equals(s.getStatus())) {
            throw new BusinessRuleException("Supplier is not ACTIVE");
        }
        if ("CLOSED".equals(r.getStatus()) || "REJECTED".equals(r.getStatus())) {
            throw new BusinessRuleException("Cannot order against a CLOSED or REJECTED requisition");
        }
        if (o.getExpectedDeliveryDate().isBefore(o.getOrderDate())) {
            throw new BusinessRuleException("Expected delivery date cannot be before order date");
        }
        o.setSupplier(s);
        o.setRequisition(r);
    }

    public PurchaseOrder create(PurchaseOrder o) {
        if (repo.existsByPoNumber(o.getPoNumber())) {
            throw new BusinessRuleException("PO number already exists: " + o.getPoNumber());
        }
        validate(o);
        o.setPurchaseOrderId(null);
        return repo.save(o);
    }

    public PurchaseOrder update(Long id, PurchaseOrder o) {
        PurchaseOrder existing = findById(id);
        if (!"CREATED".equals(existing.getStatus())) {
            throw new BusinessRuleException("Only CREATED orders can be modified");
        }
        if (!existing.getPoNumber().equals(o.getPoNumber()) && repo.existsByPoNumber(o.getPoNumber())) {
            throw new BusinessRuleException("PO number already exists: " + o.getPoNumber());
        }
        validate(o);
        existing.setPoNumber(o.getPoNumber());
        existing.setSupplier(o.getSupplier());
        existing.setRequisition(o.getRequisition());
        existing.setOrderDate(o.getOrderDate());
        existing.setExpectedDeliveryDate(o.getExpectedDeliveryDate());
        existing.setTotalAmount(o.getTotalAmount());
        existing.setStatus(o.getStatus());
        return repo.save(existing);
    }

    public void delete(Long id) {
        PurchaseOrder existing = findById(id);
        if (!"CREATED".equals(existing.getStatus())) {
            throw new BusinessRuleException(
                "Only CREATED orders can be deleted. Use status CANCELLED instead.");
        }
        repo.deleteById(id);
    }
}