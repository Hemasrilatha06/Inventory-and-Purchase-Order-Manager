package com.inventory.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.Map;

public class ReceiveStockRequest {

    // key = PurchaseOrderItem id, value = quantity being received now
    @NotNull(message = "Received quantities are required")
    private Map<Long, @Positive(message = "Quantity must be greater than zero") Integer> receivedQuantities;

    public Map<Long, Integer> getReceivedQuantities() { return receivedQuantities; }
    public void setReceivedQuantities(Map<Long, Integer> receivedQuantities) {
        this.receivedQuantities = receivedQuantities;
    }
}
