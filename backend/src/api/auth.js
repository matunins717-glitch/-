const express = require("express");
const bcrypt = require("bcryptjs");
const { all, get, run } = require("../db/database");
const { checkAuth } = require("../middleware/auth");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} = require("../utils/tokens");

const router = express.Router();

function toAuthPayload(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { accessToken, refreshToken };
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ message: "Email, пароль и имя обязательны" });
    }

    const existing = await get("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
      return res.status(409).json({ message: "Пользователь уже существует" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await run(
      "INSERT INTO users (email, password_hash, name, phone, role) VALUES (?, ?, ?, ?, 'user')",
      [email, passwordHash, name, phone || ""]
    );

    const user = await get(
      "SELECT id, email, name, phone, role FROM users WHERE id = ?",
      [result.lastID]
    );
    const tokens = toAuthPayload(user);
    const decoded = verifyRefreshToken(tokens.refreshToken);

    await run(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, datetime(?,'unixepoch'))",
      [user.id, tokens.refreshToken, decoded.exp]
    );

    return res.status(201).json({ user, ...tokens });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка регистрации" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Введите email и пароль" });
    }

    const userRow = await get("SELECT * FROM users WHERE email = ?", [email]);
    if (!userRow) {
      return res.status(401).json({ message: "Неверные учетные данные" });
    }
    if (userRow.is_blocked) {
      return res.status(403).json({ message: "Пользователь заблокирован" });
    }

    const ok = await bcrypt.compare(password, userRow.password_hash);
    if (!ok) {
      return res.status(401).json({ message: "Неверные учетные данные" });
    }

    const user = {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      phone: userRow.phone,
      role: userRow.role
    };
    const tokens = toAuthPayload(user);
    const decoded = verifyRefreshToken(tokens.refreshToken);
    await run(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, datetime(?,'unixepoch'))",
      [user.id, tokens.refreshToken, decoded.exp]
    );

    return res.json({ user, ...tokens });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка входа" });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token обязателен" });
    }

    const stored = await get(
      "SELECT id, user_id FROM refresh_tokens WHERE token = ?",
      [refreshToken]
    );
    if (!stored) {
      return res.status(401).json({ message: "Refresh token не найден" });
    }

    const payload = verifyRefreshToken(refreshToken);
    const user = await get(
      "SELECT id, email, name, phone, role, is_blocked FROM users WHERE id = ?",
      [payload.sub]
    );
    if (!user || user.is_blocked) {
      return res.status(401).json({ message: "Пользователь недоступен" });
    }

    const tokens = toAuthPayload(user);
    const decoded = verifyRefreshToken(tokens.refreshToken);
    await run("DELETE FROM refresh_tokens WHERE id = ?", [stored.id]);
    await run(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, datetime(?,'unixepoch'))",
      [user.id, tokens.refreshToken, decoded.exp]
    );

    return res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (error) {
    return res.status(401).json({ message: "Не удалось обновить токен" });
  }
});

router.post("/logout", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await run("DELETE FROM refresh_tokens WHERE token = ?", [refreshToken]);
    }
    return res.json({ message: "Выход выполнен" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка выхода" });
  }
});

router.get("/me", checkAuth, async (req, res) => {
  return res.json({ user: req.user });
});

router.put("/profile", checkAuth, async (req, res) => {
  try {
    const { name, phone } = req.body;
    await run("UPDATE users SET name = ?, phone = ? WHERE id = ?", [
      name || req.user.name,
      phone || req.user.phone || "",
      req.user.id
    ]);
    const user = await get(
      "SELECT id, email, name, phone, role FROM users WHERE id = ?",
      [req.user.id]
    );
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка обновления профиля" });
  }
});

router.get("/my-reviews", checkAuth, async (req, res) => {
  try {
    const reviews = await all(
      `SELECT r.id, r.item_id as itemId, i.name as itemName, r.text, r.rating, r.created_at as createdAt
       FROM reviews r
       JOIN items i ON i.id = r.item_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    return res.json({ reviews });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка загрузки отзывов" });
  }
});

router.delete("/my-reviews/:reviewId", checkAuth, async (req, res) => {
  try {
    await run("DELETE FROM reviews WHERE id = ? AND user_id = ?", [
      req.params.reviewId,
      req.user.id
    ]);
    return res.json({ message: "Отзыв удален" });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка удаления отзыва" });
  }
});

module.exports = router;
