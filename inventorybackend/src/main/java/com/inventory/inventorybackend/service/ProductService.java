package com.inventory.inventorybackend.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.inventory.inventorybackend.model.Product;
import com.inventory.inventorybackend.model.Inventory;
import com.inventory.inventorybackend.repository.ProductRepository;
import com.inventory.inventorybackend.repository.InventoryRepository;

@Service
public class ProductService {

    @Autowired
    private ProductRepository repository;

    @Autowired
    private InventoryRepository inventoryRepository;

    private void populateStock(Product product) {
        if (product != null && product.getId() != null) {
            int totalStock = inventoryRepository.findByItemId(product.getId())
                .stream()
                .mapToInt(Inventory::getQuantity)
                .sum();
            product.setStock(totalStock);
        }
    }

    public List<Product> getAllProducts() {
        List<Product> products = repository.findAll();
        products.forEach(this::populateStock);
        return products;
    }

    public Product saveProduct(Product product) {
        // Save the product (item)
        Product saved = repository.save(product);
        
        // Save corresponding inventory entry for Location 1 (Main Warehouse)
        Inventory inv = inventoryRepository.findByItemIdAndLocationId(saved.getId(), 1)
            .orElse(new Inventory());
        inv.setItemId(saved.getId());
        inv.setLocationId(1);
        inv.setQuantity(product.getStock() != null ? product.getStock() : 0);
        inventoryRepository.save(inv);
        
        saved.setStock(product.getStock() != null ? product.getStock() : 0);
        return saved;
    }

    public Product updateProduct(Integer id, Product updatedProduct) {
        Product product = repository.findById(id).orElseThrow();

        product.setName(updatedProduct.getName());
        product.setDescription(updatedProduct.getDescription());
        product.setCategory(updatedProduct.getCategory());
        product.setPrice(updatedProduct.getPrice());
        product.setImage(updatedProduct.getImage());
        
        Product saved = repository.save(product);

        // Update inventory in Main Warehouse
        Inventory inv = inventoryRepository.findByItemIdAndLocationId(saved.getId(), 1)
            .orElse(new Inventory());
        inv.setItemId(saved.getId());
        inv.setLocationId(1);
        inv.setQuantity(updatedProduct.getStock() != null ? updatedProduct.getStock() : 0);
        inventoryRepository.save(inv);

        populateStock(saved);
        return saved;
    }

    public void deleteProduct(Integer id) {
        repository.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
        List<Product> products = repository.findByNameContainingIgnoreCase(keyword);
        products.forEach(this::populateStock);
        return products;
    }
}