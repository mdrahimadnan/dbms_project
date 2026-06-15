import React, { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import { ShoppingBag, Trash2, Plus, Minus, CreditCard, Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkedOutSuccess, setCheckedOutSuccess] = useState(false);
  
  // Promo code mock
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promo.toUpperCase() === "AUDZ20") {
      setDiscount(cartTotal * 0.2);
      toast.success("Promo Code Verified: 20% discount applied!", {
        style: {
          background: "#180f33",
          color: "#10b981",
        }
      });
    } else {
      toast.error("Promo code invalid or expired.", {
        style: {
          background: "#180f33",
          color: "#f43f5e",
        }
      });
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setCheckingOut(true);
    
    // Simulate encryption and blockchain validation
    setTimeout(async () => {
      try {
        const orderData = {
          customerName: user?.name || "Nova Operative",
          customerEmail: user?.email || "user@inventory.com",
          items: cartItems.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount: cartTotal - discount,
        };
        
        await orderService.create(orderData);
        clearCart();
        setCheckedOutSuccess(true);
        toast.success("Transaction Compiled & Signed in blockchain Ledger.");
      } catch (err) {
        toast.error("Handshake failed: " + err.message);
      } finally {
        setCheckingOut(false);
      }
    }, 2500);
  };

  const finalTotal = cartTotal - discount;

  if (checkedOutSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-6 shadow-neon-green">
          <CheckCircle2 className="w-10 h-10 animate-bounce" />
        </div>
        
        <h1 className="font-display font-black text-2xl text-white tracking-widest uppercase">
          Transaction Synced
        </h1>
        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
          Order registered in Spring Boot inventory ledger. You can inspect delivery and packaging logs from the Orders menu.
        </p>

        <div className="mt-6 flex space-x-3 w-full">
          <Link to="/user/orders" className="flex-1">
            <Button variant="cyan" className="w-full py-2.5 text-xs">
              Trace Shipment
            </Button>
          </Link>
          <Link to="/user/products" className="flex-1">
            <Button variant="glass" className="w-full py-2.5 text-xs">
              Storefront
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
          Checkout Terminal
        </h1>
        <p className="text-xs text-gray-400">
          Verify selected hardware arrays, enter discount codes, and compile ledger transactions.
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center border border-purple-500/10 max-w-lg mx-auto">
          <ShoppingBag className="w-16 h-16 text-purple-500/40 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-semibold text-white">Your Cart is empty</h3>
          <p className="text-xs text-gray-400 mt-1 mb-6">No hardware arrays selected for checkout compilation.</p>
          <Link to="/user/products">
            <Button variant="primary" size="sm">
              Add Products
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* List of Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <Card title="Acquisition List" glowColor="purple">
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-purple-500/10 rounded-xl bg-cyber-bg/30 gap-4"
                  >
                    <div className="flex items-center space-x-3.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-cover rounded-lg border border-white/5"
                      />
                      <div>
                        <h4 className="text-xs font-semibold text-white">{item.name}</h4>
                        <span className="text-[10px] text-cyan-400 font-mono mt-0.5 block">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2.5 bg-white/5 p-1 rounded-lg border border-white/5">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-white font-mono">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-bold text-white font-mono text-xs w-16 text-right">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Checkout Info Cards */}
          <div className="space-y-6">
            {/* Promo Code card */}
            <Card title="Promotional Codes" glowColor="cyan">
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Code (e.g. AUDZ20)"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  className="flex-1 bg-cyber-bg/50 border border-purple-500/20 text-xs text-white rounded-lg px-3 focus:border-purple-500/50 focus:outline-none"
                />
                <Button type="submit" variant="cyan" size="sm" className="px-3.5">
                  Verify
                </Button>
              </form>
            </Card>

            {/* Total summary Card */}
            <Card title="Invoice Compilation" glowColor="purple">
              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>Gross Subtotal</span>
                  <span className="font-mono">${cartTotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>Discount Vector (20%)</span>
                    <span className="font-mono">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400">
                  <span>Ledger Tax</span>
                  <span className="font-mono text-emerald-400">Exempted</span>
                </div>
                
                <div className="flex justify-between text-sm font-bold text-white border-t border-white/5 pt-3">
                  <span>Net Ledger Charge</span>
                  <span className="text-purple-400 font-mono">${finalTotal.toFixed(2)}</span>
                </div>

                <div className="flex items-center space-x-1.5 text-[10px] text-cyan-400 bg-cyan-500/5 p-2.5 rounded border border-cyan-500/10 mt-2 justify-center">
                  <Lock className="w-3.5 h-3.5" />
                  <span>SHA-256 SSL Encrypted Terminal Gateway</span>
                </div>

                <Button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  variant="primary"
                  className="w-full mt-4 py-3 shadow-neon-purple"
                >
                  {checkingOut ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Signing ledger transaction...
                    </span>
                  ) : (
                    <>
                      Sign & Execute Invoice
                      <CreditCard className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
