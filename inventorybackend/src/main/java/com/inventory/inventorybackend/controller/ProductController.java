package com.inventory.inventorybackend.controller;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.inventory.inventorybackend.model.Product;
import com.inventory.inventorybackend.model.Inventory;
import com.inventory.inventorybackend.model.ActivityLog;
import com.inventory.inventorybackend.model.ItemEmbedding;
import com.inventory.inventorybackend.model.ItemDescription;
import com.inventory.inventorybackend.model.MongoProduct;
import com.inventory.inventorybackend.service.ProductService;
import com.inventory.inventorybackend.repository.ProductRepository;
import com.inventory.inventorybackend.repository.InventoryRepository;
import com.inventory.inventorybackend.repository.ActivityLogRepository;
import com.inventory.inventorybackend.repository.ItemEmbeddingRepository;
import com.inventory.inventorybackend.repository.ItemDescriptionRepository;
import com.inventory.inventorybackend.repository.MongoProductRepository;

@RestController
@RequestMapping("/api/products")
@CrossOrigin("*")
public class ProductController {

    @Autowired
    private ProductService service;

    @Autowired
    private ProductRepository repository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private ActivityLogRepository activityRepository;

    @Autowired
    private ItemEmbeddingRepository itemEmbeddingRepository;

    @Autowired
    private ItemDescriptionRepository itemDescriptionRepository;

    @Autowired
    private MongoProductRepository mongoProductRepository;

    private List<Double> calculateVector(String category, int stock) {
        double electronics = 0.0;
        double labEquipment = 0.0;
        double lowStock = stock < 10 ? 1.0 - (stock / 10.0) : 0.0;
        double highUsage = 0.5; // default usage weight
        double accessories = 0.0;

        String catLower = category.toLowerCase();
        if (catLower.contains("electronic") || catLower.contains("processor") || catLower.contains("wearable") || catLower.contains("input") || catLower.contains("tablet")) {
            electronics = 1.0;
        } else if (catLower.contains("lab") || catLower.contains("equipment") || catLower.contains("robot")) {
            labEquipment = 1.0;
        } else if (catLower.contains("accessor")) {
            accessories = 1.0;
        }

        return List.of(electronics, labEquipment, lowStock, highUsage, accessories);
    }

    private List<String> generateFeatures(String category) {
        String catLower = category.toLowerCase();
        if (catLower.contains("processor") || catLower.contains("electronic")) {
            return List.of("High efficiency", "Low thermal footprint", "Overclock support");
        } else if (catLower.contains("lab") || catLower.contains("equipment") || catLower.contains("robot")) {
            return List.of("Precision calibrated", "Auto safety shutoff", "HEPA filtered");
        } else if (catLower.contains("wearable")) {
            return List.of("Wireless charging", "Water resistant", "OLED display");
        } else if (catLower.contains("input")) {
            return List.of("Ergonomic", "Mechanical switches", "RGB backlight");
        } else if (catLower.contains("tablet")) {
            return List.of("Multi-touch screen", "Ultra-thin chassis", "Lidar scanner");
        } else {
            return List.of("Durable build", "Universal compatibility", "Fast transmission");
        }
    }

    @GetMapping
    public List<Product> getProducts() {
        return service.getAllProducts();
    }

    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        // Ensure required DB fields are present. Auto-generate SKU if missing to avoid integrity errors.
        if (product.getSku() == null || product.getSku().trim().isEmpty()) {
            String base = product.getName() != null ? product.getName().replaceAll("[^A-Za-z0-9]", "").toUpperCase() : "PRD";
            String gen = String.valueOf(System.currentTimeMillis() % 100000);
            product.setSku("SKU-" + (base.length() > 6 ? base.substring(0,6) : base) + "-" + gen);
        }
        Product saved = service.saveProduct(product);
        int stock = (saved.getStock() != null) ? saved.getStock() : 0;
        
