import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const Input = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
  error,
  icon: Icon,
  required = false,
  className = "",
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className={`relative mb-5 ${className}`}>
      {/* Label (standard dark label or floating if preferred. We'll do a neat floating label) */}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
        
        <input
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`w-full bg-cyber-bg/80 border text-white text-sm rounded-lg block p-3 transition-all duration-200 ${
            Icon ? "pl-11" : "pl-3.5"
          } ${isPassword ? "pr-11" : "pr-3.5"} ${
            error
              ? "border-rose-500/50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20"
              : isFocused
              ? "border-purple-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
              : "border-purple-500/20 hover:border-purple-500/40"
          }`}
          placeholder={placeholder || " "}
          {...props}
        />

        {label && (
          <label
            className={`absolute text-sm duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-cyber-bg px-2 text-purple-400 peer-focus:px-2 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 ${
              Icon ? "left-9" : "left-3"
            }`}
          >
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors focus:outline-none"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-xs text-rose-400 font-semibold tracking-wide pl-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
