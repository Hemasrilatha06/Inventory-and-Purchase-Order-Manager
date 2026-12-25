package com.inventory.controller;

import com.inventory.dto.*;
import com.inventory.entity.StockMovement;
import com.inventory.repository.StockMovementRepository;
import com.inventory.service.PurchaseOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;
    private final StockMovementRepository stockMovementRepository;

    public PurchaseOrderController(PurchaseOrderService purchaseOrderService,
                                   StockMovementRepository stockMovementRepository) {
        this.purchaseOrderService = purchaseOrderService;
        this.stockMovementRepository = stockMovementRepository;
    }

    @PostMapping
    public ResponseEntity<PurchaseOrderResponse> create(@Valid @RequestBody PurchaseOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(purchaseOrderService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<PurchaseOrderResponse>> getAll() {
        return ResponseEntity.ok(purchaseOrderService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getById(id));
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<PurchaseOrderResponse> submit(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.submit(id));
    }

    @PostMapping("/{id}/receive")
    public ResponseEntity<PurchaseOrderResponse> receiveStock(@PathVariable Long id,
                                                               @Valid @RequestBody ReceiveStockRequest request) {
        return ResponseEntity.ok(purchaseOrderService.receiveStock(id, request));
    }

    @GetMapping("/stock-movements/{productId}")
    public ResponseEntity<List<StockMovementResponse>> getStockMovements(@PathVariable Long productId) {
        List<StockMovementResponse> movements = stockMovementRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(StockMovementResponse::from)
                .toList();
        return ResponseEntity.ok(movements);
    }
}
