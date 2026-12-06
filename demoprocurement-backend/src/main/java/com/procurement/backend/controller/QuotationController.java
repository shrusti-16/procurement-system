package com.procurement.backend.controller;

import com.procurement.backend.entity.Quotation;
import com.procurement.backend.service.QuotationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quotations")
@CrossOrigin(origins = "http://localhost:4200")
public class QuotationController {

    private final QuotationService service;

    public QuotationController(QuotationService service) {
        this.service = service;
    }

    @GetMapping
    public List<Quotation> getAll(@RequestParam(required = false) Long requisitionId) {
        return requisitionId == null ? service.findAll() : service.findByRequisition(requisitionId);
    }

    @GetMapping("/{id}")
    public Quotation getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Quotation> create(@Valid @RequestBody Quotation q) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(q));
    }

    @PutMapping("/{id}")
    public Quotation update(@PathVariable Long id, @Valid @RequestBody Quotation q) {
        return service.update(id, q);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}