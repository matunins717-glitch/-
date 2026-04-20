require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initDb } = require("./db/database");
const { checkAuth, checkAdmin } = require("./middleware/auth");

const authRoutes = require("./api/auth");
const itemRoutes = require("./api/items");
const cartRoutes = require("./api/cart");
const orderRoutes = require("./api/orders");
const reviewRoutes = require("./api/reviews");
const adminRoutes = require("./api/admin");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/cart", checkAuth, cartRoutes);
app.use("/api/orders", checkAuth, orderRoutes);
app.use("/api/admin", checkAuth, checkAdmin, adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Внутренняя ошибка сервера" });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend started on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database init error:", error);
    process.exit(1);
  });
