const { get } = require("../db/database");
const { verifyAccessToken } = require("../utils/tokens");

async function checkAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    if (type !== "Bearer" || !token) {
      return res.status(401).json({ message: "Требуется авторизация" });
    }

    const payload = verifyAccessToken(token);
    const user = await get(
      "SELECT id, email, name, phone, role, is_blocked FROM users WHERE id = ?",
      [payload.sub]
    );

    if (!user) {
      return res.status(401).json({ message: "Пользователь не найден" });
    }

    if (user.is_blocked) {
      return res.status(403).json({ message: "Пользователь заблокирован" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Недействительный токен" });
  }
}

function checkAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Доступ только для администраторов" });
  }
  return next();
}

module.exports = {
  checkAuth,
  checkAdmin
};
