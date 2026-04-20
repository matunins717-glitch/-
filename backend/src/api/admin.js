const express = require("express");
const { all, get, run } = require("../db/database");

const router = express.Router();

router.get("/users", async (_req, res) => {
  try {
    const users = await all(
      `SELECT id, email, name, phone, role, is_blocked as isBlocked, created_at as createdAt
       FROM users
       ORDER BY created_at DESC`
    );
    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки пользователей" });
  }
});

router.patch("/users/:id", async (req, res) => {
  try {
    const { role, isBlocked } = req.body;
    const current = await get("SELECT id FROM users WHERE id = ?", [req.params.id]);
    if (!current) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }
    await run("UPDATE users SET role = COALESCE(?, role), is_blocked = ? WHERE id = ?", [
      role || null,
      isBlocked ? 1 : 0,
      req.params.id
    ]);
    return res.json({ message: "Пользователь обновлен" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка обновления пользователя" });
  }
});

router.get("/orders", async (_req, res) => {
  try {
    const orders = await all(
      `SELECT
        o.id,
        o.user_id as userId,
        o.total_amount as totalAmount,
        o.status,
        o.created_at as createdAt,
        u.email,
        u.name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки заказов" });
  }
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await run("UPDATE orders SET status = ? WHERE id = ?", [
      status || "new",
      req.params.id
    ]);
    return res.json({ message: "Статус заказа обновлен" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка обновления заказа" });
  }
});

router.get("/items", async (_req, res) => {
  try {
    const items = await all(
      `SELECT
        id,
        name,
        type,
        price_per_shift as pricePerShift,
        short_description as shortDescription,
        full_description as fullDescription,
        specs,
        image_url as imageUrl
       FROM items
       ORDER BY id DESC`
    );
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки техники" });
  }
});

router.post("/items", async (req, res) => {
  try {
    const {
      name,
      type,
      pricePerShift,
      shortDescription,
      fullDescription,
      specs,
      imageUrl
    } = req.body;
    if (!name || !type || !pricePerShift || !shortDescription || !fullDescription) {
      return res.status(400).json({ message: "Заполните обязательные поля" });
    }
    await run(
      `INSERT INTO items
        (name, type, price_per_shift, short_description, full_description, specs, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        type,
        Number(pricePerShift),
        shortDescription,
        fullDescription,
        specs || "",
        imageUrl || "https://placehold.co/600x400?text=SpecTech"
      ]
    );
    return res.status(201).json({ message: "Техника добавлена" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка добавления техники" });
  }
});

router.put("/items/:id", async (req, res) => {
  try {
    const {
      name,
      type,
      pricePerShift,
      shortDescription,
      fullDescription,
      specs,
      imageUrl
    } = req.body;
    await run(
      `UPDATE items
       SET name = ?, type = ?, price_per_shift = ?, short_description = ?, full_description = ?, specs = ?, image_url = ?
       WHERE id = ?`,
      [
        name,
        type,
        Number(pricePerShift),
        shortDescription,
        fullDescription,
        specs || "",
        imageUrl || "https://placehold.co/600x400?text=SpecTech",
        req.params.id
      ]
    );
    return res.json({ message: "Техника обновлена" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка обновления техники" });
  }
});

router.delete("/items/:id", async (req, res) => {
  try {
    await run("DELETE FROM items WHERE id = ?", [req.params.id]);
    return res.json({ message: "Техника удалена" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка удаления техники" });
  }
});

router.get("/reviews", async (_req, res) => {
  try {
    const reviews = await all(
      `SELECT
        r.id,
        r.rating,
        r.text,
        r.created_at as createdAt,
        u.name as userName,
        i.name as itemName
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       JOIN items i ON i.id = r.item_id
       ORDER BY r.created_at DESC`
    );
    return res.json({ reviews });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки отзывов" });
  }
});

router.delete("/reviews/:id", async (req, res) => {
  try {
    await run("DELETE FROM reviews WHERE id = ?", [req.params.id]);
    return res.json({ message: "Отзыв удален" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка удаления отзыва" });
  }
});

module.exports = router;
