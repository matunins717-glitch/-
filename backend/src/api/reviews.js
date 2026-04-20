const express = require("express");
const { all, get, run } = require("../db/database");
const { checkAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/:itemId", async (req, res) => {
  try {
    const reviews = await all(
      `SELECT
        r.id,
        r.user_id as userId,
        r.item_id as itemId,
        r.rating,
        r.text,
        r.created_at as createdAt,
        u.name as userName
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.item_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.itemId]
    );
    return res.json({ reviews });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки отзывов" });
  }
});

router.post("/:itemId", checkAuth, async (req, res) => {
  try {
    const { text, rating } = req.body;
    if (!text || !rating) {
      return res.status(400).json({ message: "Текст и рейтинг обязательны" });
    }

    const item = await get("SELECT id FROM items WHERE id = ?", [req.params.itemId]);
    if (!item) {
      return res.status(404).json({ message: "Товар не найден" });
    }

    await run(
      "INSERT INTO reviews (user_id, item_id, text, rating) VALUES (?, ?, ?, ?)",
      [req.user.id, req.params.itemId, text, Number(rating)]
    );

    return res.status(201).json({ message: "Отзыв сохранен" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка добавления отзыва" });
  }
});

module.exports = router;
