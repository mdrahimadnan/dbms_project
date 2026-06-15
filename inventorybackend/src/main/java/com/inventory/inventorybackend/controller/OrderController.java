package com.inventory.inventorybackend.controller;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.Order;
import com.inventory.inventorybackend.model.Product;
import com.inventory.inventorybackend.model.Inventory;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.repository.OrderRepository;
import com.inventory.inventorybackend.repository.ProductRepository;
import com.inventory.inventorybackend.repository.InventoryRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin("*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody Order order) {
        String timestamp = Instant.now().toString();
        
        // 1. Deduct stock for each item in PostgreSQL
        for (Order.OrderItem item : order.getItems()) {
            try {
                Integer prodId = Integer.parseInt(item.getProductId());
                Optional<Product> prodOpt = productRepository.findById(prodId);
                if (prodOpt.isPresent()) {
                    Product product = prodOpt.get();
                    
                    // Fetch current stock from inventory
                    int currentStock = inventoryRepository.findByItemId(product.getId())
                        .stream()
                        .mapToInt(Inventory::getQuantity)
                        .sum();
                    
                    int newStock = Math.max(0, currentStock - item.getQuantity());
                    
                    // Update inventory entry in Main Warehouse (Location 1)
                    Inventory inv = inventoryRepository.findByItemIdAndLocationId(product.getId(), 1)
                        .orElse(new Inventory());
                    inv.setItemId(product.getId());
                    inv.setLocationId(1);
                    inv.setQuantity(newStock);
                    inventoryRepository.save(inv);
                }
            } catch (NumberFormatException e) {
                // Ignore or log invalid IDs
            }
        }

        // 2. Set default order attributes
        order.setCreatedAt(timestamp);
        order.setStatus("Pending");
        
        List<Order.TimelinePoint> timeline = new ArrayList<>();
        timeline.add(new Order.TimelinePoint("Pending", timestamp));
        order.setTimeline(timeline);

        // 3. Save order in MongoDB
        Order savedOrder = orderRepository.save(order);

        // 4. Log activity
        String msg = "New Order " + savedOrder.getId() + " placed by " + savedOrder.getCustomerName();
        activityRepository.save(new ActivityLog("ORDER_PLACED", msg, timestamp));

        return ResponseEntity.ok(savedOrder);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        String targetStatus = body.get("status");
        String timestamp = Instant.now().toString();

        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = orderOpt.get();
        order.setStatus(targetStatus);

        // Check if status is already in timeline
        boolean exists = order.getTimeline().stream()
                .anyMatch(t -> t.getStatus().equals(targetStatus));
        if (!exists) {
            order.getTimeline().add(new Order.TimelinePoint(targetStatus, timestamp));
        }

        Order updatedOrder = orderRepository.save(order);

        // Log activity
        String msg = "Order " + id + " status updated to " + targetStatus;
        activityRepository.save(new ActivityLog("ORDER_PLACED", msg, timestamp));

        return ResponseEntity.ok(updatedOrder);
    }
}
