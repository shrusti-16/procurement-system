package com.procurement.backend.service;

import com.procurement.backend.entity.PurchaseRequisition;
import com.procurement.backend.entity.Quotation;
import com.procurement.backend.entity.Supplier;
import com.procurement.backend.exception.BusinessRuleException;
import com.procurement.backend.exception.ResourceNotFoundException;
import com.procurement.backend.repository.PurchaseRequisitionRepository;
import com.procurement.backend.repository.QuotationRepository;
import com.procurement.backend.repository.SupplierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuotationService {

    private static final List<String> STATUSES = List.of("RECEIVED", "ACCEPTED", "REJECTED");

    private final QuotationRepository repo;
    private final SupplierRepository supplierRepo;
    private final PurchaseRequisitionRepository requisitionRepo;

    public QuotationService(QuotationRepository repo, SupplierRepository supplierRepo,
                            PurchaseRequisitionRepository requisitionRepo) {
        this.repo = repo;
        this.supplierRepo = supplierRepo;
        this.requisitionRepo = requisitionRepo;
    }

    public List<Quotation> findAll() {
        return repo.findAll();
    }

    public List<Quotation> findByRequisition(Long requisitionId) {
        return repo.findByRequisition_RequisitionId(requisitionId);
    }

    public Quotation findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found with id " + id));
    }

    private void validate(Quotation q) {
        if (!STATUSES.contains(q.getStatus())) {
            throw new BusinessRuleException("Invalid status. Allowed: " + STATUSES);
        }
        Long sid = q.getSupplier().getSupplierId();
        Long rid = q.getRequisition().getRequisitionId();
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
            throw new BusinessRuleException("Cannot quote against a CLOSED or REJECTED requisition");
        }
        if (q.getValidityDate() != null && q.getValidityDate().isBefore(q.getQuotationDate())) {
            throw new BusinessRuleException("Validity date cannot be before quotation date");
        }
        q.setSupplier(s);
        q.setRequisition(r);
    }

    public Quotation create(Quotation q) {
        if (repo.existsByQuotationNumber(q.getQuotationNumber())) {
            throw new BusinessRuleException("Quotation number already exists: " + q.getQuotationNumber());
        }
        validate(q);
        q.setQuotationId(null);
        return repo.save(q);
    }

    public Quotation update(Long id, Quotation q) {
        Quotation existing = findById(id);
        if (!existing.getQuotationNumber().equals(q.getQuotationNumber())
                && repo.existsByQuotationNumber(q.getQuotationNumber())) {
            throw new BusinessRuleException("Quotation number already exists: " + q.getQuotationNumber());
        }
        validate(q);
        existing.setQuotationNumber(q.getQuotationNumber());
        existing.setSupplier(q.getSupplier());
        existing.setRequisition(q.getRequisition());
        existing.setQuotationDate(q.getQuotationDate());
        existing.setValidityDate(q.getValidityDate());
        existing.setQuotedAmount(q.getQuotedAmount());
        existing.setDeliveryDays(q.getDeliveryDays());
        existing.setStatus(q.getStatus());
        return repo.save(existing);
    }

    public void delete(Long id) {
        Quotation existing = findById(id);
        if ("ACCEPTED".equals(existing.getStatus())) {
            throw new BusinessRuleException("An ACCEPTED quotation cannot be deleted. Mark it REJECTED instead.");
        }
        repo.deleteById(id);
    }
}