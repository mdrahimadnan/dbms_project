import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Context Providers
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

// Layout Wrappers
import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Admin Dashboard Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminInventory from "./pages/admin/Inventory";
import AdminOrders from "./pages/admin/Orders";
import AdminUsers from "./pages/admin/Users";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminSettings from "./pages/admin/Settings";

// User E-Commerce Pages
import UserHome from "./pages/user/Home";
import UserProducts from "./pages/user/Products";
import UserCart from "./pages/user/Cart";
import UserOrders from "./pages/user/Orders";
import UserProfile from "./pages/user/Profile";

// Route Guard for Administrators
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) return null; // Wait for auth recovery checks
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== "ADMIN") {
    return <Navigate to="/user/home" replace />;
  }
  
  return <AdminLayout>{children}</AdminLayout>;
};

// Route Guard for Regular Customers
const UserRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) return null;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== "USER") {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  return <UserLayout>{children}</UserLayout>;
};

// Route Guard for Public Guests (Login / Signup)
const PublicRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) return null;
  
  if (isAuthenticated) {
    if (user?.role === "ADMIN") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/user/home" replace />;
  }
  
  return <AuthLayout>{children}</AuthLayout>;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* Redirect root to login */}
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Public Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />

              {/* Admin Gateways */}
              <Route
                path="/admin/dashboard"
                element={<AdminRoute><AdminDashboard /></AdminRoute>}
              />
              <Route
                path="/admin/products"
                element={<AdminRoute><AdminProducts /></AdminRoute>}
              />
              <Route
                path="/admin/inventory"
                element={<AdminRoute><AdminInventory /></AdminRoute>}
              />
              <Route
                path="/admin/orders"
                element={<AdminRoute><AdminOrders /></AdminRoute>}
              />
              <Route
                path="/admin/users"
                element={<AdminRoute><AdminUsers /></AdminRoute>}
              />
              <Route
                path="/admin/analytics"
                element={<AdminRoute><AdminAnalytics /></AdminRoute>}
              />
              <Route
                path="/admin/settings"
                element={<AdminRoute><AdminSettings /></AdminRoute>}
              />

              {/* User Gateways */}
              <Route
                path="/user/home"
                element={<UserRoute><UserHome /></UserRoute>}
              />
              <Route
                path="/user/products"
                element={<UserRoute><UserProducts /></UserRoute>}
              />
              <Route
                path="/user/cart"
                element={<UserRoute><UserCart /></UserRoute>}
              />
              <Route
                path="/user/orders"
                element={<UserRoute><UserOrders /></UserRoute>}
              />
              <Route
                path="/user/profile"
                element={<UserRoute><UserProfile /></UserRoute>}
              />

              {/* Wildcard Fallback redirection */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
          
          {/* React Hot Toast popup component */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "rgba(10, 6, 30, 0.95)",
                border: "1px solid rgba(123, 97, 255, 0.2)",
                color: "#fff",
                fontSize: "12px",
                fontFamily: "Inter, sans-serif",
                borderRadius: "12px",
                boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
              },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
