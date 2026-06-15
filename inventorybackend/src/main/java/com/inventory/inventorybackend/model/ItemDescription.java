package com.inventory.inventorybackend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.util.Map;

@Document(collection = "item_descriptions")
public class ItemDescription {

    @Id
    private String id;
    private Integer itemId;
    private String detailedDescription;
    private List<String> features;
    private Map<String, Object> specs;

    public ItemDescription() {
    }

    public ItemDescription(Integer itemId, String detailedDescription, List<String> features, Map<String, Object> specs) {
        this.itemId = itemId;
        this.detailedDescription = detailedDescription;
        this.features = features;
        this.specs = specs;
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

    public String getDetailedDescription() {
        return detailedDescription;
    }

    public void setDetailedDescription(String detailedDescription) {
        this.detailedDescription = detailedDescription;
    }

    public List<String> getFeatures() {
        return features;
    }

    public void setFeatures(List<String> features) {
        this.features = features;
    }

    public Map<String, Object> getSpecs() {
        return specs;
    }

    public void setSpecs(Map<String, Object> specs) {
        this.specs = specs;
    }
}
