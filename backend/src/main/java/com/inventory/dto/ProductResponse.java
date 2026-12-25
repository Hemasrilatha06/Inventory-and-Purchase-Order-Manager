package com.inventory.dto;

import com.inventory.entity.Product;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductResponse {

    private Long id;
    private String productName;
    private String sku;
    private String description;
    private String category;
    private BigDecimal unitPrice;
    private Integer currentStock;
    private Integer minimumStockLevel;
    private Boolean lowStock;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean archived;

    public static ProductResponse from(Product p) {
        ProductResponse r = new ProductResponse();
        r.id = p.getId();
        r.productName = p.getProductName();
        r.sku = p.getSku();
        r.description = p.getDescription();
        r.category = p.getCategory();
        r.unitPrice = p.getUnitPrice();
        r.currentStock = p.getCurrentStock();
        r.minimumStockLevel = p.getMinimumStockLevel();
        r.lowStock = p.getCurrentStock() <= p.getMinimumStockLevel();
        r.createdAt = p.getCreatedAt();
        r.updatedAt = p.getUpdatedAt();
        r.archived = p.getArchived();
        return r;
    }

    // Getters
    public Long getId() { return id; }
    public String getProductName() { return productName; }
    public String getSku() { return sku; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public Integer getCurrentStock() { return currentStock; }
    public Integer getMinimumStockLevel() { return minimumStockLevel; }
    public Boolean getLowStock() { return lowStock; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public Boolean getArchived() { return archived; }
}
