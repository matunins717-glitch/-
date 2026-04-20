import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  deleteMyReview,
  fetchMe,
  fetchMyReviews,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myReviews, setMyReviews] = useState([]);

  const loadMe = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setUser(null);
        return;
      }
      const { data } = await fetchMe();
      setUser(data.user);
    } catch (_e) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMe();
  }, []);

  const login = async (payload) => {
    const { data } = await loginUser(payload);
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await registerUser(payload);
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      await logoutUser(refreshToken);
    } catch (_e) {
      // ignored
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setMyReviews([]);
  };

  const saveProfile = async (payload) => {
    const { data } = await updateProfile(payload);
    setUser(data.user);
  };

  const loadMyReviews = async () => {
    const { data } = await fetchMyReviews();
    setMyReviews(data.reviews || []);
  };

  const removeMyReview = async (reviewId) => {
    await deleteMyReview(reviewId);
    await loadMyReviews();
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      saveProfile,
      loadMyReviews,
      myReviews,
      removeMyReview,
      setLoading
    }),
    [user, loading, myReviews]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
