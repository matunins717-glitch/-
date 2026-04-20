import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function PrivateRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container page">Загрузка...</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
