import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { productService, inventoryService } from "../../services/api";
import { useCart } from "../../context/CartContext";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import QuickViewModal from "../../components/user/QuickViewModal";
import { CardSkeleton } from "../../components/common/Loading";
import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  Eye,
  X,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "react-hot-toast";

const Products = () => {
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter conditions
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Quick view triggers
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  // Suggestions state
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [semanticResults, setSemanticResults] = useState([]);
  const [semanticLoading, setSemanticLoading] = useState(false);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const data = await productService.getAll();
        setProducts(data);
      } catch (err) {
        toast.error("Failed to load catalog database: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearch(q);
  }, [searchParams]);

  // Trigger semantic search when a textual query is provided
  useEffect(() => {
    let mounted = true;
    const doSemantic = async () => {
      if (!search || search.trim().length < 2) {
        setSemanticResults([]);
        setSemanticLoading(false);
        return;
      }
      setSemanticLoading(true);
      try {
        const resp = await inventoryService.semanticSearch(search.trim());
        if (!mounted) return;
        setSemanticResults(resp.results || []);
      } catch (err) {
        console.warn("Semantic search failed:", err.message || err);
        setSemanticResults([]);
      } finally {
        if (mounted) setSemanticLoading(false);
      }
    };

    const t = setTimeout(doSemantic, 300);
    return () => {
      mounted = false;
      clearTimeout(t);
    };
  }, [search]);

  // Handle Search Suggestions
  useEffect(() => {
    if (!search.trim()) {
      setSearchSuggestions([]);
      return;
    }
    const filtered = products
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
      .slice(0, 4)
      .map((p) => p.name);
    setSearchSuggestions(filtered);
  }, [search, products]);

  const handleQuickView = (p) => {
    setSelectedProduct(p);
    setQuickViewOpen(true);
  };

  // Categories list extraction
  const categories = ["Processors", "Wearables", "Robotics", "Input Devices", "Tablets", "Monitors"];

  // Filter calculations
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category ? p.category === category : true;
    const matchesPrice = p.price <= maxPrice;
    const matchesStock = onlyAvailable ? p.stock > 0 : true;

    return matchesSearch && matchesCategory && matchesPrice && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            Hardware Catalog
          </h1>
          <p className="text-xs text-gray-400">
            Query quantum modules, wear visors, cybernetic gears, and order items.
          </p>
        </div>

        <Button
          variant="glass"
          size="sm"
          onClick={() => setSidebarOpen(true)}
          icon={SlidersHorizontal}
          className="lg:hidden"
        >
          Filters
        </Button>
      </div>

      {/* Main split dashboard (filter column + product grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Side Filter Panel (Desktop) */}
        <aside className="hidden lg:block glass-panel rounded-xl p-5 border border-purple-500/10 space-y-6 sticky top-24">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <span className="font-display font-semibold text-xs text-white uppercase tracking-wider">
              Filter Parameters
            </span>
          </div>

          {/* Category selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-purple-400 uppercase font-display tracking-wide pl-1">
              Category Sector
            </label>
            <div className="space-y-1">
              <button
                onClick={() => setCategory("")}
                className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors ${category === "" ? "bg-purple-500/10 text-white font-semibold" : "text-gray-400 hover:text-white"
                  }`}
              >
                All Sectors
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors ${category === c ? "bg-purple-500/10 text-white font-semibold" : "text-gray-400 hover:text-white"
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Price slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="text-[10px] font-bold text-purple-400 uppercase font-display tracking-wide pl-1">
                Max Price
              </label>
              <span className="font-mono text-white font-semibold">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="100"
              max="3000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full accent-purple-500 bg-white/5 h-1 rounded-lg"
            />
          </div>

          {/* Stock availability */}
          <div className="pt-2">
            <label className="flex items-center space-x-2.5 text-xs text-gray-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 rounded border-purple-500/30 text-purple-600 bg-cyber-bg focus:ring-purple-500/50"
              />
              <span>In-Stock Hardware Only</span>
            </label>
          </div>
        </aside>

        {/* Right Side Catalog Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Live Search suggestions */}
          <div className="relative">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Query database name or specification logs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:border-purple-500/50 focus:shadow-[0_0_15px_rgba(123,97,255,0.1)]"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>

            {searchSuggestions.length > 0 && (
              <div className="absolute left-0 mt-1 w-full glass-panel border border-purple-500/20 rounded-xl shadow-2xl p-2 bg-cyber-bg/95 z-20 space-y-1 text-xs">
                {searchSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearch(s);
                      setSearchSuggestions([]);
                    }}
                    className="w-full text-left p-2 hover:bg-white/5 text-gray-300 hover:text-white rounded-lg transition-colors truncate font-semibold"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Low-stock banner */}
          {products && products.filter(p => p.stock > 0 && p.stock < 5).length > 0 && (
            <div className="glass-panel rounded-xl p-3 border border-rose-500/20 mb-3">
              <p className="text-sm font-semibold text-rose-400">Low stock alert:</p>
              <p className="text-xs text-gray-300">Some items are below the restock threshold (less than 5 units). Check "Quick View" to replenish or record usage.</p>
            </div>
          )}

          {/* Semantic Results (when present) */}
          {semanticResults && semanticResults.length > 0 && (
            <div className="glass-panel rounded-xl p-4 border border-indigo-500/10 mb-4">
              <h4 className="text-xs font-semibold text-indigo-300 mb-2">Semantic Search Results</h4>
              <div className="flex gap-3 overflow-x-auto py-1">
                {semanticLoading ? (
                  <div className="text-xs text-gray-400">Searching semantic index...</div>
                ) : semanticResults.map((r) => (
                  <button key={r.itemId} className="min-w-[220px] p-3 bg-cyber-bg/60 rounded-lg border border-indigo-500/10 text-left" onClick={() => {
                    // Build a temporary product-like object for quick view
                    const matched = products.find(p => p.id === r.itemId || p.name === r.name);
                    const prod = matched || { id: r.itemId, name: r.name, description: r.detailedDescription || r.name, price: 0, stock: r.quantity || 0, image: "", category: r.category };
                    setSelectedProduct(prod);
                    setQuickViewOpen(true);
                  }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-white truncate">{r.name}</div>
                        <div className="text-[11px] text-gray-400 truncate">{r.category} • {r.detailedDescription?.slice(0,80)}</div>
                      </div>
                      <div className="text-xs text-cyan-300 font-mono">{r.similarity}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grid Products */}
          {loading ? (
            <CardSkeleton count={6} />
          ) : filteredProducts.length === 0 ? (
            <div className="glass-panel rounded-xl p-10 text-center border border-purple-500/10">
              <SlidersHorizontal className="w-12 h-12 text-purple-500/40 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">No items returned</h3>
              <p className="text-xs text-gray-400 mt-1">Ledger search query parameters yielded empty indexes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <Card
                  key={p.id}
                  glowColor="purple"
                  className="flex flex-col justify-between h-full group"
                  headerActions={<Badge type="stock" value={p.stock} />}
                >
                  <div className="relative rounded-lg overflow-hidden border border-white/5 mb-4 aspect-video">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-purple-400 font-bold border border-purple-500/25">
                      {p.category}
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-white truncate">{p.name}</h3>
                  <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 h-8 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
                    <span className="font-display font-bold text-base text-cyan-400 font-mono">
                      ${p.price.toFixed(2)}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleQuickView(p)}
                        className="p-2 rounded bg-purple-500/10 hover:bg-purple-600 text-purple-400 hover:text-white transition-colors"
                        title="Quick View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => addToCart(p)}
                        disabled={p.stock <= 0}
                        className="p-2 rounded bg-cyan-500/10 hover:bg-cyan-600 text-cyan-400 hover:text-white transition-colors disabled:opacity-30"
                        title="Add to Cart"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter slider modal */}
      <div isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} title="Filter Configurations" size="sm">
        <div className="space-y-6">
          {/* Category selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-purple-400 uppercase font-display tracking-wide pl-1">
              Category Sector
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-cyber-bg/85 border border-purple-500/20 text-white text-xs rounded-lg p-3"
            >
              <option value="">All Sectors</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Price slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="text-[10px] font-bold text-purple-400 uppercase font-display tracking-wide pl-1">
                Max Price
              </label>
              <span className="font-mono text-white font-semibold">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="100"
              max="3000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full accent-purple-500 bg-white/5 h-1 rounded-lg"
            />
          </div>

          {/* Stock availability */}
          <div className="pt-2">
            <label className="flex items-center space-x-2.5 text-xs text-gray-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 rounded border-purple-500/30 text-purple-600 bg-cyber-bg focus:ring-purple-500/50"
              />
              <span>In-Stock Hardware Only</span>
            </label>
          </div>

          <div className="flex justify-end pt-4">
            <Button variant="primary" size="sm" onClick={() => setSidebarOpen(false)}>
              Apply Config
            </Button>
          </div>
        </div>
      </div>

      {/* Quick view modal */}
      <QuickViewModal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        product={selectedProduct}
      />
    </div>
  );
};

export default Products;
