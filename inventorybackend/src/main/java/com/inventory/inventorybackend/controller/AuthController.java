package com.inventory.inventorybackend.controller;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.User;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.model.MongoUser;
import com.inventory.inventorybackend.repository.UserRepository;
import com.inventory.inventorybackend.repository.MongoUserRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;
import com.inventory.inventorybackend.security.JwtTokenProvider;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @Autowired
    private MongoUserRepository mongoUserRepository;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostConstruct
    public void seedDefaultUsers() {
        if (userRepository.count() == 0) {
            // Seed Admin User
            User admin = new User();
            admin.setName("AUDZ Operator");
            admin.setEmail("admin@inventory.com");
            admin.setPassword("admin");
            admin.setRole("ADMIN");
            admin.setStatus("ACTIVE");
            userRepository.save(admin);

            // Seed Regular User
            User user = new User();
            user.setName("Standard User");
            user.setEmail("user@inventory.com");
            user.setPassword("user");
            user.setRole("USER");
            user.setStatus("ACTIVE");
            userRepository.save(user);

            // also persist to Mongo for visibility in Atlas
            MongoUser muAdmin = new MongoUser(admin.getName(), admin.getEmail(), admin.getPassword(), admin.getRole(), admin.getStatus(), admin.isOnline());
            mongoUserRepository.save(muAdmin);

            MongoUser muUser = new MongoUser(user.getName(), user.getEmail(), user.getPassword(), user.getRole(), user.getStatus(), user.isOnline());
            mongoUserRepository.save(muUser);

            System.out.println("Default users seeded in JPA/H2 and MongoDB successfully!");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty() || !userOpt.get().getPassword().equals(password)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }

        User user = userOpt.get();
        if ("DISABLED".equals(user.getStatus())) {
            return ResponseEntity.status(403).body(Map.of("message", "This account is currently deactivated"));
        }

        user.setOnline(true);
        userRepository.save(user);

        // Ensure a Mongo copy exists and update online status (upsert). Handle potential duplicates by picking the first and removing others.
        List<MongoUser> mongoUsers = mongoUserRepository.findAllByEmail(user.getEmail());
        if (mongoUsers != null && !mongoUsers.isEmpty()) {
            MongoUser m = mongoUsers.get(0);
            m.setOnline(true);
            mongoUserRepository.save(m);
            // remove duplicates if any
            for (int i = 1; i < mongoUsers.size(); i++) {
                MongoUser dup = mongoUsers.get(i);
                try {
                    mongoUserRepository.deleteById(dup.getId());
                } catch (Exception e) {
                    // best-effort cleanup; continue
                }
            }
        } else {
            MongoUser m = new MongoUser(user.getName(), user.getEmail(), user.getPassword(), user.getRole(), user.getStatus(), true);
            mongoUserRepository.save(m);
        }

        // Log activity
        String timestamp = Instant.now().toString();
        activityRepository.save(new ActivityLog("USER_STATUS", user.getName() + " logged in", timestamp));

        // Generate a real signed JWT token
        String token = tokenProvider.generateToken(user.getEmail(), user.getRole());

        return ResponseEntity.ok(Map.of(
            "token", token,
            "user", user
        ));
    }

    @GetMapping("/login")
    public ResponseEntity<?> loginInfo() {
        return ResponseEntity.ok(Map.of("message", "Use POST /api/auth/login with JSON body {email, password}."));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User newUser) {
        if (userRepository.findByEmail(newUser.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already registered"));
        }

        newUser.setStatus("ACTIVE");
        newUser.setOnline(false);
        User savedUser = userRepository.save(newUser);

        // Also persist a copy into MongoDB for the Atlas UI visibility
        MongoUser mu = new MongoUser(savedUser.getName(), savedUser.getEmail(), savedUser.getPassword(), savedUser.getRole(), savedUser.getStatus(), savedUser.isOnline());
        mongoUserRepository.save(mu);

        // Log activity
        String timestamp = Instant.now().toString();
        activityRepository.save(new ActivityLog("USER_STATUS", "New user " + savedUser.getName() + " registered as " + savedUser.getRole(), timestamp));

        return ResponseEntity.ok(Map.of(
            "success", true,
            "user", savedUser
        ));
    }

    @GetMapping("/mongo/users")
    public ResponseEntity<?> listMongoUsers() {
        return ResponseEntity.ok(mongoUserRepository.findAll());
    }
}
