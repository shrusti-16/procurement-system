package com.procurement.backend.service;

import com.procurement.backend.entity.Supplier;
import com.procurement.backend.exception.BusinessRuleException;
import com.procurement.backend.exception.ResourceNotFoundException;
import com.procurement.backend.repository.PurchaseOrderRepository;
import com.procurement.backend.repository.QuotationRepository;
import com.procurement.backend.repository.SupplierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository repo;
    private final QuotationRepository quotationRepo;
    private final PurchaseOrderRepository orderRepo;

    public SupplierService(SupplierRepository repo, QuotationRepository quotationRepo,
                           PurchaseOrderRepository orderRepo) {
        this.repo = repo;
        this.quotationRepo = quotationRepo;
        this.orderRepo = orderRepo;
    }

    public List<Supplier> findAll() {
        return repo.findAll();
    }

    public Supplier findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id " + id));
    }

    public Supplier create(Supplier s) {
        if (repo.existsBySupplierCode(s.getSupplierCode())) {
            throw new BusinessRuleException("Supplier code already exists: " + s.getSupplierCode());
        }
        s.setSupplierId(null);
        return repo.save(s);
    }

    public Supplier update(Long id, Supplier s) {
        Supplier existing = findById(id);
        if (!existing.getSupplierCode().equals(s.getSupplierCode())
                && repo.existsBySupplierCode(s.getSupplierCode())) {
            throw new BusinessRuleException("Supplier code already exists: " + s.getSupplierCode());
        }
        existing.setSupplierCode(s.getSupplierCode());
        existing.setCompanyName(s.getCompanyName());
        existing.setContactPerson(s.getContactPerson());
        existing.setEmail(s.getEmail());
        existing.setPhone(s.getPhone());
        existing.setAddress(s.getAddress());
        existing.setCity(s.getCity());
        existing.setStatus(s.getStatus());
        return repo.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        if (quotationRepo.existsBySupplier_SupplierId(id) || orderRepo.existsBySupplier_SupplierId(id)) {
            throw new BusinessRuleException(
                "Cannot delete supplier: it is referenced by quotations or purchase orders. Deactivate it instead.");
        }
        repo.deleteById(id);
    }
}