        // Log activity
        String timestamp = Instant.now().toString();
        String msg = "Added new product " + saved.getName() + " with " + stock + " units";
        activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, timestamp));

        // Sync to MongoDB item_embeddings & item_descriptions
        List<Double> vector = calculateVector(saved.getCategory(), stock);
        itemEmbeddingRepository.save(new ItemEmbedding(saved.getId(), saved.getName(), saved.getCategory(), stock, vector));
        
        List<String> features = generateFeatures(saved.getCategory());
        itemDescriptionRepository.save(new ItemDescription(saved.getId(), saved.getDescription(), features, Map.of()));

        // Sync product document to MongoDB (upsert)
        java.util.List<MongoProduct> existing = mongoProductRepository.findAllByItemId(saved.getId());
        if (existing == null || existing.isEmpty()) {
            mongoProductRepository.save(new MongoProduct(saved.getId(), saved.getName(), saved.getDescription(), saved.getSku(), saved.getCategory(), saved.getPrice(), stock, saved.getImage(), saved.getCreatedAt()));
        } else {
            // update first and remove duplicates
            MongoProduct mp = existing.get(0);
            mp.setName(saved.getName());
            mp.setDescription(saved.getDescription());
            mp.setSku(saved.getSku());
            mp.setCategory(saved.getCategory());
            mp.setPrice(saved.getPrice());
            mp.setStock(stock);
            mp.setImage(saved.getImage());
            mp.setCreatedAt(saved.getCreatedAt());
            mongoProductRepository.save(mp);
            if (existing.size() > 1) {
                for (int i = 1; i < existing.size(); i++) {
                    mongoProductRepository.deleteById(existing.get(i).getId());
                }
            }
        }
        
        return saved;
    }

    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Integer id, @RequestBody Product product) {
        Optional<Product> originalOpt = repository.findById(id);
        Product original = originalOpt.orElse(null);
        int oldStock = (original != null && original.getStock() != null) ? original.getStock() : 0;
        
        Product updated = service.updateProduct(id, product);
        int newStock = updated.getStock() != null ? updated.getStock() : 0;
        
        // Log activity
        String timestamp = Instant.now().toString();
        String msg;
        if (oldStock != newStock) {
            msg = "Stock for " + updated.getName() + " adjusted from " + oldStock + " to " + newStock;
        } else {
            msg = "Product settings updated for " + updated.getName();
        }
        activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, timestamp));

        // Sync updated info to MongoDB item_embeddings
        Optional<ItemEmbedding> embedOpt = itemEmbeddingRepository.findByItemId(id);
        if (embedOpt.isPresent()) {
            ItemEmbedding embed = embedOpt.get();
            embed.setName(updated.getName());
            embed.setCategory(updated.getCategory());
            embed.setQuantity(newStock);
            embed.setVector(calculateVector(updated.getCategory(), newStock));
            itemEmbeddingRepository.save(embed);
        } else {
            List<Double> vector = calculateVector(updated.getCategory(), newStock);
            itemEmbeddingRepository.save(new ItemEmbedding(updated.getId(), updated.getName(), updated.getCategory(), newStock, vector));
        }

        // Sync detailed description
        Optional<ItemDescription> descOpt = itemDescriptionRepository.findByItemId(id);
        if (descOpt.isPresent()) {
            ItemDescription desc = descOpt.get();
            desc.setDetailedDescription(updated.getDescription());
            desc.setFeatures(generateFeatures(updated.getCategory()));
            itemDescriptionRepository.save(desc);
        } else {
            itemDescriptionRepository.save(new ItemDescription(updated.getId(), updated.getDescription(), generateFeatures(updated.getCategory()), Map.of()));
        }

        // Sync product document to MongoDB (upsert)
        java.util.List<MongoProduct> existing = mongoProductRepository.findAllByItemId(id);
        if (existing == null || existing.isEmpty()) {
            mongoProductRepository.save(new MongoProduct(updated.getId(), updated.getName(), updated.getDescription(), updated.getSku(), updated.getCategory(), updated.getPrice(), newStock, updated.getImage(), updated.getCreatedAt()));
        } else {
            MongoProduct mp = existing.get(0);
            mp.setName(updated.getName());
            mp.setDescription(updated.getDescription());
            mp.setSku(updated.getSku());
            mp.setCategory(updated.getCategory());
            mp.setPrice(updated.getPrice());
            mp.setStock(newStock);
            mp.setImage(updated.getImage());
            mp.setCreatedAt(updated.getCreatedAt());
            mongoProductRepository.save(mp);
            if (existing.size() > 1) {
                for (int i = 1; i < existing.size(); i++) {
                    mongoProductRepository.deleteById(existing.get(i).getId());
                }
            }
        }
        
        return updated;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Integer id) {
        Optional<Product> prodOpt = repository.findById(id);
        if (prodOpt.isPresent()) {
            Product product = prodOpt.get();
            service.deleteProduct(id);

            // Log activity
            String timestamp = Instant.now().toString();
            String msg = "Removed product " + product.getName() + " from inventory";
            activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, timestamp));
            
            // Delete from MongoDB collections
            itemEmbeddingRepository.deleteByItemId(id);
            itemDescriptionRepository.deleteByItemId(id);
            mongoProductRepository.deleteByItemId(id);

            return ResponseEntity.ok(Map.of("message", "Product deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/seed-many")
    public ResponseEntity<?> seedManyProducts() {
        // Clear items and cascading inventory
        inventoryRepository.deleteAll();
        repository.deleteAll();

        // Clear MongoDB collections as well
        itemEmbeddingRepository.deleteAll();
        itemDescriptionRepository.deleteAll();
        // Clear MongoDB product documents to avoid duplicates when reseeding
        mongoProductRepository.deleteAll();

        String[] processorsImgs = {
            "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&q=80",
            "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&q=80",
            "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=500&q=80",
            "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=500&q=80",
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&q=80",
            "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&q=80"
        };
        
        String[] roboticsImgs = {
            "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&q=80",
            "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=500&q=80",
            "https://images.unsplash.com/photo-1508962914676-134849a727f0?w=500&q=80",
            "https://images.unsplash.com/photo-1589254065878-42c9da997008?w=500&q=80",
            "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&q=80"
        };
        
        String[] wearablesImgs = {
            "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=500&q=80",
            "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&q=80"
        };
        
        String[] inputImgs = {
            "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80",
            "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80",
            "https://images.unsplash.com/photo-1600861195091-690c92f1d2cc?w=500&q=80",
            "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80"
        };
        
        String[] tabletsImgs = {
            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80",
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&q=80",
            "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=500&q=80"
        };
        
        String[] accessoriesImgs = {
            "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80",
            "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80",
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"
        };

        List<Product> productsToSave = new java.util.ArrayList<>();
        
        int target = 200; // Seed 200 items for high-fidelity testing
        
        String[] brands = {"Aether", "Intel", "NVIDIA", "Quantum", "Logitech", "Razer", "Sony", "Apple", "Samsung", "Corsair", "Dell", "HP", "AMD", "ASUS", "Lenovo"};
        String[] adjectives = {"Elite", "Pro", "Ultra", "Max", "Super", "Xtreme", "Next-Gen", "Smart", "Carbon-V", "Holographic", "Quantum", "Cybernetic", "Optical", "Wireless", "Sonic"};
        
        String[][] categoryNouns = {
            {"Processors", "Processor", "GPU", "CPU", "Motherboard", "RAM Mod", "SSD Drive", "Cooling Fan"},
            {"Robotics", "Drone", "Robotic Arm", "Rover", "AI Sensor", "Servo Controller", "Lidar Scanner"},
            {"Wearables", "HUD Glasses", "VR Headset", "Smart Watch", "Fitness Tracker", "Biometric Ring", "Audio Pods"},
            {"Input Devices", "Mechanical Keyboard", "Optical Mouse", "Keypad", "Gamepad", "Trackball", "Drawing Tablet"},
            {"Tablets", "Smartpad", "E-Reader", "Graphics Pad", "Display Panel", "Mini Console"},
            {"Accessories", "Power Adapter", "USB Hub", "HDMI Cable", "Laptop Stand", "Storage Case", "Powerbank"}
        };

        java.util.Random rand = new java.util.Random();
        for (int i = 0; i < target; i++) {
            Product p = new Product();
            
            int catIdx = rand.nextInt(categoryNouns.length);
            String[] catGroup = categoryNouns[catIdx];
            String category = catGroup[0];
            String noun = catGroup[rand.nextInt(catGroup.length - 1) + 1];
            
            String brand = brands[rand.nextInt(brands.length)];
            String adjective = adjectives[rand.nextInt(adjectives.length)];
            
            p.setName(brand + " " + adjective + " " + noun + " #" + (i + 1));
            p.setDescription("Premium high-performance " + brand + " " + noun + " designed with " + adjective.toLowerCase() + " technology.");
            p.setCategory(category);
            String brandCode = brand.toUpperCase().length() >= 3 ? brand.toUpperCase().substring(0,3) : brand.toUpperCase();
            String nounCode = noun.toUpperCase().length() >= 3 ? noun.toUpperCase().substring(0,3) : noun.toUpperCase();
            p.setSku("SKU-" + brandCode + "-" + nounCode + "-" + i);
            p.setPrice(10.0 + (rand.nextDouble() * 2490.0));
            p.setPrice(Math.round(p.getPrice() * 100.0) / 100.0);
            
            // Temporary variable to hold the stock value for seeding in inventory
            int seededStock = 5 + rand.nextInt(195);
            p.setStock(seededStock);
            
            String imageUrl;
            if ("Processors".equals(category)) {
                imageUrl = processorsImgs[i % processorsImgs.length];
            } else if ("Robotics".equals(category)) {
                imageUrl = roboticsImgs[i % roboticsImgs.length];
            } else if ("Wearables".equals(category)) {
                imageUrl = wearablesImgs[i % wearablesImgs.length];
            } else if ("Input Devices".equals(category)) {
                imageUrl = inputImgs[i % inputImgs.length];
            } else if ("Tablets".equals(category)) {
                imageUrl = tabletsImgs[i % tabletsImgs.length];
            } else {
                imageUrl = accessoriesImgs[i % accessoriesImgs.length];
            }
            p.setImage(imageUrl);
            p.setCreatedAt(java.time.LocalDateTime.now());
            productsToSave.add(p);
        }

        // Save items
        List<Product> savedProducts = repository.saveAll(productsToSave);

        // Save inventory records & MongoDB items
        for (Product savedProd : savedProducts) {
            Inventory inv = new Inventory();
            inv.setItemId(savedProd.getId());
            inv.setLocationId(1); // Default to Main Warehouse
            inv.setQuantity(savedProd.getStock());
            inventoryRepository.save(inv);

            // Seed MongoDB collections
            List<Double> vector = calculateVector(savedProd.getCategory(), savedProd.getStock());
            itemEmbeddingRepository.save(new ItemEmbedding(savedProd.getId(), savedProd.getName(), savedProd.getCategory(), savedProd.getStock(), vector));

            List<String> features = generateFeatures(savedProd.getCategory());
            itemDescriptionRepository.save(new ItemDescription(savedProd.getId(), savedProd.getDescription(), features, Map.of()));
            // Save product document to MongoDB
            mongoProductRepository.save(new MongoProduct(savedProd.getId(), savedProd.getName(), savedProd.getDescription(), savedProd.getSku(), savedProd.getCategory(), savedProd.getPrice(), savedProd.getStock(), savedProd.getImage(), savedProd.getCreatedAt()));
        }

        String timestamp = Instant.now().toString();
        String msg = "Successfully seeded " + target + " products into PostgreSQL (items & inventory) and MongoDB (embeddings & descriptions)";
        activityRepository.save(new ActivityLog("STOCK_UPDATE", msg, timestamp));

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Database successfully populated with " + target + " products, embeddings, and descriptions!",
            "count", target
        ));
    }

    @GetMapping("/mongo/products")
    public List<MongoProduct> getMongoProducts() {
        return mongoProductRepository.findAll();
    }

    @GetMapping("/mongo/products/{itemId}")
    public ResponseEntity<?> getMongoProductByItemId(@PathVariable Integer itemId) {
        java.util.List<MongoProduct> list = mongoProductRepository.findAllByItemId(itemId);
        if (list == null || list.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/search")
    public List<Product> searchProducts(@RequestParam String keyword) {
        return service.searchProducts(keyword);
    }
}