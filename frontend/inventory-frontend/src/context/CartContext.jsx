import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const stored = localStorage.getItem("cart");
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      
      // Stock boundary checks
      const availableStock = product.stock;
      if (availableStock <= 0) {
        toast.error("Item is out of stock!", {
          style: {
            background: "#180f33",
            color: "#ff5b5b",
            border: "1px solid rgba(255, 91, 91, 0.2)",
          }
        });
        return prevItems;
      }

      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > availableStock) {
          toast.error(`Only ${availableStock} units available in stock.`, {
            style: {
              background: "#180f33",
              color: "#f59e0b",
              border: "1px solid rgba(245, 158, 11, 0.2)",
            }
          });
          return prevItems.map((item) =>
            item.id === product.id ? { ...item, quantity: availableStock } : item
          );
        }
        
        toast.success(`Updated ${product.name} quantity to ${nextQty} in cart`, {
          style: {
            background: "#180f33",
            color: "#06b6d4",
            border: "1px solid rgba(6, 182, 212, 0.2)",
          }
        });
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }

      if (quantity > availableStock) {
        toast.error(`Only ${availableStock} units available in stock.`, {
          style: {
            background: "#180f33",
            color: "#f59e0b",
            border: "1px solid rgba(245, 158, 11, 0.2)",
          }
        });
        quantity = availableStock;
      }

      toast.success(`Added ${product.name} to cart`, {
        style: {
          background: "#180f33",
          color: "#10b981",
          border: "1px solid rgba(16, 185, 129, 0.2)",
        }
      });
      return [...prevItems, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    toast.error("Item removed from cart", {
      style: {
        background: "#180f33",
        color: "#f43f5e",
        border: "1px solid rgba(244, 63, 94, 0.2)",
      }
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          if (quantity > item.stock) {
            toast.error(`Only ${item.stock} items in stock`, {
              style: {
                background: "#180f33",
                color: "#f59e0b",
                border: "1px solid rgba(245, 158, 11, 0.2)",
              }
            });
            return { ...item, quantity: item.stock };
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
