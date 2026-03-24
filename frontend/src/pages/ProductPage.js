import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    productsApi.getById(id)
      .then((res) => {
        setProduct(res.data);
        setForm(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 401) navigate("/login");
        else setError("Ноутбук не найден");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await productsApi.update(id, { ...form, price: Number(form.price) });
      setProduct(res.data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Ошибка обновления");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Удалить этот ноутбук?")) return;
    try {
      await productsApi.remove(id);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Ошибка удаления");
    }
  };

  if (loading) return <div style={styles.center}>Загрузка...</div>;
  if (error && !product) return <div style={styles.center}>{error}</div>;

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate("/")}>← Назад в каталог</button>

      <div style={styles.card}>
        {error && <div style={styles.error}>{error}</div>}

        {editing ? (
          <form onSubmit={handleUpdate}>
            <h2 style={styles.editTitle}>Редактирование</h2>
            <label style={styles.label}>Название</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={styles.input} required />
            <label style={styles.label}>Категория</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={styles.input} required />
            <label style={styles.label}>Описание</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ ...styles.input, height: 100, resize: "vertical" }} required />
            <label style={styles.label}>Цена (₽)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={styles.input} required min={1} />
            <div style={styles.formBtns}>
              <button type="submit" style={styles.saveBtn}>💾 Сохранить</button>
              <button type="button" style={styles.cancelBtn} onClick={() => setEditing(false)}>Отмена</button>
            </div>
          </form>
        ) : (
          <>
            <div style={styles.badge}>{product.category}</div>
            <h1 style={styles.title}>{product.title}</h1>
            <p style={styles.price}>{product.price.toLocaleString("ru-RU")} ₽</p>
            <hr style={styles.divider} />
            <h3 style={styles.specTitle}>Описание</h3>
            <p style={styles.desc}>{product.description}</p>
            <hr style={styles.divider} />
            <div style={styles.meta}>
              <span style={styles.idLabel}>ID товара: <code style={styles.code}>{product.id}</code></span>
            </div>
            {user && (
              <div style={styles.btns}>
                <button style={styles.editBtn} onClick={() => setEditing(true)}>✏️ Редактировать</button>
                <button style={styles.deleteBtn} onClick={handleDelete}>🗑 Удалить</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 760, margin: "0 auto", padding: "32px 24px" },
  center: { textAlign: "center", marginTop: 80, fontSize: 18, color: "#888" },
  backBtn: { background: "none", border: "none", color: "#4fc3f7", fontSize: 15, cursor: "pointer", marginBottom: 24, padding: 0, fontWeight: 600 },
  card: { background: "white", borderRadius: 20, padding: 40, boxShadow: "0 4px 24px rgba(0,0,0,0.1)" },
  error: { background: "#fee", color: "#c00", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 14 },
  badge: { display: "inline-block", background: "#e8f4fd", color: "#1a6fa0", padding: "5px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: 700, color: "#1a1a2e", margin: "0 0 12px" },
  price: { fontSize: 32, fontWeight: 700, color: "#4fc3f7", margin: "0 0 24px" },
  divider: { border: "none", borderTop: "1px solid #f0f0f0", margin: "20px 0" },
  specTitle: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", marginBottom: 10 },
  desc: { color: "#555", lineHeight: 1.7, fontSize: 15 },
  meta: { marginTop: 8 },
  idLabel: { color: "#aaa", fontSize: 13 },
  code: { background: "#f5f5f5", padding: "2px 6px", borderRadius: 4 },
  btns: { display: "flex", gap: 12, marginTop: 28 },
  editBtn: { background: "#1a1a2e", color: "white", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 },
  deleteBtn: { background: "#fee", color: "#c00", border: "none", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 },
  editTitle: { fontSize: 22, fontWeight: 700, color: "#1a1a2e", marginBottom: 20 },
  label: { display: "block", marginBottom: 6, color: "#555", fontWeight: 600, fontSize: 14 },
  input: { width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 15, marginBottom: 16, boxSizing: "border-box" },
  formBtns: { display: "flex", gap: 12, marginTop: 8 },
  saveBtn: { background: "#4fc3f7", color: "white", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 },
  cancelBtn: { background: "#f5f5f5", color: "#555", border: "none", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 },
};
