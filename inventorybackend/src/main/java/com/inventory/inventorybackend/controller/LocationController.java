package com.inventory.inventorybackend.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.Location;
import com.inventory.inventorybackend.repository.LocationRepository;

@RestController
@RequestMapping("/api/locations")
@CrossOrigin("*")
public class LocationController {

    @Autowired
    private LocationRepository repository;

    @GetMapping
    public List<Location> getLocations() {
        return repository.findAll();
    }

    @PostMapping
    public Location addLocation(@RequestBody Location location) {
        return repository.save(location);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Location> updateLocation(@PathVariable Integer id, @RequestBody Location updated) {
        return repository.findById(id)
            .map(loc -> {
                loc.setName(updated.getName());
                loc.setAddress(updated.getAddress());
                loc.setType(updated.getType());
                return ResponseEntity.ok(repository.save(loc));
            })
            .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLocation(@PathVariable Integer id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
