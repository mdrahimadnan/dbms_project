package com.inventory.inventorybackend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "products")
public class MongoProduct {

    @Id
    private String id;
    @org.springframework.data.mongodb.core.index.Indexed(unique = true)
    private Integer itemId;
    private String name;
    private String description;
    private String sku;
    private String category;
    private Double price;
    private Integer stock;
    private String image;
    private LocalDateTime createdAt;

    public MongoProduct() {
    }

    public MongoProduct(Integer itemId, String name, String description, String sku, String category, Double price, Integer stock, String image, LocalDateTime createdAt) {
        this.itemId = itemId;
        this.name = name;
        this.description = description;
        this.sku = sku;
        this.category = category;
        this.price = price;
        this.stock = stock;
        this.image = image;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Integer getItemId() {
        return itemId;
    }

    public void setItemId(Integer itemId) {
        this.itemId = itemId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
