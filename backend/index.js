const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { nanoid } = require("nanoid");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3001;

// ─── Секреты и настройки токенов ───────────────────────────────────────────
const ACCESS_SECRET = "laptop_shop_access_secret_2025";
const REFRESH_SECRET = "laptop_shop_refresh_secret_2025";
const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "7d";

// ─── Хранилища данных (in-memory) ──────────────────────────────────────────
// { id, email, first_name, last_name, passwordHash }
let users = [];

// { id, title, category, description, price }
let products = [
  {
    id: nanoid(),
    title: "Apple MacBook Air M2",
    category: "Apple",
    description: "13.6\" дисплей, чип M2, 8 ГБ RAM, 256 ГБ SSD. Тонкий и лёгкий ноутбук для работы.",
    price: 119990,
  },
  {
    id: nanoid(),
    title: "ASUS ROG Strix G15",
    category: "Игровые",
    description: "15.6\" 144Hz, AMD Ryzen 9, RTX 3070, 16 ГБ RAM, 512 ГБ SSD. Топовый игровой ноутбук.",
    price: 139990,
  },
  {
    id: nanoid(),
    title: "Lenovo ThinkPad X1 Carbon",
    category: "Бизнес",
    description: "14\" IPS, Intel Core i7, 16 ГБ RAM, 512 ГБ SSD. Легендарный бизнес-ноутбук.",
    price: 124990,
  },
  {
    id: nanoid(),
    title: "Dell XPS 15",
    category: "Мультимедиа",
    description: "15.6\" OLED 3.5K, Intel Core i9, 32 ГБ RAM, 1 ТБ SSD. Для творческих задач.",
    price: 179990,
  },
  {
    id: nanoid(),
    title: "Acer Aspire 5",
    category: "Бюджетные",
    description: "15.6\" FHD, AMD Ryzen 5, 8 ГБ RAM, 512 ГБ SSD. Отличное соотношение цены и качества.",
    price: 54990,
  },
];

// Хранилище refresh-токенов
const refreshTokens = new Set();

// ─── Функции генерации токенов ──────────────────────────────────────────────
function generateAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, first_name: user.first_name },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, first_name: user.first_name },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );
}

// ─── Middleware ─────────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }

  try {
    const payload = jwt.verify(token, ACCESS_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ─── AUTH ROUTES ────────────────────────────────────────────────────────────

// POST /api/auth/register
app.post("/api/auth/register", async (req, res) => {
  const { email, first_name, last_name, password } = req.body;

  if (!email || !first_name || !last_name || !password) {
    return res.status(400).json({ error: "email, first_name, last_name and password are required" });
  }

  const exists = users.some((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ error: "User with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: nanoid(),
    email,
    first_name,
    last_name,
    passwordHash,
  };
  users.push(user);

  res.status(201).json({ id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name });
});

// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokens.add(refreshToken);

  res.json({ accessToken, refreshToken });
});

// POST /api/auth/refresh
app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ error: "refreshToken is required" });
  }

  if (!refreshTokens.has(refreshToken)) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  try {
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = users.find((u) => u.id === payload.sub);

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Ротация токенов
    refreshTokens.delete(refreshToken);
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    refreshTokens.add(newRefreshToken);

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }
});

// GET /api/auth/me — защищённый маршрут
app.get("/api/auth/me", authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.user.sub);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name });
});

// ─── PRODUCTS ROUTES ────────────────────────────────────────────────────────

// GET /api/products — публичный
app.get("/api/products", (req, res) => {
  res.json(products);
});

// GET /api/products/:id — защищённый
app.get("/api/products/:id", authMiddleware, (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(product);
});

// POST /api/products — защищённый
app.post("/api/products", authMiddleware, (req, res) => {
  const { title, category, description, price } = req.body;

  if (!title || !category || !description || price === undefined) {
    return res.status(400).json({ error: "title, category, description and price are required" });
  }

  const product = {
    id: nanoid(),
    title,
    category,
    description,
    price: Number(price),
  };
  products.push(product);

  res.status(201).json(product);
});

// PUT /api/products/:id — защищённый
app.put("/api/products/:id", authMiddleware, (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const { title, category, description, price } = req.body;
  products[index] = {
    ...products[index],
    ...(title && { title }),
    ...(category && { category }),
    ...(description && { description }),
    ...(price !== undefined && { price: Number(price) }),
  };

  res.json(products[index]);
});

// DELETE /api/products/:id — защищённый
app.delete("/api/products/:id", authMiddleware, (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products.splice(index, 1);
  res.status(204).send();
});

// ─── Запуск ─────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
  console.log(`📦 Маршруты:`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   POST /api/auth/refresh`);
  console.log(`   GET  /api/auth/me        [защищён]`);
  console.log(`   GET  /api/products`);
  console.log(`   GET  /api/products/:id   [защищён]`);
  console.log(`   POST /api/products       [защищён]`);
  console.log(`   PUT  /api/products/:id   [защищён]`);
  console.log(`   DELETE /api/products/:id [защищён]`);
});
