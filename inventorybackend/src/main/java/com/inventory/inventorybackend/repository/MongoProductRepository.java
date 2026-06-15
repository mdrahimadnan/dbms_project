package com.inventory.inventorybackend.repository;

import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.MongoProduct;

public interface MongoProductRepository extends MongoRepository<MongoProduct, String> {
    Optional<MongoProduct> findByItemId(Integer itemId);
    java.util.List<MongoProduct> findAllByItemId(Integer itemId);
    void deleteByItemId(Integer itemId);
}
