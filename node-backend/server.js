const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8006;
const MONGO_URI = "mongodb+srv://anilkumar_db:anilkumar%4080160@cluster0.khqv1fw.mongodb.net/Inventry_Dashboard?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas for Node.js backend");
    seedMongoDBData();
  })
  .catch(err => console.error("MongoDB connection failed:", err));

// Schemas & Models
const ItemDescriptionSchema = new mongoose.Schema({
  itemId: Number,
  detailedDescription: String,
  features: [String],
  specs: mongoose.Schema.Types.Mixed
});
const ItemDescription = mongoose.model('ItemDescription', ItemDescriptionSchema, 'item_descriptions');

const InventoryLogSchema = new mongoose.Schema({
  itemId: Number,
  locationId: Number,
  action: String, // REPLENISH, USE, SEED, ORDER
  quantityChanged: Number,
  timestamp: { type: Date, default: Date.now },
  user: String
});
const InventoryLog = mongoose.model('InventoryLog', InventoryLogSchema, 'inventory_logs');

const ItemEmbeddingSchema = new mongoose.Schema({
  itemId: Number,
  name: String,
  category: String,
  quantity: Number,
  vector: [Number] // 5D: [Electronics, LabEquipment, LowStockWeight, HighUsageWeight, Accessories]
});
const ItemEmbedding = mongoose.model('ItemEmbedding', ItemEmbeddingSchema, 'item_embeddings');

// Cosine Similarity Calculator
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Seeding helper
async function seedMongoDBData() {
  const descCount = await ItemDescription.countDocuments();
  if (descCount === 0) {
    // Seed descriptions
    await ItemDescription.insertMany([
      { itemId: 1, detailedDescription: "Next-gen VR HUD using holographic lenses to project telemetry and inventory maps onto the user's field of vision.", features: ["4K Projection", "Low latency", "Bluetooth 5.2"], specs: { weight: "150g", compatibility: "Universal" } },
      { itemId: 2, detailedDescription: "Silicon quantum co-processor running at liquid-helium temperatures, bringing sub-nanosecond processing speeds.", features: ["Qubit registers", "Superconducting logic"], specs: { power: "1.2W", temp: "4 Kelvin" } },
      { itemId: 3, detailedDescription: "Advanced laboratory spectrometer capable of molecular fractionation and chemical composition scan in seconds.", features: ["Spectroscopic depth 200nm", "USB-C Interface"], specs: { accuracy: "99.99%", wavelength: "380-780nm" } }
    ]);
    console.log("Seeded item descriptions in MongoDB.");
  }

  const embedCount = await ItemEmbedding.countDocuments();
  if (embedCount === 0) {
    // Seed embeddings (5 dimensions: [Electronics, LabEquipment, LowStockRelation, HighUsageRelation, Accessories])
    // Note: LowStockRelation is 1.0 if stock is very low; HighUsageRelation is 1.0 if highly active
    await ItemEmbedding.insertMany([
      { itemId: 1, name: "Holographic Neural HUD", category: "Electronics", quantity: 3, vector: [1.0, 0.0, 0.9, 0.8, 0.0] },
      { itemId: 2, name: "Quantum Processor Unit", category: "Electronics", quantity: 2, vector: [1.0, 0.0, 0.95, 0.5, 0.0] },
      { itemId: 3, name: "Bio-chemical Spectrometer", category: "Lab Equipment", quantity: 8, vector: [0.0, 1.0, 0.3, 0.9, 0.0] },
      { itemId: 4, name: "Cryogenic Cooling Chamber", category: "Lab Equipment", quantity: 4, vector: [0.0, 1.0, 0.8, 0.7, 0.0] },
      { itemId: 5, name: "Centrifuge Node X1", category: "Lab Equipment", quantity: 12, vector: [0.0, 1.0, 0.1, 0.85, 0.0] },
      { itemId: 6, name: "Laser Interferometer", category: "Lab Equipment", quantity: 1, vector: [0.0, 1.0, 0.99, 0.95, 0.0] }
    ]);
    console.log("Seeded item embeddings in MongoDB.");
  }
}

// Routes
// 1. Semantic / Vector Search endpoint
app.get('/api/search/semantic', async (req, res) => {
  const query = req.query.q || '';
  console.log(`Processing semantic vector search query: "${query}"`);

  // Simple rule-based parser to construct a query vector from natural language
  // Dimensions: [Electronics, LabEquipment, LowStockWeight, HighUsageWeight, Accessories]
  let queryVector = [0.0, 0.0, 0.0, 0.0, 0.0];

  const qLower = query.toLowerCase();

  if (qLower.includes('electronic') || qLower.includes('hud') || qLower.includes('cpu') || qLower.includes('processor')) {
    queryVector[0] = 1.0;
  }
  if (qLower.includes('lab') || qLower.includes('equipment') || qLower.includes('spectrometer') || qLower.includes('centrifuge') || qLower.includes('cooling')) {
    queryVector[1] = 1.0;
  }
  if (qLower.includes('low stock') || qLower.includes('scarce') || qLower.includes('out of stock') || qLower.includes('critical')) {
    queryVector[2] = 1.0;
  }
  if (qLower.includes('frequently used') || qLower.includes('used') || qLower.includes('popular') || qLower.includes('active')) {
    queryVector[3] = 1.0;
  }
  if (qLower.includes('accessory') || qLower.includes('accessories') || qLower.includes('cable') || qLower.includes('adapter')) {
    queryVector[4] = 1.0;
  }

  // Fallback to general text match if query vector is all zeros
  if (queryVector.every(v => v === 0.0)) {
    queryVector = [0.5, 0.5, 0.5, 0.5, 0.5];
  }

  try {
    const embeddings = await ItemEmbedding.find();
    const descriptions = await ItemDescription.find();
    const results = embeddings.map(item => {
      const sim = cosineSimilarity(queryVector, item.vector);
      const desc = descriptions.find(d => d.itemId === item.itemId);
      return {
        itemId: item.itemId,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        similarity: parseFloat(sim.toFixed(4)),
        vector: item.vector,
        detailedDescription: desc ? desc.detailedDescription : "No detailed description available.",
        features: desc ? desc.features : []
      };
    });

    // Sort by similarity descending
    results.sort((a, b) => b.similarity - a.similarity);
    
    // Filter results with similarity > 0.1
    const filteredResults = results.filter(r => r.similarity > 0.1);

    res.json({
      query: query,
      queryVector: queryVector,
      results: filteredResults.slice(0, 10)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Fetch logs endpoint
app.get('/api/logs', async (req, res) => {
  try {
    const logs = await InventoryLog.find().sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Post a log entry
app.post('/api/logs', async (req, res) => {
  const { itemId, locationId, action, quantityChanged, user } = req.body;
  try {
    const log = new InventoryLog({ itemId, locationId, action, quantityChanged, user });
    await log.save();
    
    // Also update item embedding quantity if present
    await ItemEmbedding.updateOne({ itemId: itemId }, { $inc: { quantity: action === 'USE' ? -quantityChanged : quantityChanged } });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Node.js backend listening on port ${PORT}`);
});
