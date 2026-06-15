package com.inventory.inventorybackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.inventory.inventorybackend.model.Location;

public interface LocationRepository extends JpaRepository<Location, Integer> {
}
