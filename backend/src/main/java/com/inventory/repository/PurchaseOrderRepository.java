package com.inventory.repository;

import com.inventory.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    @Query("SELECT DISTINCT o FROM PurchaseOrder o JOIN FETCH o.supplier LEFT JOIN FETCH o.items i LEFT JOIN FETCH i.product ORDER BY o.createdAt DESC")
    List<PurchaseOrder> findAllWithSupplier();

    @Query("SELECT o FROM PurchaseOrder o JOIN FETCH o.supplier JOIN FETCH o.items i JOIN FETCH i.product WHERE o.id = :id")
    Optional<PurchaseOrder> findByIdWithDetails(Long id);
}
