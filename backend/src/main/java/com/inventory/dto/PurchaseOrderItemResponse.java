package com.inventory.dto;

import com.inventory.entity.PurchaseOrderItem;
import java.math.BigDecimal;

public class PurchaseOrderItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String sku;
    private Integer orderedQuantity;
    private Integer receivedQuantity;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;

    public static PurchaseOrderItemResponse from(PurchaseOrderItem i) {
        PurchaseOrderItemResponse r = new PurchaseOrderItemResponse();
        r.id = i.getId();
        r.productId = i.getProduct().getId();
        r.productName = i.getProduct().getProductName();
        r.sku = i.getProduct().getSku();
        r.orderedQuantity = i.getOrderedQuantity();
        r.receivedQuantity = i.getReceivedQuantity();
        r.unitPrice = i.getUnitPrice();
        r.lineTotal = i.getUnitPrice().multiply(BigDecimal.valueOf(i.getOrderedQuantity()));
        return r;
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getSku() { return sku; }
    public Integer getOrderedQuantity() { return orderedQuantity; }
    public Integer getReceivedQuantity() { return receivedQuantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
}
