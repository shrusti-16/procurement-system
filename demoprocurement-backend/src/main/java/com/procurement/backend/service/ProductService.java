package com.procurement.backend.service;

import com.procurement.backend.entity.Product;
import com.procurement.backend.exception.BusinessRuleException;
import com.procurement.backend.exception.ResourceNotFoundException;
import com.procurement.backend.repository.ProductRepository;
import com.procurement.backend.repository.PurchaseRequisitionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repo;
    private final PurchaseRequisitionRepository requisitionRepo;

    public ProductService(ProductRepository repo, PurchaseRequisitionRepository requisitionRepo) {
        this.repo = repo;
        this.requisitionRepo = requisitionRepo;
    }

    public List<Product> findAll() {
        return repo.findAll();
    }

    public Product findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));
    }

    public Product create(Product p) {
        if (repo.existsBySku(p.getSku())) {
            throw new BusinessRuleException("SKU already exists: " + p.getSku());
        }
        p.setProductId(null);
        return repo.save(p);
    }

    public Product update(Long id, Product p) {
        Product existing = findById(id);
        if (!existing.getSku().equals(p.getSku()) && repo.existsBySku(p.getSku())) {
            throw new BusinessRuleException("SKU already exists: " + p.getSku());
        }
        existing.setSku(p.getSku());
        existing.setProductName(p.getProductName());
        existing.setDescription(p.getDescription());
        existing.setUnit(p.getUnit());
        existing.setStandardPrice(p.getStandardPrice());
        existing.setActive(p.isActive());
        return repo.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        if (requisitionRepo.existsByProduct_ProductId(id)) {
            throw new BusinessRuleException(
                "Cannot delete product: it is used in requisitions. Mark it inactive instead.");
        }
        repo.deleteById(id);
    }
}