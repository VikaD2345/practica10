import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.avatar}>{user.first_name[0]}{user.last_name?.[0] || ""}</div>
        <h2 style={styles.name}>{user.first_name} {user.last_name}</h2>
        <p style={styles.email}>{user.email}</p>
        <hr style={styles.divider} />
        <div style={styles.info}>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>ID пользователя</span>
            <code style={styles.code}>{user.id}</code>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Имя</span>
            <span>{user.first_name}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Фамилия</span>
            <span>{user.last_name}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Email</span>
            <span>{user.email}</span>
          </div>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Выйти из аккаунта</button>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 },
  card: { background: "white", borderRadius: 20, padding: "48px 40px", width: 420, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", textAlign: "center" },
  avatar: { width: 80, height: 80, background: "#1a1a2e", color: "white", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700, margin: "0 auto 16px" },
  name: { fontSize: 24, fontWeight: 700, color: "#1a1a2e", margin: "0 0 6px" },
  email: { color: "#888", marginBottom: 24 },
  divider: { border: "none", borderTop: "1px solid #f0f0f0", margin: "0 0 24px" },
  info: { textAlign: "left", marginBottom: 28 },
  infoRow: { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f5f5f5", fontSize: 15, color: "#444" },
  infoLabel: { color: "#aaa", fontWeight: 600 },
  code: { background: "#f5f5f5", padding: "2px 6px", borderRadius: 4, fontSize: 12 },
  logoutBtn: { background: "#fee", color: "#c00", border: "none", padding: "12px 32px", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 15, width: "100%" },
};
