import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>💻 LaptopShop</Link>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Каталог</Link>
        {user ? (
          <>
            <Link to="/profile" style={styles.link}>👤 {user.first_name}</Link>
            <button onClick={handleLogout} style={styles.btn}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Войти</Link>
            <Link to="/register" style={styles.linkAccent}>Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 32px",
    background: "#1a1a2e",
    color: "white",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  brand: {
    fontSize: 22,
    fontWeight: 700,
    color: "#4fc3f7",
    textDecoration: "none",
  },
  links: { display: "flex", gap: 20, alignItems: "center" },
  link: { color: "#ccc", textDecoration: "none", fontSize: 15 },
  linkAccent: {
    color: "white",
    background: "#4fc3f7",
    padding: "7px 16px",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 14,
  },
  btn: {
    background: "transparent",
    border: "1px solid #555",
    color: "#ccc",
    padding: "7px 14px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
  },
};
