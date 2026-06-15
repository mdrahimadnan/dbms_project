package com.inventory.inventorybackend.controller;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.User;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.repository.UserRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        String targetStatus = body.get("status");
        String timestamp = Instant.now().toString();
        
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        user.setStatus(targetStatus);
        User updatedUser = userRepository.save(user);

        // Log activity
        String msg = "User " + updatedUser.getName() + " account " + updatedUser.getStatus().toLowerCase();
        activityRepository.save(new ActivityLog("USER_STATUS", msg, timestamp));

        return ResponseEntity.ok(updatedUser);
    }
}
