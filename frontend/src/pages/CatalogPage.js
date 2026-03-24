import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { productsApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function CatalogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", category: "", description: "", price: "" });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    productsApi.getAll()
      .then((res) => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить ноутбук?")) return;
    try {
      await productsApi.remove(id);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || "Ошибка удаления");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      const res = await productsApi.create({ ...form, price: Number(form.price) });
      setProducts([...products, res.data]);
      setForm({ title: "", category: "", description: "", price: "" });
      setShowForm(false);
    } catch (err) {
      setFormError(err.response?.data?.error || "Ошибка создания");
    }
  };

  const categories = [...new Set(products.map((p) => p.category))];

  if (loading) return <div style={styles.center}>Загрузка каталога...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Каталог ноутбуков</h1>
          <p style={styles.subtitle}>{products.length} моделей в наличии</p>
        </div>
        {user && (
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? "✕ Отмена" : "+ Добавить ноутбук"}
          </button>
        )}
      </div>

      {/* Форма добавления */}
      {showForm && user && (
        <div style={styles.formCard}>
          <h3 style={{ marginBottom: 16 }}>Новый ноутбук</h3>
          {formError && <div style={styles.error}>{formError}</div>}
          <form onSubmit={handleCreate} style={styles.form}>
            <input
              placeholder="Название (напр. Apple MacBook Air M3)"
              value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              style={styles.input} required
            />
            <input
              placeholder="Категория (напр. Apple, Игровые, Бизнес)"
              value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              style={styles.input} required
            />
            <textarea
              placeholder="Описание характеристик"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ ...styles.input, height: 80, resize: "vertical" }} required
            />
            <input
              type="number" placeholder="Цена в рублях"
              value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              style={styles.input} required min={1}
            />
            <button type="submit" style={styles.submitBtn}>Добавить</button>
          </form>
        </div>
      )}

      {/* Сетка товаров */}
      <div style={styles.grid}>
        {products.map((product) => (
          <div key={product.id} style={styles.card}>
            <div style={styles.badge}>{product.category}</div>
            <h3 style={styles.productTitle}>{product.title}</h3>
            <p style={styles.desc}>{product.description}</p>
            <div style={styles.cardFooter}>
              <span style={styles.price}>{product.price.toLocaleString("ru-RU")} ₽</span>
              <div style={styles.actions}>
                {user ? (
                  <>
                    <button
                      style={styles.viewBtn}
                      onClick={() => navigate(`/products/${product.id}`)}
                    >Подробнее</button>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(product.id)}>🗑</button>
                  </>
                ) : (
                  <Link to="/login" style={styles.loginHint}>Войдите для подробностей</Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 1100, margin: "0 auto", padding: "32px 24px" },
  center: { textAlign: "center", marginTop: 80, fontSize: 18, color: "#888" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 },
  title: { fontSize: 32, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  subtitle: { color: "#888", marginTop: 6 },
  addBtn: { background: "#1a1a2e", color: "white", border: "none", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 },
  formCard: { background: "white", borderRadius: 16, padding: 28, marginBottom: 32, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  error: { background: "#fee", color: "#c00", padding: "10px 14px", borderRadius: 8, marginBottom: 8, fontSize: 14 },
  input: { padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 15, width: "100%", boxSizing: "border-box" },
  submitBtn: { background: "#4fc3f7", color: "white", border: "none", padding: "11px", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 15 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 24 },
  card: { background: "white", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column" },
  badge: { display: "inline-block", background: "#e8f4fd", color: "#1a6fa0", padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, marginBottom: 12, alignSelf: "flex-start" },
  productTitle: { fontSize: 17, fontWeight: 700, color: "#1a1a2e", margin: "0 0 10px" },
  desc: { color: "#666", fontSize: 14, lineHeight: 1.6, flex: 1, marginBottom: 16 },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" },
  price: { fontSize: 20, fontWeight: 700, color: "#1a1a2e" },
  actions: { display: "flex", gap: 8, alignItems: "center" },
  viewBtn: { background: "#1a1a2e", color: "white", border: "none", padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  deleteBtn: { background: "#fee", border: "none", padding: "8px 10px", borderRadius: 8, cursor: "pointer", fontSize: 16 },
  loginHint: { color: "#4fc3f7", fontSize: 13, textDecoration: "none" },
};
