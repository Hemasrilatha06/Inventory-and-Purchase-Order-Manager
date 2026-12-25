package com.inventory.service;

import com.inventory.dto.SupplierRequest;
import com.inventory.dto.SupplierResponse;
import com.inventory.entity.Supplier;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.SupplierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    public SupplierResponse create(SupplierRequest request) {
        if (supplierRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("A supplier with email '" + request.getEmail() + "' already exists");
        }
        return SupplierResponse.from(supplierRepository.save(mapToEntity(new Supplier(), request)));
    }

    public List<SupplierResponse> getAllActive() {
        return supplierRepository.findByArchivedFalse().stream().map(SupplierResponse::from).toList();
    }

    public SupplierResponse getById(Long id) {
        return SupplierResponse.from(findActiveById(id));
    }

    public SupplierResponse update(Long id, SupplierRequest request) {
        Supplier supplier = findActiveById(id);
        if (supplierRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new IllegalArgumentException("A supplier with email '" + request.getEmail() + "' already exists");
        }
        return SupplierResponse.from(supplierRepository.save(mapToEntity(supplier, request)));
    }

    public SupplierResponse archive(Long id) {
        Supplier supplier = findActiveById(id);
        supplier.setArchived(true);
        return SupplierResponse.from(supplierRepository.save(supplier));
    }

    public Supplier findActiveById(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
        if (supplier.getArchived()) throw new ResourceNotFoundException("Supplier not found with id: " + id);
        return supplier;
    }

    private Supplier mapToEntity(Supplier supplier, SupplierRequest request) {
        supplier.setSupplierName(request.getSupplierName().trim());
        supplier.setContactPerson(request.getContactPerson());
        supplier.setEmail(request.getEmail().trim().toLowerCase());
        supplier.setPhone(request.getPhone());
        supplier.setAddress(request.getAddress());
        return supplier;
    }
}
