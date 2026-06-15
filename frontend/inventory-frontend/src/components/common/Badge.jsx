import React from "react";

const Badge = ({
  type = "default", // role, stock, order
  value,
  className = ""
}) => {
  const getBadgeStyles = () => {
    const val = String(value).toUpperCase();

    // 1. Role Badges
    if (type === "role") {
      if (val === "ADMIN") {
        return "bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.1)]";
      }
      return "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]";
    }

    // 2. Stock Health Badges
    if (type === "stock") {
      const stockNum = parseInt(value, 10);
      if (stockNum === 0) {
        return "bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.15)]"; // Out of Stock
      }
      if (stockNum < 10) {
        return "bg-rose-500/10 text-rose-400 border-rose-500/20"; // Low Stock
      }
      if (stockNum < 30) {
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"; // Medium Stock
      }
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"; // Healthy Stock
    }

    // 3. Order Status Badges
    if (type === "order") {
      switch (val) {
        case "PENDING":
          return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
        case "PROCESSING":
          return "bg-blue-500/10 text-blue-400 border-blue-500/20";
        case "SHIPPED":
          return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
        case "DELIVERED":
          return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]";
        case "CANCELLED":
          return "bg-rose-500/10 text-rose-400 border-rose-500/20";
        default:
          return "bg-gray-500/10 text-gray-400 border-gray-500/20";
      }
    }

    // Default Fallback
    return "bg-gray-500/10 text-gray-400 border-white/5";
  };

  const getBadgeLabel = () => {
    if (type === "stock") {
      const stockNum = parseInt(value, 10);
      if (stockNum === 0) return "Out of stock";
      if (stockNum < 10) return `Low Stock (${stockNum})`;
      if (stockNum < 30) return `Medium Stock (${stockNum})`;
      return `Healthy (${stockNum})`;
    }
    return value;
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyles()} ${className}`}
    >
      {getBadgeLabel()}
    </span>
  );
};

export default Badge;
