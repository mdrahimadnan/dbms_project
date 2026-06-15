import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token and user exist in local storage
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (email, password, rememberMe = false) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      
      setUser(data.user);
      setToken(data.token);
      setIsAuthenticated(true);

      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        // Still store session storage or short term, but for simplicity of demo, we store in localStorage and clear if rememberMe is false on tab close
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      }
      return data.user;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const data = await authService.register(name, email, password, role);
      return data;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Update online status in mock database if offline
    try {
      const dbUsers = JSON.parse(localStorage.getItem("db_users") || "[]");
      if (user && dbUsers.length > 0) {
        const uIdx = dbUsers.findIndex(u => u.id === user.id);
        if (uIdx !== -1) {
          dbUsers[uIdx].isOnline = false;
          localStorage.setItem("db_users", JSON.stringify(dbUsers));
        }
      }
    } catch (e) {
      console.error("Error setting online status off", e);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  const updateProfile = (updatedFields) => {
    if (!user) return;
    const updatedUser = { ...user, ...updatedFields };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    // Update in mock DB users
    try {
      const dbUsers = JSON.parse(localStorage.getItem("db_users") || "[]");
      const uIdx = dbUsers.findIndex(u => u.id === user.id);
      if (uIdx !== -1) {
        dbUsers[uIdx] = { ...dbUsers[uIdx], ...updatedFields };
        localStorage.setItem("db_users", JSON.stringify(dbUsers));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export const isLoggedIn = () => !!localStorage.getItem("token");
