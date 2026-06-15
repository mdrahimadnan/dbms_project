import React, { useEffect, useState } from "react";
import { productService, locationService, inventoryService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Input from "../../components/common/Input";
import { LoadingSpinner } from "../../components/common/Loading";
import {
  Boxes,
  Plus,
  Minus,
  AlertTriangle,
  History,
  TrendingDown,
  Wrench,
  Search,
  MapPin,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import { toast } from "react-hot-toast";

const Inventory = () => {
  const [activeTab, setActiveTab] = useState("matrix");
  const [products, setProducts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(1); // Default to Location 1

  // Replenish / Use Form
  const [formItemId, setFormItemId] = useState("");
  const [formLocationId, setFormLocationId] = useState(1);
  const [formQty, setFormQty] = useState(5);
  const [submittingAction, setSubmittingAction] = useState(false);

  // Semantic Search
  const [searchQuery, setSearchQuery] = useState("Low stock electronic items");
  const [searchResults, setSearchResults] = useState([]);
  const [queryVector, setQueryVector] = useState([]);
  const [searching, setSearching] = useState(false);

  // Logs
  const [dbLogs, setDbLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const prods = await productService.getAll();
      setProducts(prods);

      const locs = await locationService.getAll();
      setLocations(locs);

      const inv = await inventoryService.getAll();
      setInventory(inv);

      const logs = await inventoryService.getLogs();
      setDbLogs(logs);

      if (prods.length > 0) {
        setFormItemId(prods[0].id);
      }
    } catch (err) {
      console.error("Failed to load inventory assets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStock = async (actionType) => {
    if (!formItemId || !formLocationId || formQty <= 0) {
      toast.error("Please enter valid item, location, and quantity.");
      return;
    }
    setSubmittingAction(true);
    try {
      if (actionType === "replenish") {
        await inventoryService.replenish(parseInt(formItemId), parseInt(formLocationId), parseInt(formQty));
        toast.success("Stock replenished successfully!");
      } else {
        await inventoryService.use(parseInt(formItemId), parseInt(formLocationId), parseInt(formQty));
        toast.success("Stock usage recorded successfully!");
      }
      await loadData();
    } catch (err) {
      toast.error("Operation failed: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleSemanticSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const data = await inventoryService.semanticSearch(searchQuery);
      setSearchResults(data.results || []);
      setQueryVector(data.queryVector || []);
      toast.success("Semantic vector space queried!");
    } catch (err) {
      toast.error("Semantic search failed: " + err.message);
    } finally {
      setSearching(false);
    }
  };

  // Filter inventory entries for currently selected location
  const locationInventory = inventory.filter(inv => inv.locationId === parseInt(selectedLocation));

  // Compute metrics
  const totalStockCount = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const outOfStockItems = products.filter((p) => (p.stock || 0) === 0);
  const lowStockItems = products.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) < 10);

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            Inventory Terminal
          </h1>
          <p className="text-xs text-gray-400">
            Distributed storage mappings across physical locations, real-time log trace, and vector search.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-white/5 border border-purple-500/10 rounded-xl p-1 shrink-0">
          <button
            onClick={() => setActiveTab("matrix")}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all ${
              activeTab === "matrix"
                ? "bg-purple-500/20 text-purple-300 border border-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.25)]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Matrix & Locations</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("semantic");
              handleSemanticSearch();
            }}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all ${
              activeTab === "semantic"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.25)]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Semantic Search</span>
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all ${
              activeTab === "logs"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Audit Logs</span>
          </button>
        </div>
      </div>

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card title="Total Quantity Vectors" glowColor="purple">
          <div className="flex items-center justify-between mt-2">
            <span className="font-display font-black text-3xl text-white font-mono">
              {loading ? "..." : totalStockCount}
            </span>
            <Boxes className="w-8 h-8 text-purple-400" />
          </div>
        </Card>

        <Card
          title="Out of Stock Warnings"
          glowColor={outOfStockItems.length > 0 ? "rose" : "green"}
        >
          <div className="flex items-center justify-between mt-2">
            <span className="font-display font-black text-3xl text-white font-mono">
              {loading ? "..." : outOfStockItems.length}
            </span>
            <AlertTriangle className={outOfStockItems.length > 0 ? "w-8 h-8 text-rose-500 animate-pulse" : "w-8 h-8 text-emerald-400"} />
          </div>
        </Card>

        <Card title="Low Stock Indicators" glowColor="cyan">
          <div className="flex items-center justify-between mt-2">
            <span className="font-display font-black text-3xl text-white font-mono">
              {loading ? "..." : lowStockItems.length}
            </span>
            <TrendingDown className="w-8 h-8 text-cyan-400" />
          </div>
        </Card>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="w-full">
          {/* MATRIX TAB */}
          {activeTab === "matrix" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Location Matrix list */}
              <div className="lg:col-span-2 space-y-4">
                <Card title="Location Storage Mapping" glowColor="purple">
                  <div className="flex flex-wrap gap-2 mb-4 bg-white/5 p-2 rounded-xl border border-purple-500/10">
                    {locations.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => setSelectedLocation(loc.id)}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          selectedLocation === loc.id
                            ? "bg-purple-500/25 text-purple-300 border border-purple-500/20"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{loc.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
                    {locationInventory.length > 0 ? (
                      locationInventory.map((entry) => {
                        const prod = products.find(p => p.id === entry.itemId);
                        if (!prod) return null;
                        return (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between p-3 rounded-xl border border-purple-500/10 bg-cyber-bg/30"
                          >
                            <div className="flex items-center space-x-3">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-10 h-10 object-cover rounded-lg border border-white/5"
                              />
                              <div>
                                <h4 className="text-xs font-semibold text-white">{prod.name}</h4>
                                <span className="text-[10px] text-gray-500 block">SKU: {prod.sku} | Category: {prod.category}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md ${
                                entry.quantity < 10 ? "bg-rose-500/20 text-rose-400 border border-rose-500/20" : "bg-purple-500/20 text-purple-400 border border-purple-500/20"
                              }`}>
                                {entry.quantity} units
                              </span>
                              <span className="text-[9px] text-gray-500 block mt-1">Updated {new Date(entry.lastUpdated).toLocaleDateString()}</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-12 text-gray-500 text-xs">
                        No inventory allocated to this location yet.
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Adjust Stock Form */}
              <div>
                <Card title="Update Ledger Entry" glowColor="cyan">
                  <div className="space-y-4 mt-2">
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">Select Item</label>
                      <select
                        value={formItemId}
                        onChange={(e) => setFormItemId(e.target.value)}
                        className="w-full bg-cyber-bg/60 border border-purple-500/25 text-xs text-white rounded-xl p-2.5 focus:border-purple-500 focus:outline-none"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id} className="bg-cyber-bg text-white">
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">Select Location</label>
                      <select
                        value={formLocationId}
                        onChange={(e) => setFormLocationId(e.target.value)}
                        className="w-full bg-cyber-bg/60 border border-purple-500/25 text-xs text-white rounded-xl p-2.5 focus:border-purple-500 focus:outline-none"
                      >
                        {locations.map((l) => (
                          <option key={l.id} value={l.id} className="bg-cyber-bg text-white">
                            {l.name} ({l.type})
                          </option>
                        ))}
                      </select>
                    </div>

                    <Input
                      label="Quantity Offset"
                      type="number"
                      value={formQty}
                      onChange={(e) => setFormQty(e.target.value)}
                      min="1"
                    />

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleUpdateStock("replenish")}
                        loading={submittingAction}
                        icon={Plus}
                      >
                        Replenish
                      </Button>
                      <Button
                        variant="rose"
                        size="sm"
                        onClick={() => handleUpdateStock("use")}
                        loading={submittingAction}
                        icon={Minus}
                      >
                        Record Use
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* SEMANTIC TAB */}
          {activeTab === "semantic" && (
            <div className="space-y-6">
              <Card title="Query High-Dimensional Vector Space" glowColor="cyan">
                <form onSubmit={handleSemanticSearch} className="flex gap-3 mt-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Enter semantic query, e.g. 'low stock electronic items'"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-cyber-bg/60 border border-cyan-500/25 text-xs text-white rounded-xl py-3 pl-10 pr-4 focus:border-cyan-500 focus:outline-none placeholder-gray-500"
                    />
                    <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                  </div>
                  <Button type="submit" variant="cyan" loading={searching} icon={Sparkles}>
                    Vector Search
                  </Button>
                </form>

                <div className="flex gap-2 mt-3 flex-wrap">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center">Suggestions:</span>
                  <button
                    onClick={() => { setSearchQuery("low stock electronic items"); }}
                    className="text-[10px] bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/15 text-cyan-400 px-2.5 py-1 rounded-full font-semibold transition-all"
                  >
                    Low stock electronic items
                  </button>
                  <button
                    onClick={() => { setSearchQuery("Frequently used lab equipment"); }}
                    className="text-[10px] bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/15 text-cyan-400 px-2.5 py-1 rounded-full font-semibold transition-all"
                  >
                    Frequently used lab equipment
                  </button>
                </div>
              </Card>

              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Results List */}
                  <div className="lg:col-span-2 space-y-4">
                    <Card title="Vector Alignment Results" glowColor="cyan">
                      <div className="space-y-3">
                        {searchResults.map((res) => (
                          <div
                            key={res.itemId}
                            className="flex items-center justify-between p-3.5 rounded-xl border border-cyan-500/10 bg-cyber-bg/30 hover:border-cyan-500/30 transition-all gap-4"
                          >
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-semibold text-white truncate">{res.name}</h4>
                              <p className="text-[10px] text-gray-500 mt-0.5">
                                Category: {res.category} | Stock Level: {res.quantity}
                              </p>
                              {res.detailedDescription && (
                                <p className="text-[10px] text-gray-400 mt-1.5 italic bg-cyan-950/20 p-2 rounded-lg border border-cyan-500/5 leading-relaxed">
                                  {res.detailedDescription}
                                </p>
                              )}
                              {res.features && res.features.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {res.features.map((feat, idx) => (
                                    <span key={idx} className="text-[8px] bg-cyan-500/10 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/10 font-mono">
                                      {feat}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {/* Vector Array Visualization */}
                              <div className="flex items-center space-x-1 mt-2.5">
                                <span className="text-[8px] text-gray-500 font-mono">Embedding:</span>
                                {res.vector.map((val, idx) => (
                                  <span
                                    key={idx}
                                    style={{ opacity: 0.3 + (val * 0.7) }}
                                    className="w-4 h-2.5 rounded bg-cyan-400 inline-block"
                                    title={`Dimension ${idx}: ${val}`}
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-xs font-display font-black text-cyan-400 font-mono">
                                {Math.round(res.similarity * 100)}% Match
                              </span>
                              <span className="text-[8px] text-gray-500 block mt-1 font-mono">Cosine Sim: {res.similarity}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  {/* Similarity Metrics explanation */}
                  <div>
                    <Card title="Mathematical Paradigm" glowColor="cyan">
                      <div className="text-xs text-gray-400 space-y-3 leading-relaxed mt-1">
                        <p>
                          Our system utilizes **MongoDB Vector Indexing** representations. Natural language queries are tokenized and mapped to a 5-Dimensional semantic tensor:
                        </p>
                        <ul className="list-disc pl-4 space-y-1.5 text-[11px] font-mono text-cyan-300">
                          <li>[0] - Electronics Relation</li>
                          <li>[1] - Lab Equipment Relation</li>
                          <li>[2] - Out-of-Stock Level</li>
                          <li>[3] - High-Usage Density</li>
                          <li>[4] - Cable/Accessories Map</li>
                        </ul>
                        <p>
                          Cosine similarity is computed via the dot product of the query vector $\mathbf{u}$ and item embedding vector $\mathbf{v}$:
                        </p>
                        <div className="bg-cyan-950/20 border border-cyan-500/10 p-2.5 rounded-lg text-center text-[10px] font-mono text-white">
                          cos(&theta;) = (&mathbf;u;&middot;&mathbf;v;) / (||&mathbf;u;||&middot;||&mathbf;v;||)
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              ) : (
                <Card title="Query Results" glowColor="cyan">
                  <div className="text-center py-12 text-gray-500 text-xs">
                    No similarity vector alignments found. Try running a query.
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === "logs" && (
            <Card title="NoSQL Distributed Transaction Logs" glowColor="green">
              <div className="flex items-center space-x-2 text-[10px] text-emerald-300 font-bold uppercase mb-4 bg-emerald-500/5 p-2.5 rounded border border-emerald-500/10">
                <History className="w-4.5 h-4.5" />
                <span>MongoDB: inventory_logs Collection Feed</span>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {dbLogs.length > 0 ? (
                  dbLogs.map((log) => (
                    <div
                      key={log._id}
                      className="relative flex items-center justify-between p-3 rounded-xl border border-emerald-500/10 bg-cyber-bg/30 text-xs leading-normal"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 shrink-0">
                          <Wrench className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-gray-300 font-medium">
                            <span className="font-semibold text-emerald-400">{log.action}</span> - Item {log.itemId} at Location {log.locationId}
                          </p>
                          <span className="text-[10px] text-gray-500 block">Quantity delta: {log.quantityChanged} units</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-gray-400 font-mono block">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-gray-500 font-mono block mt-0.5">Operator: {log.user || "System"}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500 text-xs">
                    No database logs fetched.
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default Inventory;
