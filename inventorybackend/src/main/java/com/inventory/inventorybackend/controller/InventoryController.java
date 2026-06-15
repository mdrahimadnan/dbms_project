package com.inventory.inventorybackend.controller;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.Inventory;
import com.inventory.inventorybackend.model.Product;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.model.InventoryLog;
import com.inventory.inventorybackend.model.ItemEmbedding;
import com.inventory.inventorybackend.repository.InventoryRepository;
import com.inventory.inventorybackend.repository.ProductRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;
import com.inventory.inventorybackend.repository.InventoryLogRepository;
import com.inventory.inventorybackend.repository.ItemEmbeddingRepository;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin("*")
public class InventoryController {

    @Autowired
    private InventoryRepository repository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @Autowired
    private ItemEmbeddingRepository itemEmbeddingRepository;

    @GetMapping
    public List<Inventory> getAllInventory() {
        return repository.findAll();
    }

    @GetMapping("/item/{itemId}")
    public List<Inventory> getInventoryByItem(@PathVariable Integer itemId) {
        return repository.findByItemId(itemId);
    }

    @GetMapping("/location/{locationId}")
    public List<Inventory> getInventoryByLocation(@PathVariable Integer locationId) {
        return repository.findByLocationId(locationId);
    }

    @PostMapping("/replenish")
    public ResponseEntity<?> replenishInventory(@RequestBody Map<String, Object> payload) {
        Integer itemId = (Integer) payload.get("itemId");
        Integer locationId = (Integer) payload.get("locationId");
        Integer quantity = (Integer) payload.get("quantity");

        if (itemId == null || locationId == null || quantity == null || quantity <= 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid item, location, or quantity"));
        }

        Optional<Product> prodOpt = productRepository.findById(itemId);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Inventory inv = repository.findByItemIdAndLocationId(itemId, locationId)
            .orElse(new Inventory());
        
        inv.setItemId(itemId);
        inv.setLocationId(locationId);
        inv.setQuantity(inv.getQuantity() + quantity);
        inv.setLastUpdated(LocalDateTime.now());
        
        Inventory saved = repository.save(inv);

        // Log to Activity Log (MongoDB activity_logs collection)
        String msg = "Replenished " + quantity + " units of " + prodOpt.get().getName() + " in Location " + locationId;
        activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, Instant.now().toString()));

        // Log to Inventory Log (MongoDB inventory_logs collection as required by problem statement)
        inventoryLogRepository.save(new InventoryLog(itemId, locationId, "REPLENISH", quantity, "AUDZ Operator"));

        // Update MongoDB item_embeddings quantity
        Optional<ItemEmbedding> embedOpt = itemEmbeddingRepository.findByItemId(itemId);
        if (embedOpt.isPresent()) {
            ItemEmbedding embed = embedOpt.get();
            embed.setQuantity(embed.getQuantity() + quantity);
            itemEmbeddingRepository.save(embed);
        }

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/use")
    public ResponseEntity<?> useInventory(@RequestBody Map<String, Object> payload) {
        Integer itemId = (Integer) payload.get("itemId");
        Integer locationId = (Integer) payload.get("locationId");
        Integer quantity = (Integer) payload.get("quantity");

        if (itemId == null || locationId == null || quantity == null || quantity <= 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid item, location, or quantity"));
        }

        Optional<Product> prodOpt = productRepository.findById(itemId);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<Inventory> invOpt = repository.findByItemIdAndLocationId(itemId, locationId);
        if (invOpt.isEmpty() || invOpt.get().getQuantity() < quantity) {
            return ResponseEntity.badRequest().body(Map.of("message", "Insufficient stock at location"));
        }

        Inventory inv = invOpt.get();
        inv.setQuantity(inv.getQuantity() - quantity);
        inv.setLastUpdated(LocalDateTime.now());
        
        Inventory saved = repository.save(inv);

        // Log to Activity Log (MongoDB activity_logs collection)
        String msg = "Recorded usage of " + quantity + " units of " + prodOpt.get().getName() + " from Location " + locationId;
        activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, Instant.now().toString()));

        // Log to Inventory Log (MongoDB inventory_logs collection as required by problem statement)
        inventoryLogRepository.save(new InventoryLog(itemId, locationId, "USE", quantity, "AUDZ Operator"));

        // Update MongoDB item_embeddings quantity
        Optional<ItemEmbedding> embedOpt = itemEmbeddingRepository.findByItemId(itemId);
        if (embedOpt.isPresent()) {
            ItemEmbedding embed = embedOpt.get();
            embed.setQuantity(Math.max(0, embed.getQuantity() - quantity));
            itemEmbeddingRepository.save(embed);
        }

        return ResponseEntity.ok(saved);
    }
}
