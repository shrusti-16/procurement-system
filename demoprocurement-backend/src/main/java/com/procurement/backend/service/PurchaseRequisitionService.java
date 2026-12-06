package com.procurement.backend.service;

import com.procurement.backend.entity.Product;
import com.procurement.backend.entity.PurchaseRequisition;
import com.procurement.backend.exception.BusinessRuleException;
import com.procurement.backend.exception.ResourceNotFoundException;
import com.procurement.backend.repository.ProductRepository;
import com.procurement.backend.repository.PurchaseOrderRepository;
import com.procurement.backend.repository.PurchaseRequisitionRepository;
import com.procurement.backend.repository.QuotationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PurchaseRequisitionService {

    private static final List<String> STATUSES =
            List.of("DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "CLOSED");

    private final PurchaseRequisitionRepository repo;
    private final ProductRepository productRepo;
    private final QuotationRepository quotationRepo;
    private final PurchaseOrderRepository orderRepo;

    public PurchaseRequisitionService(PurchaseRequisitionRepository repo, ProductRepository productRepo,
                                      QuotationRepository quotationRepo, PurchaseOrderRepository orderRepo) {
        this.repo = repo;
        this.productRepo = productRepo;
        this.quotationRepo = quotationRepo;
        this.orderRepo = orderRepo;
    }

    public List<PurchaseRequisition> findAll() {
        return repo.findAll();
    }

    public PurchaseRequisition findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Requisition not found with id " + id));
    }

    private void validate(PurchaseRequisition r) {
        if (!STATUSES.contains(r.getStatus())) {
            throw new BusinessRuleException("Invalid status. Allowed: " + STATUSES);
        }
        if (r.getRequiredDate().isBefore(r.getRequestDate())) {
            throw new BusinessRuleException("Required date cannot be before request date");
        }
        Long pid = r.getProduct().getProductId();
        if (pid == null) {
            throw new BusinessRuleException("Product id is required");
        }
        Product p = productRepo.findById(pid)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + pid));
        if (!p.isActive()) {
            throw new BusinessRuleException("Product is inactive");
        }
        r.setProduct(p);
    }

    public PurchaseRequisition create(PurchaseRequisition r) {
        if (repo.existsByRequestNumber(r.getRequestNumber())) {
            throw new BusinessRuleException("Request number already exists: " + r.getRequestNumber());
        }
        validate(r);
        r.setRequisitionId(null);
        return repo.save(r);
    }

    public PurchaseRequisition update(Long id, PurchaseRequisition r) {
        PurchaseRequisition existing = findById(id);
        if ("CLOSED".equals(existing.getStatus())) {
            throw new BusinessRuleException("A CLOSED requisition cannot be modified");
        }
        if (!existing.getRequestNumber().equals(r.getRequestNumber())
                && repo.existsByRequestNumber(r.getRequestNumber())) {
            throw new BusinessRuleException("Request number already exists: " + r.getRequestNumber());
        }
        validate(r);
        existing.setRequestNumber(r.getRequestNumber());
        existing.setRequestDate(r.getRequestDate());
        existing.setDepartment(r.getDepartment());
        existing.setRequestedBy(r.getRequestedBy());
        existing.setRequiredDate(r.getRequiredDate());
        existing.setProduct(r.getProduct());
        existing.setQuantity(r.getQuantity());
        existing.setEstimatedPrice(r.getEstimatedPrice());
        existing.setStatus(r.getStatus());
        existing.setRemarks(r.getRemarks());
        return repo.save(existing);
    }

    public void delete(Long id) {
        PurchaseRequisition existing = findById(id);
        if (!"DRAFT".equals(existing.getStatus())) {
            throw new BusinessRuleException(
                "Only DRAFT requisitions can be deleted. Set the status to CLOSED or REJECTED instead.");
        }
        if (quotationRepo.existsByRequisition_RequisitionId(id) || orderRepo.existsByRequisition_RequisitionId(id)) {
            throw new BusinessRuleException("Cannot delete: requisition is referenced by quotations or orders");
        }
        repo.deleteById(id);
    }
}