package com.inventory.inventorybackend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.Order;
import com.inventory.inventorybackend.model.Product;
import com.inventory.inventorybackend.model.User;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.repository.OrderRepository;
import com.inventory.inventorybackend.repository.ProductRepository;
import com.inventory.inventorybackend.repository.UserRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin("*")
public class AnalyticsController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        List<Product> products = productRepository.findAll();
        List<Order> orders = orderRepository.findAll();
        List<User> users = userRepository.findAll();
        List<ActivityLog> activities = activityRepository.findAll();

        long totalProducts = products.size();
        long totalOrders = orders.size();
        long totalUsers = users.size();

        double revenue = orders.stream()
                .filter(o -> !"Cancelled".equalsIgnoreCase(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        long lowStockProducts = products.stream()
                .filter(p -> p.getStock() != null && p.getStock() > 0 && p.getStock() < 10)
                .count();

        long pendingOrders = orders.stream()
                .filter(o -> "Pending".equalsIgnoreCase(o.getStatus()))
                .count();

        // Sort activities or limit them (e.g. latest first)
        // Spring Boot can sort lists using custom comparator
        activities.sort((a, b) -> {
            if (a.getTimestamp() == null || b.getTimestamp() == null) return 0;
            return b.getTimestamp().compareTo(a.getTimestamp());
        });
        
        List<ActivityLog> limitedActivities = activities.subList(0, Math.min(activities.size(), 20));

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalUsers", totalUsers);
        stats.put("revenue", revenue);
        stats.put("lowStockProducts", lowStockProducts);
        stats.put("pendingOrders", pendingOrders);
        stats.put("activities", limitedActivities);

        return stats;
    }
}
