import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="header">
      <div className="container navbar">
        <Link to="/" className="logo">
          Газпроект Сервис Автоматики
        </Link>
        <nav className="navLinks">
          <NavLink to="/" className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            Главная
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
          >
            О нас
          </NavLink>
          <NavLink
            to="/catalog"
            className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
          >
            Каталог
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
          >
            Корзина <span className="countBadge">{items.length}</span>
          </NavLink>
          {user ? (
            <>
              <NavLink
                to="/profile"
                className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
              >
                Кабинет
              </NavLink>
              {user.role === "admin" && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
                >
                  Админ
                </NavLink>
              )}
              <button className="btnSecondary" onClick={onLogout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
              >
                Вход
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
              >
                Регистрация
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
