import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, CheckCircle2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderService } from "../../services/api";
import { toast } from "react-hot-toast";

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkedOutSuccess, setCheckedOutSuccess] = useState(false);

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setCheckingOut(true);
    
    // Simulate payment / transaction checks
    setTimeout(async () => {
      try {
        const orderData = {
          customerName: user?.name || "Anonymous Guest",
          customerEmail: user?.email || "anonymous@guest.com",
          items: cartItems.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount: cartTotal,
        };
        
        await orderService.create(orderData);
        clearCart();
        setCheckedOutSuccess(true);
      } catch (err) {
        toast.error("Failed to place order: " + err.message);
      } finally {
        setCheckingOut(false);
      }
    }, 2000);
  };

  const closeAndReset = () => {
    onClose();
    // Wait for drawer to close before resetting success state
    setTimeout(() => {
      setCheckedOutSuccess(false);
    }, 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAndReset}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          {/* Sliding Panel */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="w-screen max-w-md glass-panel border-l border-purple-500/20 bg-cyber-bg/95 shadow-2xl p-6 flex flex-col h-full"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <div className="flex items-center space-x-2.5">
                  <ShoppingBag className="w-5 h-5 text-purple-400" />
                  <span className="font-display font-semibold text-lg text-white">Your Cart</span>
                </div>
                <button
                  onClick={closeAndReset}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto pr-1">
                {checkedOutSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center h-full text-center p-6"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-4 shadow-neon-green"
                    >
                      <CheckCircle2 className="w-9 h-9" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-white font-display">System Authorized</h3>
                    <p className="text-sm text-gray-400 mt-2 max-w-xs">
                      Order successfully registered in the inventory ledger. You can trace its shipment status on the Orders page.
                    </p>
                    <button
                      onClick={closeAndReset}
                      className="mt-6 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg font-bold text-sm tracking-wider shadow-neon-green"
                    >
                      Continue Shopping
                    </button>
                  </motion.div>
                ) : cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <ShoppingBag className="w-12 h-12 stroke-[1.5] mb-4 text-purple-500/40" />
                    <p className="text-sm">Shopping cart is empty.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center space-x-4 p-3 rounded-lg border border-purple-500/10 bg-white/5"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg border border-white/5"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-white truncate">{item.name}</h4>
                          <span className="text-xs text-cyan-400 font-semibold">${item.price.toFixed(2)}</span>
                          
                          {/* Quantity control */}
                          <div className="flex items-center space-x-2.5 mt-2">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs text-white font-mono">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer pricing info */}
              {!checkedOutSuccess && cartItems.length > 0 && (
                <div className="border-t border-white/5 pt-4 mt-4 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Shipping (Subsidized)</span>
                      <span className="text-emerald-400 font-semibold">Free</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-white border-t border-white/5 pt-2">
                      <span>Total Invoice</span>
                      <span className="text-purple-400">${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={checkingOut}
                    className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold tracking-wider text-sm shadow-neon-purple disabled:opacity-50"
                  >
                    {checkingOut ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Encrypting Order...
                      </span>
                    ) : (
                      <>
                        Checkout Ledger
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
