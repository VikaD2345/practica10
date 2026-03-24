import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Ошибка входа");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>💻 Вход в аккаунт</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Email</label>
          <input
            name="email" type="email" value={form.email}
            onChange={handleChange} style={styles.input}
            placeholder="you@email.com" required
          />
          <label style={styles.label}>Пароль</label>
          <input
            name="password" type="password" value={form.password}
            onChange={handleChange} style={styles.input}
            placeholder="••••••••" required
          />
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Входим..." : "Войти"}
          </button>
        </form>
        <p style={styles.footer}>
          Нет аккаунта? <Link to="/register" style={styles.linkAccent}>Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center" },
  card: { background: "white", borderRadius: 16, padding: "40px 48px", width: 400, boxShadow: "0 4px 24px rgba(0,0,0,0.1)" },
  title: { textAlign: "center", marginBottom: 24, color: "#1a1a2e", fontSize: 24 },
  error: { background: "#fee", color: "#c00", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 14 },
  label: { display: "block", marginBottom: 6, color: "#555", fontWeight: 600, fontSize: 14 },
  input: { width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 15, marginBottom: 18, boxSizing: "border-box" },
  btn: { width: "100%", padding: "12px", background: "#1a1a2e", color: "white", border: "none", borderRadius: 8, fontSize: 16, fontWeight: 600, cursor: "pointer" },
  footer: { textAlign: "center", marginTop: 20, color: "#888", fontSize: 14 },
  linkAccent: { color: "#4fc3f7", fontWeight: 600 },
};
