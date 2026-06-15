import React, { useState } from "react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Badge from "../common/Badge";
import { ShoppingCart, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { inventoryService, productService } from "../../services/api";
import { toast } from "react-hot-toast";

const QuickViewModal = ({ isOpen, onClose, product }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adjustQty, setAdjustQty] = useState(1);
  const [localStock, setLocalStock] = useState(product ? product.stock : 0);

  if (!product) return null;

  // keep localStock synced when product prop changes
  React.useEffect(() => {
    setLocalStock(product ? product.stock : 0);
  }, [product]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product.name} size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side Gallery */}
        <div className="relative rounded-xl overflow-hidden border border-purple-500/10 bg-cyber-bg/50 aspect-square flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3">
            <Badge type="stock" value={localStock} />
          </div>
        </div>

        {/* Right Side Info */}
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2.5 py-1 rounded border border-purple-500/10">
                {product.category}
              </span>
              <span className="text-lg font-black font-display text-cyan-400">
                ${product.price.toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed font-medium">
              {product.description}
            </p>

            <div className="p-3.5 rounded-lg border border-purple-500/10 bg-cyber-bg/40 text-[11px] text-gray-400 space-y-2">
              <p className="font-semibold text-white">Mainframe Specifications:</p>
              <div className="grid grid-cols-2 gap-1.5 font-mono">
                <div>• Architecture: Quantum Entangled</div>
                <div>• Interface: Neural Sync</div>
                <div>• Efficiency: 99.98%</div>
                <div>• Lifecycle: Indefinite</div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            {/* Quantity Selector */}
            {localStock > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Select Units:</span>
                <div className="flex items-center space-x-3 bg-white/5 border border-white/5 p-1 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="px-2.5 py-1 rounded bg-cyber-bg text-white disabled:opacity-30"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold font-mono text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="px-2.5 py-1 rounded bg-cyber-bg text-white disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Inventory actions: record usage / replenish */}
            <div className="pt-3 space-y-2">
              <div className="flex items-center space-x-2">
                <input type="number" min="1" value={adjustQty} onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value || 1)))} className="w-24 p-2 rounded bg-cyber-bg/60 text-white text-sm border border-white/5" />
                <Button variant="glass" size="sm" onClick={async () => {
                  // Record usage
                  try {
                    await inventoryService.use(product.id, 1, adjustQty);
                    // Update local and persistent product stock
                    const newStock = Math.max(0, (localStock || 0) - adjustQty);
                    await productService.update(product.id, { stock: newStock });
                    setLocalStock(newStock);
                    toast.success(`Recorded usage of ${adjustQty} units`);
                  } catch (err) {
                    toast.error(`Failed to record usage: ${err.message || err}`);
                  }
                }}>Use Units</Button>

                <Button variant="primary" size="sm" onClick={async () => {
                  try {
                    await inventoryService.replenish(product.id, 1, adjustQty);
                    const newStock = (localStock || 0) + adjustQty;
                    await productService.update(product.id, { stock: newStock });
                    setLocalStock(newStock);
                    toast.success(`Replenished ${adjustQty} units`);
                  } catch (err) {
                    toast.error(`Failed to replenish: ${err.message || err}`);
                  }
                }}>Replenish</Button>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex space-x-3">
              <Button
                variant={product.stock > 0 ? "primary" : "glass"}
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-3 text-xs tracking-wider"
                icon={ShoppingCart}
              >
                {product.stock > 0 ? "Add to Cart Drawer" : "Out of stock"}
              </Button>
              <Button
                variant="glass"
                size="sm"
                onClick={() => toast.success("Added to neural wishlist!")}
              >
                <Heart className="w-4 h-4 text-rose-500" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default QuickViewModal;
