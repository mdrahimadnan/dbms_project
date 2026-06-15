import React from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { buttonHover } from "../../animations/variants";

const Button = ({
  children,
  onClick,
  type = "button",
  variant = "primary", // primary, cyan, glass, red, green
  size = "md", // sm, md, lg
  className = "",
  loading = false,
  disabled = false,
  icon: Icon,
}) => {
  const baseStyles = "relative inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden";
  
  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs tracking-wider",
    md: "px-5 py-2.5 text-sm tracking-wider",
    lg: "px-7 py-3 text-base tracking-widest uppercase",
  };

  const variantStyles = {
    primary: "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-neon-purple border border-purple-500/30",
    cyan: "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-neon-cyan border border-cyan-500/30",
    glass: "glass-panel text-white hover:bg-white/10 border-white/10 hover:border-purple-500/40",
    red: "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-neon-pink border border-red-500/30",
    green: "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-neon-green border border-emerald-500/30",
  };

  // Color variables for framer motion glows
  const glowColors = {
    primary: "rgba(168, 85, 247, 0.6)",
    cyan: "rgba(6, 182, 212, 0.6)",
    glass: "rgba(123, 97, 255, 0.4)",
    red: "rgba(244, 63, 94, 0.6)",
    green: "rgba(16, 185, 129, 0.6)",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ 
        scale: 1.02, 
        boxShadow: `0 0 18px ${glowColors[variant]}` 
      }}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {/* Glare effect */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:animate-[shimmer_1.5s_infinite] transition-transform duration-1000" />
      
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 mr-2" />}
          {children}
        </>
      )}
    </motion.button>
  );
};

export default Button;
