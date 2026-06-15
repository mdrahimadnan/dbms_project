import React from "react";

export const LoadingSpinner = ({ size = "md", className = "" }) => {
  const sizeClasses = {
    sm: "w-6 h-6 border-2",
    md: "w-10 h-10 border-3",
    lg: "w-16 h-16 border-4",
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        {/* Outer glowing ring */}
        <div className={`rounded-full border-purple-500/10 border-t-purple-500 animate-spin ${sizeClasses[size]}`} />
        {/* Inner reverse rotating ring */}
        <div className={`absolute top-0 left-0 rounded-full border-cyan-500/5 border-b-cyan-400 animate-spin-slow ${sizeClasses[size]}`} style={{ animationDirection: "reverse" }} />
      </div>
      <span className="mt-3 text-xs tracking-widest text-purple-400 font-display uppercase animate-pulse-slow">
        Synchronizing...
      </span>
    </div>
  );
};

export const CardSkeleton = ({ count = 3, className = "" }) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-panel rounded-xl p-5 border border-purple-500/10 space-y-4">
          <div className="shimmer h-40 w-full rounded-lg" />
          <div className="shimmer h-6 w-3/4 rounded" />
          <div className="shimmer h-4 w-1/2 rounded" />
          <div className="flex justify-between items-center pt-2">
            <div className="shimmer h-8 w-1/4 rounded" />
            <div className="shimmer h-8 w-1/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4, className = "" }) => {
  return (
    <div className={`glass-panel rounded-xl p-5 border border-purple-500/10 space-y-4 overflow-hidden ${className}`}>
      <div className="flex justify-between items-center pb-2 border-b border-white/5">
        <div className="shimmer h-8 w-1/4 rounded" />
        <div className="shimmer h-8 w-1/6 rounded" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex space-x-4 items-center">
            {Array.from({ length: cols }).map((_, j) => (
              <div key={j} className={`shimmer h-5 rounded ${j === 0 ? "w-1/4" : "w-1/5"}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
