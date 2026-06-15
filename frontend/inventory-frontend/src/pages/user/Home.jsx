import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import QuickViewModal from "../../components/user/QuickViewModal";
import { CardSkeleton } from "../../components/common/Loading";
import { useCart } from "../../context/CartContext";
import { Sparkles, Eye, ShoppingCart, Flame, ShieldAlert, Cpu } from "lucide-react";
import { motion } from "framer-motion";

const Home = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick view state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  useEffect(() => {
    const fetchHomeProducts = async () => {
      try {
        const data = await productService.getAll();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeProducts();
  }, []);

  const handleQuickView = (p) => {
    setSelectedProduct(p);
    setQuickViewOpen(true);
  };

  // Recommendations: products with healthy stock
  const featured = products.slice(0, 3);
  const trending = products.slice(3, 6);

  return (
    <div className="space-y-8">
      {/* High-Tech Promo Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden glass-panel border border-purple-500/20 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-purple-950/40 via-cyber-bg to-cyan-950/40 shadow-2xl">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(123,97,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(123,97,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
        
        <div className="space-y-4 max-w-lg z-10 text-center md:text-left">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 text-[10px] font-bold text-purple-400 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
            <span>AI recommendation active</span>
          </span>
          <h1 className="font-display font-black text-3xl md:text-5xl text-white tracking-wider leading-none uppercase">
            UPGRADE YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400">HARDWARE</span>
          </h1>
          <p className="text-xs text-gray-400 leading-relaxed">
            Acquire next-generation quantum processors, holographic visors, and high-tactility mechanical interfaces. Sync with secure ledger checkout.
          </p>
          <div className="pt-2">
            <Link to="/user/products">
              <Button variant="cyan" size="md">
                Browse Full Catalog
              </Button>
            </Link>
          </div>
        </div>

        {/* Floating animated visual graphic */}
        <div className="relative w-48 h-48 z-10 shrink-0 hidden md:block">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="w-full h-full rounded-full border border-dashed border-cyan-500/30 flex items-center justify-center p-6 shadow-neon-cyan shadow-[0_0_30px_rgba(6,182,212,0.05)]"
          >
            <div className="w-full h-full rounded-full border border-purple-500/30 animate-pulse-slow flex items-center justify-center">
              <Cpu className="w-16 h-16 text-purple-400 animate-bounce-slow" />
            </div>
          </motion.div>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <>
          {/* Featured Sections */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              <h2 className="font-display font-bold text-lg text-white tracking-widest uppercase">
                Featured Hardware Nodes
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((p) => (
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
                    <span className="font-display font-bold text-base text-cyan-400">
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
          </div>

          {/* Trending Sections */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
              <h2 className="font-display font-bold text-lg text-white tracking-widest uppercase">
                Trending Telemetries
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.map((p) => (
                <Card
                  key={p.id}
                  glowColor="cyan"
                  className="flex flex-col justify-between h-full group"
                  headerActions={<Badge type="stock" value={p.stock} />}
                >
                  <div className="relative rounded-lg overflow-hidden border border-white/5 mb-4 aspect-video">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-cyan-400 font-bold border border-cyan-500/25">
                      {p.category}
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-white truncate">{p.name}</h3>
                  <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 h-8 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
                    <span className="font-display font-bold text-base text-cyan-400">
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
          </div>
        </>
      )}

      {/* Quick view modal rendering */}
      <QuickViewModal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        product={selectedProduct}
      />
    </div>
  );
};

export default Home;
