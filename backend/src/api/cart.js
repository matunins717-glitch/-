const express = require("express");
const { all, get, run } = require("../db/database");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const items = await all(
      `SELECT
        c.item_id as itemId,
        c.quantity,
        i.name,
        i.price_per_shift as pricePerShift,
        i.image_url as imageUrl
      FROM cart_items c
      JOIN items i ON i.id = c.item_id
      WHERE c.user_id = ?
      ORDER BY c.id DESC`,
      [req.user.id]
    );
    const total = items.reduce(
      (sum, item) => sum + item.pricePerShift * item.quantity,
      0
    );
    return res.json({ items, total });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки корзины" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    if (!itemId) {
      return res.status(400).json({ message: "itemId обязателен" });
    }
    const item = await get("SELECT id FROM items WHERE id = ?", [itemId]);
    if (!item) {
      return res.status(404).json({ message: "Техника не найдена" });
    }

    const qty = Number(quantity || 1);
    await run(
      `INSERT INTO cart_items (user_id, item_id, quantity)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id, item_id)
       DO UPDATE SET quantity = quantity + excluded.quantity`,
      [req.user.id, itemId, qty]
    );

    return res.status(201).json({ message: "Товар добавлен в корзину" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка добавления в корзину" });
  }
});

router.put("/:itemId", async (req, res) => {
  try {
    const quantity = Number(req.body.quantity || 1);
    if (quantity <= 0) {
      await run("DELETE FROM cart_items WHERE user_id = ? AND item_id = ?", [
        req.user.id,
        req.params.itemId
      ]);
      return res.json({ message: "Товар удален из корзины" });
    }

    await run(
      "UPDATE cart_items SET quantity = ? WHERE user_id = ? AND item_id = ?",
      [quantity, req.user.id, req.params.itemId]
    );
    return res.json({ message: "Количество обновлено" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка обновления корзины" });
  }
});

router.delete("/:itemId", async (req, res) => {
  try {
    await run("DELETE FROM cart_items WHERE user_id = ? AND item_id = ?", [
      req.user.id,
      req.params.itemId
    ]);
    return res.json({ message: "Товар удален" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка удаления товара" });
  }
});

router.delete("/", async (req, res) => {
  try {
    await run("DELETE FROM cart_items WHERE user_id = ?", [req.user.id]);
    return res.json({ message: "Корзина очищена" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка очистки корзины" });
  }
});

module.exports = router;
