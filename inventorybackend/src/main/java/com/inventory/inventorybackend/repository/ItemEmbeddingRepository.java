package com.inventory.inventorybackend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.ItemEmbedding;
import java.util.Optional;

public interface ItemEmbeddingRepository extends MongoRepository<ItemEmbedding, String> {
    Optional<ItemEmbedding> findByItemId(Integer itemId);
    void deleteByItemId(Integer itemId);
}
