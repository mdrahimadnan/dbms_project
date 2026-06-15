package com.inventory.inventorybackend.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.inventorybackend.model.MongoUser;

public interface MongoUserRepository extends MongoRepository<MongoUser, String> {
    Optional<MongoUser> findByEmail(String email);
    List<MongoUser> findAllByEmail(String email);
}
