package com.inventory.inventorybackend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.ItemDescription;
import java.util.Optional;

public interface ItemDescriptionRepository extends MongoRepository<ItemDescription, String> {
    Optional<ItemDescription> findByItemId(Integer itemId);
    void deleteByItemId(Integer itemId);
}
