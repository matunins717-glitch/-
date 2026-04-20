const express = require("express");
const { all, get, run } = require("../db/database");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const cartItems = await all(
      `SELECT c.item_id as itemId, c.quantity, i.price_per_shift as pricePerShift
       FROM cart_items c
       JOIN items i ON i.id = c.item_id
       WHERE c.user_id = ?`,
      [req.user.id]
    );
    if (!cartItems.length) {
      return res.status(400).json({ message: "Корзина пуста" });
    }

    const totalAmount = cartItems.reduce(
      (sum, i) => sum + i.pricePerShift * i.quantity,
      0
    );
    const order = await run(
      "INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, 'new')",
      [req.user.id, totalAmount]
    );

    for (const item of cartItems) {
      await run(
        "INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)",
        [order.lastID, item.itemId, item.quantity, item.pricePerShift]
      );
    }
    await run("DELETE FROM cart_items WHERE user_id = ?", [req.user.id]);

    return res.status(201).json({
      message: "Заказ успешно оформлен",
      orderId: order.lastID
    });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка оформления заказа" });
  }
});

router.get("/my", async (req, res) => {
  try {
    const orders = await all(
      `SELECT
        id,
        status,
        total_amount as totalAmount,
        created_at as createdAt
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC`,
      [req.user.id]
    );

    const detailed = [];
    for (const order of orders) {
      const items = await all(
        `SELECT
          oi.item_id as itemId,
          i.name,
          oi.quantity,
          oi.price
        FROM order_items oi
        JOIN items i ON i.id = oi.item_id
        WHERE oi.order_id = ?`,
        [order.id]
      );
      detailed.push({ ...order, items });
    }

    return res.json({ orders: detailed });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки заказов" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const order = await get(
      `SELECT id, user_id as userId, status, total_amount as totalAmount, created_at as createdAt
       FROM orders WHERE id = ?`,
      [req.params.id]
    );
    if (!order) {
      return res.status(404).json({ message: "Заказ не найден" });
    }
    if (req.user.role !== "admin" && order.userId !== req.user.id) {
      return res.status(403).json({ message: "Доступ запрещен" });
    }

    const items = await all(
      `SELECT oi.item_id as itemId, i.name, oi.quantity, oi.price
       FROM order_items oi
       JOIN items i ON i.id = oi.item_id
       WHERE oi.order_id = ?`,
      [order.id]
    );
    return res.json({ order: { ...order, items } });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки заказа" });
  }
});

module.exports = router;
