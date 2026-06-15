import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import CartDrawer from "../components/user/CartDrawer";

const UserLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleCart = () => {
    setCartOpen(!cartOpen);
  };

  return (
    <div className="min-h-screen bg-cyber-bg flex text-gray-100 overflow-x-hidden">
      {/* Sidebar navigation panel */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main dashboard body */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Header navigation controls */}
        <Navbar toggleSidebar={toggleSidebar} onCartToggle={toggleCart} />

        {/* Content container */}
        <main className="flex-1 p-6 md:p-8 max-w-[1600px] w-full mx-auto animate-fade-in">
          {children || <Outlet />}
        </main>
      </div>

      {/* Slide-out cart drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};

export default UserLayout;
