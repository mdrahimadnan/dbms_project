package com.inventory.inventorybackend.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.inventory.inventorybackend.model.Inventory;

public interface InventoryRepository extends JpaRepository<Inventory, Integer> {
    List<Inventory> findByItemId(Integer itemId);
    List<Inventory> findByLocationId(Integer locationId);
    Optional<Inventory> findByItemIdAndLocationId(Integer itemId, Integer locationId);
}
