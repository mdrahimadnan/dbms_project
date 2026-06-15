package com.inventory.inventorybackend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.ActivityLog;

public interface ActivityLogRepository extends MongoRepository<ActivityLog, String> {
}
