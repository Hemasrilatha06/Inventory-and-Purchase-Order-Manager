package com.inventory.dto;

import com.inventory.entity.StockMovement;
import java.time.LocalDateTime;

public class StockMovementResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String movementType;
    private Integer quantity;
    private Integer stockBefore;
    private Integer stockAfter;
    private String reference;
    private LocalDateTime createdAt;

    public static StockMovementResponse from(StockMovement m) {
        StockMovementResponse r = new StockMovementResponse();
        r.id = m.getId();
        r.productId = m.getProduct().getId();
        r.productName = m.getProduct().getProductName();
        r.movementType = m.getMovementType().name();
        r.quantity = m.getQuantity();
        r.stockBefore = m.getStockBefore();
        r.stockAfter = m.getStockAfter();
        r.reference = m.getReference();
        r.createdAt = m.getCreatedAt();
        return r;
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getMovementType() { return movementType; }
    public Integer getQuantity() { return quantity; }
    public Integer getStockBefore() { return stockBefore; }
    public Integer getStockAfter() { return stockAfter; }
    public String getReference() { return reference; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
