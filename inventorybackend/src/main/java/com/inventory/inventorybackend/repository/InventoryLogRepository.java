package com.inventory.inventorybackend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.InventoryLog;

public interface InventoryLogRepository extends MongoRepository<InventoryLog, String> {
}
