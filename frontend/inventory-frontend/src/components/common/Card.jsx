import React from "react";
import { motion } from "framer-motion";
import { hoverScale } from "../../animations/variants";

const Card = ({
  children,
  title,
  subtitle,
  icon: Icon,
  headerActions,
  className = "",
  glowColor = "purple", // purple, cyan, green, rose, none
  interactive = false,
}) => {
  const getGlowBorder = () => {
    switch (glowColor) {
      case "purple":
        return "hover:border-purple-500/40 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]";
      case "cyan":
        return "hover:border-cyan-500/40 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]";
      case "green":
        return "hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]";
      case "rose":
        return "hover:border-rose-500/40 hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]";
      default:
        return "hover:border-purple-500/25";
    }
  };

  const CardWrapper = interactive ? motion.div : "div";
  const wrapperProps = interactive ? hoverScale : {};

  return (
    <CardWrapper
      {...wrapperProps}
      className={`glass-panel rounded-xl p-5 transition-all duration-300 ${
        interactive ? "cursor-pointer" : ""
      } ${getGlowBorder()} ${className}`}
    >
      {/* Card Header */}
      {(title || Icon || headerActions) && (
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
          <div className="flex items-center space-x-3">
            {Icon && (
              <div className={`p-2 rounded-lg ${
                glowColor === "cyan" ? "bg-cyan-500/10 text-cyan-400" :
                glowColor === "green" ? "bg-emerald-500/10 text-emerald-400" :
                glowColor === "rose" ? "bg-rose-500/10 text-rose-400" :
                "bg-purple-500/10 text-purple-400"
              }`}>
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              {title && <h3 className="font-semibold text-lg text-white font-display tracking-wide">{title}</h3>}
              {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {headerActions && <div>{headerActions}</div>}
        </div>
      )}
      
      {/* Card Body */}
      <div className="text-gray-200">{children}</div>
    </CardWrapper>
  );
};

export default Card;
