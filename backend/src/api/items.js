const express = require("express");
const { all, get } = require("../db/database");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 6);
    const type = req.query.type;
    const offset = (page - 1) * limit;

    const where = type ? "WHERE type = ?" : "";
    const params = type ? [type] : [];

    const totalRow = await get(`SELECT COUNT(*) as total FROM items ${where}`, params);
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
      ${where}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.json({
      items,
      pagination: {
        page,
        limit,
        total: totalRow?.total || 0,
        totalPages: Math.ceil((totalRow?.total || 0) / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки каталога" });
  }
});

router.get("/popular", async (_req, res) => {
  try {
    const items = await all(
      `SELECT
        id,
        name,
        type,
        price_per_shift as pricePerShift,
        short_description as shortDescription,
        image_url as imageUrl
      FROM items
      ORDER BY created_at DESC
      LIMIT 6`
    );
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки популярных позиций" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await get(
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
      WHERE id = ?`,
      [req.params.id]
    );
    if (!item) {
      return res.status(404).json({ message: "Техника не найдена" });
    }
    return res.json({ item });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки карточки" });
  }
});

module.exports = router;
