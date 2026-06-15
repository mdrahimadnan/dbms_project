package com.inventory.inventorybackend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Document(collection = "inventory_logs")
public class InventoryLog {

    @Id
    private String id;
    private Integer itemId;
    private Integer locationId;
    private String action; // REPLENISH, USE, SEED, ORDER
    private Integer quantityChanged;
    private Date timestamp;
    private String user;

    public InventoryLog() {
        this.timestamp = new Date();
    }

    public InventoryLog(Integer itemId, Integer locationId, String action, Integer quantityChanged, String user) {
        this.itemId = itemId;
        this.locationId = locationId;
        this.action = action;
        this.quantityChanged = quantityChanged;
        this.user = user;
        this.timestamp = new Date();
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

    public Integer getLocationId() {
        return locationId;
    }

    public void setLocationId(Integer locationId) {
        this.locationId = locationId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Integer getQuantityChanged() {
        return quantityChanged;
    }

    public void setQuantityChanged(Integer quantityChanged) {
        this.quantityChanged = quantityChanged;
    }

    public Date getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Date timestamp) {
        this.timestamp = timestamp;
    }

    public String getUser() {
        return user;
    }

    public void setUser(String user) {
        this.user = user;
    }
}
