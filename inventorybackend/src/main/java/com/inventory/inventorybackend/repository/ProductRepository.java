package com.inventory.inventorybackend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.inventory.inventorybackend.model.Product;

public interface ProductRepository extends JpaRepository<Product, Integer> {
    List<Product> findByNameContainingIgnoreCase(String keyword);
}