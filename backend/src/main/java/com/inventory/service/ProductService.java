package com.inventory.service;

import com.inventory.dto.ProductRequest;
import com.inventory.dto.ProductResponse;
import com.inventory.entity.Product;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new IllegalArgumentException("A product with SKU '" + request.getSku() + "' already exists");
        }
        Product product = mapToEntity(new Product(), request);
        return ProductResponse.from(productRepository.save(product));
    }

    public List<ProductResponse> getAllActive() {
        return productRepository.findByArchivedFalse()
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    public ProductResponse getById(Long id) {
        return ProductResponse.from(findActiveById(id));
    }

    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findActiveById(id);
        if (productRepository.existsBySkuAndIdNot(request.getSku(), id)) {
            throw new IllegalArgumentException("A product with SKU '" + request.getSku() + "' already exists");
        }
        return ProductResponse.from(productRepository.save(mapToEntity(product, request)));
    }

    public ProductResponse archive(Long id) {
        Product product = findActiveById(id);
        product.setArchived(true);
        return ProductResponse.from(productRepository.save(product));
    }

    private Product findActiveById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        if (product.getArchived()) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        return product;
    }

    private Product mapToEntity(Product product, ProductRequest request) {
        product.setProductName(request.getProductName());
        product.setSku(request.getSku().toUpperCase());
        product.setDescription(request.getDescription());
        product.setCategory(request.getCategory());
        product.setUnitPrice(request.getUnitPrice());
        product.setCurrentStock(request.getCurrentStock());
        product.setMinimumStockLevel(request.getMinimumStockLevel());
        return product;
    }
}
