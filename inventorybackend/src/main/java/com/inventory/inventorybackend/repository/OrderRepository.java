package com.inventory.inventorybackend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.Order;

public interface OrderRepository extends MongoRepository<Order, String> {
}
