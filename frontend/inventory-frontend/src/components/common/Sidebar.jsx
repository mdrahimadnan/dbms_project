import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Home,
  User,
  LogOut,
  Sparkles,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const adminMenu = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", path: "/admin/products", icon: Package },
    { name: "Inventory", path: "/admin/inventory", icon: Boxes },
    { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  const userMenu = [
    { name: "Home", path: "/user/home", icon: Home },
    { name: "Products", path: "/user/products", icon: Package },
    { name: "Orders", path: "/user/orders", icon: ShoppingCart },
    { name: "Profile", path: "/user/profile", icon: User },
  ];

  const menuItems = user?.role === "ADMIN" ? adminMenu : userMenu;

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen transition-transform duration-300 glass-panel border-r border-purple-500/20 bg-cyber-bg/95 flex flex-col justify-between w-64 ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div>
        {/* Brand Logo Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <Link to="/" className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 shadow-neon-purple">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <span className="font-display font-black text-[11px] text-white tracking-wider block uppercase">
                AUDZ AI INVENTORY
              </span>
              <span className="text-[9px] font-semibold text-cyan-400 tracking-widest block -mt-0.5 font-display">
                AND STORE
              </span>
            </div>
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 lg:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 space-y-1">
          <div className="text-[10px] font-bold text-purple-400/60 uppercase tracking-widest pl-3 mb-2 font-display">
            System Menu
          </div>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`group flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 relative ${
                  isActive
                    ? "text-white bg-purple-500/10 border-l-2 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.05)]"
                    : "text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
                }`}
              >
                <item.icon
                  className={`w-5 h-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${
                    isActive ? "text-purple-400" : "text-gray-400 group-hover:text-purple-400"
                  }`}
                />
                <span className="tracking-wide">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute right-2 w-1.5 h-1.5 rounded-full bg-purple-500 shadow-neon-purple"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile Block */}
      <div className="p-4 border-t border-white/5 bg-cyber-bg/50">
        <div className="flex items-center space-x-3 mb-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 p-0.5 shadow-md">
              <div className="w-full h-full rounded-lg bg-cyber-bg flex items-center justify-center text-sm font-bold text-white font-display">
                {user?.name?.substring(0, 2).toUpperCase() || "AP"}
              </div>
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-cyber-bg" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || "AUDZ Operator"}</p>
            <span className="text-[10px] font-bold text-cyan-400 uppercase font-display tracking-widest">
              {user?.role || "USER"}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center px-4 py-2 text-xs font-semibold text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-600 rounded-lg transition-all duration-300 border border-rose-500/20"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Terminate Session
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
