const jwt = require("jsonwebtoken");

const accessSecret = process.env.JWT_ACCESS_SECRET || "access_secret_change_me";
const refreshSecret =
  process.env.JWT_REFRESH_SECRET || "refresh_secret_change_me";
const accessTtl = process.env.ACCESS_TOKEN_TTL || "15m";
const refreshTtl = process.env.REFRESH_TOKEN_TTL || "30d";

const signAccessToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    accessSecret,
    { expiresIn: accessTtl }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: "refresh" },
    refreshSecret,
    { expiresIn: refreshTtl }
  );

const verifyAccessToken = (token) => jwt.verify(token, accessSecret);
const verifyRefreshToken = (token) => jwt.verify(token, refreshSecret);

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
