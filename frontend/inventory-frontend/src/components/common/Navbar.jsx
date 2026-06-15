import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  Sun,
  Moon,
  Bell,
  Search,
  ShoppingCart,
  Mic,
  Sparkles,
  LogOut,
  ChevronDown,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";

const Navbar = ({ toggleSidebar, onCartToggle }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);

  // Mock notifications
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Low stock alert: Holographic Neural HUD (3 left)", type: "warning", unread: true },
    { id: 2, text: "New order ORD-3819 received from Neo Fletcher", type: "info", unread: true },
    { id: 3, text: "System database backup complete", type: "success", unread: false },
  ]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleVoiceSearch = () => {
    setVoiceActive(true);
    setTimeout(() => {
      setVoiceActive(false);
      setSearchQuery("Quantum Processor");
    }, 2000);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (user?.role === "ADMIN") {
      navigate(`/admin/products?search=${searchQuery}`);
    } else {
      navigate(`/user/products?search=${searchQuery}`);
    }
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 glass-panel border-b border-purple-500/10 bg-cyber-bg/70 backdrop-blur-md">
      {/* Search Bar / Menu button */}
      <div className="flex items-center space-x-4 flex-1">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Futuristic Search */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex relative max-w-md w-full">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Query database (e.g. Quantum)..."
              className="w-full bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-xl pl-10 pr-10 py-2.5 transition-all duration-300 focus:border-purple-500/50 focus:shadow-[0_0_15px_rgba(123,97,255,0.15)]"
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            
            {/* Mock Voice Search */}
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 transition-all duration-300 ${
                voiceActive 
                  ? "bg-red-500 text-white animate-pulse" 
                  : "text-gray-400 hover:text-white hover:bg-white/10"
              }`}
              title="Voice Search"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>
          
          {/* Futuristic recommendation badge */}
          <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-purple-500 to-cyan-500 text-[8px] font-bold text-white px-1.5 py-0.5 rounded-full flex items-center space-x-1 shadow-md">
            <Sparkles className="w-2.5 h-2.5 animate-spin-slow" />
            <span>AI</span>
          </span>
        </form>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-4">
        {/* Shopping Cart (User Only) */}
        {user?.role === "USER" && (
          <button
            onClick={onCartToggle}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors relative"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-cyan-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-cyber-bg animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        )}

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          title="Toggle System Environment"
        >
          {theme === "dark" ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500 shadow-neon-purple" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-purple-500/25 rounded-xl shadow-2xl p-4 bg-cyber-bg/95 z-50">
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <span className="font-display font-semibold text-xs tracking-wider text-white">System Feed</span>
                {notifications.length > 0 && (
                  <button 
                    onClick={() => setNotifications([])}
                    className="text-[10px] text-purple-400 hover:text-purple-300"
                  >
                    Clear Feed
                  </button>
                )}
              </div>
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-xs">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2 rounded-lg text-xs leading-relaxed border transition-colors ${
                        n.unread ? "bg-purple-500/5 border-purple-500/20" : "bg-white/5 border-white/5 text-gray-400"
                      }`}
                    >
                      <div className="flex items-start space-x-2">
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                          n.type === "warning" ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" :
                          n.type === "success" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                          "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                        }`} />
                        <p className="flex-1">{n.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-white/5 transition-all duration-300"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500 to-cyan-500 flex items-center justify-center font-display font-semibold text-white text-xs">
              {user?.name?.substring(0, 2).toUpperCase() || "AP"}
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-48 glass-panel border border-purple-500/20 rounded-xl shadow-2xl overflow-hidden bg-cyber-bg/95 z-50">
              <div className="p-3 border-b border-white/5">
                <p className="text-xs font-semibold text-white">{user?.name}</p>
                <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
              </div>
              <div className="p-1.5 space-y-1">
                <Link
                  to={user?.role === "ADMIN" ? "/admin/settings" : "/user/profile"}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4 mr-2 text-purple-400" />
                  Account Config
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-3 py-2 text-xs text-rose-400 hover:text-white hover:bg-rose-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Close Terminal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
