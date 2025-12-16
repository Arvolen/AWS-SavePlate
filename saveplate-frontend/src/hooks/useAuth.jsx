/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect, useContext } from "react";
import { authService } from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // ----------------------------------------------------
  // 1. Load user if token exists
  // ----------------------------------------------------
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      console.log("🔑 Token found in localStorage. Fetching user...");
      fetchUser();
    } else {
      console.log("ℹ️ No token found. User not logged in.");
      setIsLoading(false);
    }
  }, []);

  // ----------------------------------------------------
  // 2. Fetch current logged-in user
  // ----------------------------------------------------
  const fetchUser = async () => {
    try {
      const response = await authService.getUserDetails();
      setUser(response.data);
      console.log("✅ User fetched successfully:", response.data);
    } catch (error) {
      console.error("❌ Failed to fetch user details:", error);
      localStorage.removeItem("auth_token");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------------------
  // 3. Login
  // ----------------------------------------------------
  const login = async (username, password) => {
    try {
      console.log("🔐 Attempting login for:", username);
      const response = await authService.login(username, password);
      const token = response.data.token;

      if (!token) throw new Error("No token returned from server.");

      localStorage.setItem("auth_token", token);
      console.log("✅ Login successful. Token stored.");

      await fetchUser();
      return true;
    } catch (error) {
      console.error(
        "❌ Login failed:",
        error.response ? error.response.data : error.message
      );
      throw error;
    }
  };

  // ----------------------------------------------------
  // 4. Logout
  // ----------------------------------------------------
  const logout = async () => {
    try {
      console.log("🚪 Logging out user...");
      await authService.logout();
      console.log("✅ Logout successful from server.");
    } catch {
      console.warn("⚠️ Server logout failed — clearing local token anyway.");
    } finally {
      localStorage.removeItem("auth_token");
      setUser(null);
      console.log("🧹 Local user data cleared.");
    }
  };

  // ----------------------------------------------------
  // 5. Register
  // ----------------------------------------------------
  const register = async (userData) => {
    try {
      console.log("📝 Registering new user with data:", userData);
      const response = await authService.register(userData);
      console.log("✅ Registration successful:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ Registration failed:",
        error.response ? error.response.data : error.message
      );
      throw error;
    }
  };

  // ----------------------------------------------------
  // 6. Update Profile
  // ----------------------------------------------------
  const updateProfile = async (profileData) => {
    try {
      console.log("✏️ Updating profile with data:", profileData);
      const response = await authService.updateProfile(profileData);
      console.log("✅ Profile updated successfully:", response.data);

      // Refresh local user data
      await fetchUser();
      return response.data;
    } catch (error) {
      console.error(
        "❌ Failed to update profile:",
        error.response ? error.response.data : error.message
      );
      throw error;
    }
  };

  // ----------------------------------------------------
  // 7. Context Value
  // ----------------------------------------------------
  const value = {
    user,
    isLoading,
    login,
    logout,
    register,
    updateProfile,
    refreshUser: fetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

// ----------------------------------------------------
// Hook for accessing auth context
// ----------------------------------------------------
export const useAuth = () => useContext(AuthContext);
