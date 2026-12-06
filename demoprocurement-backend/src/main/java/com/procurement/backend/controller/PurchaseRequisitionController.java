package com.procurement.backend.controller;

import com.procurement.backend.entity.PurchaseRequisition;
import com.procurement.backend.service.PurchaseRequisitionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requisitions")
@CrossOrigin(origins = "http://localhost:4200")
public class PurchaseRequisitionController {

    private final PurchaseRequisitionService service;

    public PurchaseRequisitionController(PurchaseRequisitionService service) {
        this.service = service;
    }

    @GetMapping
    public List<PurchaseRequisition> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public PurchaseRequisition getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<PurchaseRequisition> create(@Valid @RequestBody PurchaseRequisition r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r));
    }

    @PutMapping("/{id}")
    public PurchaseRequisition update(@PathVariable Long id, @Valid @RequestBody PurchaseRequisition r) {
        return service.update(id, r);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}