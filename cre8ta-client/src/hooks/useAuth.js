import { useState, useEffect, useCallback } from "react";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("cre8ta_current_user");
    localStorage.removeItem("cre8ta_applied_campaigns");
    setUser(null);
    setToken(null);
    window.location.href = "/login";
  }, []);

  const checkAuth = useCallback(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("cre8ta_current_user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
      setToken(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = (userData, accessToken) => {
    localStorage.setItem("token", accessToken);
    localStorage.setItem("cre8ta_current_user", JSON.stringify(userData));
    setUser(userData);
    setToken(accessToken);
  };

  const updateUser = (updatedUserData) => {
    localStorage.setItem("cre8ta_current_user", JSON.stringify(updatedUserData));
    setUser(updatedUserData);
  };

  return {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!token,
    role: user?.role
  };
};