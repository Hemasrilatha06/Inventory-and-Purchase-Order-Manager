package com.inventory.service;

import com.inventory.dto.*;
import com.inventory.entity.*;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class PurchaseOrderService {

    private final PurchaseOrderRepository orderRepository;
    private final SupplierService supplierService;
    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;

    public PurchaseOrderService(PurchaseOrderRepository orderRepository,
                                SupplierService supplierService,
                                ProductRepository productRepository,
                                StockMovementRepository stockMovementRepository) {
        this.orderRepository = orderRepository;
        this.supplierService = supplierService;
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
    }

    @Transactional
    public PurchaseOrderResponse create(PurchaseOrderRequest request) {
        Supplier supplier = supplierService.findActiveById(request.getSupplierId());

        PurchaseOrder order = new PurchaseOrder();
        order.setSupplier(supplier);
        order.setOrderDate(request.getOrderDate());
        order.setStatus(PurchaseOrder.Status.DRAFT);

        BigDecimal total = BigDecimal.ZERO;
        for (PurchaseOrderItemRequest itemReq : request.getItems()) {
            if (itemReq == null) {
                throw new IllegalArgumentException("Purchase order items cannot be null");
            }
            if (itemReq.getProductId() == null) {
                throw new IllegalArgumentException("Product is required for every purchase order item");
            }
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));
            if (Boolean.TRUE.equals(product.getArchived())) {
                throw new IllegalArgumentException("Archived product cannot be added to a purchase order: " + itemReq.getProductId());
            }
            if (itemReq.getOrderedQuantity() == null || itemReq.getOrderedQuantity() <= 0) {
                throw new IllegalArgumentException("Ordered quantity must be greater than zero for product: " + itemReq.getProductId());
            }
            if (itemReq.getUnitPrice() == null || itemReq.getUnitPrice().signum() <= 0) {
                throw new IllegalArgumentException("Unit price must be greater than zero for product: " + itemReq.getProductId());
            }

            PurchaseOrderItem item = new PurchaseOrderItem();
            item.setPurchaseOrder(order);
            item.setProduct(product);
            item.setOrderedQuantity(itemReq.getOrderedQuantity());
            item.setUnitPrice(itemReq.getUnitPrice());
            order.getItems().add(item);

            total = total.add(itemReq.getUnitPrice().multiply(BigDecimal.valueOf(itemReq.getOrderedQuantity())));
        }
        order.setTotalAmount(total);

        return PurchaseOrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> getAll() {
        return orderRepository.findAllWithSupplier().stream()
                .map(PurchaseOrderResponse::from)
                .toList();
    }

    public PurchaseOrderResponse getById(Long id) {
        return PurchaseOrderResponse.from(findWithDetails(id));
    }

    @Transactional
    public PurchaseOrderResponse submit(Long id) {
        PurchaseOrder order = findWithDetails(id);
        if (order.getStatus() != PurchaseOrder.Status.DRAFT) {
            throw new IllegalArgumentException("Only DRAFT orders can be submitted");
        }
        order.setStatus(PurchaseOrder.Status.SUBMITTED);
        return PurchaseOrderResponse.from(orderRepository.save(order));
    }

    @Transactional
    public PurchaseOrderResponse receiveStock(Long orderId, ReceiveStockRequest request) {
        PurchaseOrder order = findWithDetails(orderId);

        if (order.getStatus() == PurchaseOrder.Status.DRAFT) {
            throw new IllegalArgumentException("Order must be submitted before receiving stock");
        }
        if (order.getStatus() == PurchaseOrder.Status.COMPLETED) {
            throw new IllegalArgumentException("Order is already completed");
        }

        Map<Long, Integer> quantities = request.getReceivedQuantities();
        if (quantities == null || quantities.isEmpty()) {
            throw new IllegalArgumentException("At least one received quantity is required");
        }

        Map<Long, PurchaseOrderItem> itemsById = order.getItems().stream()
                .collect(java.util.stream.Collectors.toMap(PurchaseOrderItem::getId, item -> item));
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            if (entry.getKey() == null || !itemsById.containsKey(entry.getKey())) {
                throw new IllegalArgumentException("Purchase order item does not belong to order " + orderId + ": " + entry.getKey());
            }
            if (entry.getValue() == null || entry.getValue() <= 0) {
                throw new IllegalArgumentException("Received quantity must be greater than zero for item: " + entry.getKey());
            }
        }

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            PurchaseOrderItem item = itemsById.get(entry.getKey());
            Integer qtyToReceive = entry.getValue();

            int remaining = item.getOrderedQuantity() - item.getReceivedQuantity();
            if (qtyToReceive > remaining) {
                throw new IllegalArgumentException(
                        "Cannot receive " + qtyToReceive + " units for item " + item.getId()
                        + ". Only " + remaining + " remaining to receive.");
            }

            Product product = item.getProduct();
            int stockBefore = product.getCurrentStock();
            int stockAfter = stockBefore + qtyToReceive;

            product.setCurrentStock(stockAfter);
            productRepository.save(product);

            item.setReceivedQuantity(item.getReceivedQuantity() + qtyToReceive);

            StockMovement movement = new StockMovement();
            movement.setProduct(product);
            movement.setMovementType(StockMovement.MovementType.PURCHASE_RECEIPT);
            movement.setQuantity(qtyToReceive);
            movement.setStockBefore(stockBefore);
            movement.setStockAfter(stockAfter);
            movement.setReference("PO-" + orderId);
            stockMovementRepository.save(movement);
        }

        boolean allReceived = order.getItems().stream()
                .allMatch(i -> i.getReceivedQuantity().equals(i.getOrderedQuantity()));
        boolean anyReceived = order.getItems().stream()
                .anyMatch(i -> i.getReceivedQuantity() > 0);

        if (allReceived) {
            order.setStatus(PurchaseOrder.Status.COMPLETED);
        } else if (anyReceived) {
            order.setStatus(PurchaseOrder.Status.PARTIALLY_RECEIVED);
        }

        return PurchaseOrderResponse.from(orderRepository.save(order));
    }

    private PurchaseOrder findWithDetails(Long id) {
        return orderRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));
    }
}
