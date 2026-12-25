package com.inventory.dto;

import com.inventory.entity.PurchaseOrder;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class PurchaseOrderResponse {

    private Long id;
    private Long supplierId;
    private String supplierName;
    private LocalDate orderDate;
    private String status;
    private BigDecimal totalAmount;
    private List<PurchaseOrderItemResponse> items;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static PurchaseOrderResponse from(PurchaseOrder o) {
        PurchaseOrderResponse r = new PurchaseOrderResponse();
        r.id = o.getId();
        r.supplierId = o.getSupplier().getId();
        r.supplierName = o.getSupplier().getSupplierName();
        r.orderDate = o.getOrderDate();
        r.status = o.getStatus().name();
        r.totalAmount = o.getTotalAmount();
        r.items = o.getItems().stream().map(PurchaseOrderItemResponse::from).toList();
        r.createdAt = o.getCreatedAt();
        r.updatedAt = o.getUpdatedAt();
        return r;
    }

    public Long getId() { return id; }
    public Long getSupplierId() { return supplierId; }
    public String getSupplierName() { return supplierName; }
    public LocalDate getOrderDate() { return orderDate; }
    public String getStatus() { return status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public List<PurchaseOrderItemResponse> getItems() { return items; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
