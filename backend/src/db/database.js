const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");

const dataDir =
  process.env.SQLITE_DATA_DIR ||
  (process.env.NODE_ENV === "production"
    ? path.join("/app", "data")
    : path.join(process.cwd(), "data"));
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "database.sqlite");
const db = new sqlite3.Database(dbPath);

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      resolve(this);
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });

const itemSeeds = [
  {
    name: "Экскаватор Volvo EC220",
    type: "экскаваторы",
    pricePerShift: 42000,
    shortDescription: "Надежный экскаватор для земляных работ любой сложности.",
    fullDescription:
      "Экскаватор Volvo EC220 подходит для разработки котлованов, прокладки коммуникаций и подготовки площадок.",
    specs: "Масса: 22 т, глубина копания: 6.7 м, мощность: 129 кВт",
    imageUrl: "https://placehold.co/600x400?text=Volvo+EC220"
  },
  {
    name: "Фронтальный погрузчик XCMG LW500",
    type: "погрузчики",
    pricePerShift: 36000,
    shortDescription: "Погрузчик для складских и строительных задач.",
    fullDescription:
      "XCMG LW500 эффективно работает с сыпучими материалами, погрузкой и планировкой территории.",
    specs: "Грузоподъемность: 5 т, объем ковша: 3 м3",
    imageUrl: "https://placehold.co/600x400?text=XCMG+LW500"
  },
  {
    name: "Автокран Клинцы 25 т",
    type: "краны",
    pricePerShift: 55000,
    shortDescription: "Маневренный автокран для монтажных работ.",
    fullDescription:
      "Автокран с телескопической стрелой для строительных, монтажных и логистических задач.",
    specs: "Грузоподъемность: 25 т, стрела: 31 м",
    imageUrl: "https://placehold.co/600x400?text=Autocrane+25t"
  },
  {
    name: "Самосвал КАМАЗ 6520",
    type: "самосвалы",
    pricePerShift: 30000,
    shortDescription: "Самосвал для вывоза грунта и инертных материалов.",
    fullDescription:
      "КАМАЗ 6520 обеспечивает надежную перевозку грузов на строительных объектах.",
    specs: "Грузоподъемность: 20 т, объем кузова: 12 м3",
    imageUrl: "https://placehold.co/600x400?text=KAMAZ+6520"
  },
  {
    name: "Бульдозер Shantui SD16",
    type: "бульдозеры",
    pricePerShift: 47000,
    shortDescription: "Мощный бульдозер для планировки и перемещения грунта.",
    fullDescription:
      "Shantui SD16 подходит для дорожных работ, расчистки площадок и подготовки оснований.",
    specs: "Мощность: 120 кВт, масса: 17 т",
    imageUrl: "https://placehold.co/600x400?text=Shantui+SD16"
  },
  {
    name: "Автовышка ISUZU 28 м",
    type: "вышки",
    pricePerShift: 28000,
    shortDescription: "Вышка для фасадных, монтажных и сервисных работ.",
    fullDescription:
      "Автовышка с рабочей высотой 28 метров для безопасного выполнения высотных задач.",
    specs: "Рабочая высота: 28 м, грузоподъемность люльки: 250 кг",
    imageUrl: "https://placehold.co/600x400?text=Isuzu+28m"
  }
];

async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      is_blocked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      price_per_shift REAL NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      specs TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
      UNIQUE(user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      total_amount REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  const admin = await get("SELECT id FROM users WHERE email = ?", [
    "admin@gazproekt.local"
  ]);
  if (!admin) {
    const passwordHash = await bcrypt.hash("Admin12345", 10);
    await run(
      "INSERT INTO users (email, password_hash, name, phone, role) VALUES (?, ?, ?, ?, ?)",
      [
        "admin@gazproekt.local",
        passwordHash,
        "Администратор системы",
        "+7 (900) 000-00-00",
        "admin"
      ]
    );
  }

  const countRow = await get("SELECT COUNT(*) as count FROM items");
  if (!countRow || countRow.count === 0) {
    for (const item of itemSeeds) {
      await run(
        `INSERT INTO items
          (name, type, price_per_shift, short_description, full_description, specs, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          item.name,
          item.type,
          item.pricePerShift,
          item.shortDescription,
          item.fullDescription,
          item.specs,
          item.imageUrl
        ]
      );
    }
  }
}

module.exports = {
  db,
  run,
  get,
  all,
  initDb
};
