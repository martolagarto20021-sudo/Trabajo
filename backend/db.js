const { DatabaseSync } = require("node:sqlite");
const bcrypt = require("bcryptjs");
const path = require("path");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "herramientas_master.db");
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON");

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nombre TEXT NOT NULL,
      rol TEXT NOT NULL DEFAULT 'admin'
    );

    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT UNIQUE NOT NULL,
      descripcion TEXT
    );

    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL CHECK (precio >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id TEXT PRIMARY KEY,
      nombres TEXT NOT NULL,
      apellidos TEXT NOT NULL,
      email TEXT,
      telefono TEXT,
      direccion TEXT
    );

    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id TEXT REFERENCES clientes(id) ON DELETE SET NULL,
      fecha TEXT NOT NULL,
      total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS venta_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      venta_id INTEGER NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
      producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL,
      nombre_producto TEXT NOT NULL,
      precio REAL NOT NULL,
      cantidad INTEGER NOT NULL
    );
  `);

  const userCount = db.prepare("SELECT COUNT(*) c FROM usuarios").get().c;
  if (userCount === 0) seed();
}

function seed() {
  const insertUser = db.prepare(
    "INSERT INTO usuarios (email, password_hash, nombre, rol) VALUES (?, ?, ?, ?)"
  );
  insertUser.run(
    "admin@herramientasmaster.com",
    bcrypt.hashSync("Taller2026*", 10),
    "Administrador",
    "admin"
  );

  const insertCat = db.prepare("INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)");
  const cats = [
    ["Eléctricas", "Herramientas con motor: taladros, sierras, lijadoras."],
    ["Manuales", "Martillos, destornilladores, llaves."],
    ["Medición", "Cintas métricas, niveles, calibradores."],
    ["Seguridad", "Cascos, guantes, gafas de protección."],
  ];
  const catIds = cats.map((c) => insertCat.run(...c).lastInsertRowid);

  const insertProd = db.prepare(
    "INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id) VALUES (?, ?, ?, ?, ?)"
  );
  const prods = [
    ['Taladro Percutor 1/2"', "600W, mandril de 13mm.", 89.9, 12, catIds[0]],
    ['Sierra Circular 7-1/4"', "Corte recto en madera.", 145, 4, catIds[0]],
    ["Lijadora Orbital", "Base 1/4 de hoja.", 65.5, 8, catIds[0]],
    ["Martillo de Uña 16oz", "Mango de fibra de vidrio.", 12.75, 30, catIds[1]],
    ["Juego Destornilladores (6pz)", "Planos y estrella.", 18.9, 25, catIds[1]],
    ['Llave Ajustable 10"', "Acero al cromo vanadio.", 14.2, 3, catIds[1]],
    ["Cinta Métrica 5m", "Carcasa de goma.", 6.5, 40, catIds[2]],
    ["Nivel de Burbuja 60cm", "3 viales de precisión.", 9.99, 2, catIds[2]],
    ["Calibrador Pie de Rey", "Precisión 0.02mm.", 22, 15, catIds[2]],
    ["Casco de Seguridad", "Ajuste tipo rache.", 11.5, 20, catIds[3]],
    ["Guantes de Cuero (par)", "Refuerzo en palma.", 7.25, 0, catIds[3]],
    ["Gafas de Protección", "Antiempañante.", 5.8, 18, catIds[3]],
  ];
  const prodIds = {};
  prods.forEach((p) => {
    const id = insertProd.run(...p).lastInsertRowid;
    prodIds[p[0]] = id;
  });

  const insertClient = db.prepare(
    "INSERT INTO clientes (id, nombres, apellidos, email, telefono, direccion) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const clients = [
    ["0102030405", "Daniel", "León", "daniel.leon@example.com", "0991234567", "Cuenca, Ecuador"],
    ["0102030406", "Danny", "Torres", "danny.torres@example.com", "0987654321", "Cuenca, Ecuador"],
    ["0102030407", "María", "Guzmán", "maria.guzman@example.com", "0978889900", "Azogues, Ecuador"],
  ];
  clients.forEach((c) => insertClient.run(...c));

  const insertVenta = db.prepare("INSERT INTO ventas (cliente_id, fecha, total) VALUES (?, ?, ?)");
  const insertItem = db.prepare(
    "INSERT INTO venta_items (venta_id, producto_id, nombre_producto, precio, cantidad) VALUES (?, ?, ?, ?, ?)"
  );
  const priceOf = (name) => prods.find((p) => p[0] === name)[2];
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

  const rawSales = [
    { d: 9, cl: "0102030405", items: [["Taladro Percutor 1/2\"", 1], ["Cinta Métrica 5m", 2]] },
    { d: 8, cl: "0102030406", items: [["Martillo de Uña 16oz", 3]] },
    { d: 7, cl: "0102030407", items: [["Casco de Seguridad", 2], ["Gafas de Protección", 2]] },
    { d: 5, cl: "0102030405", items: [["Sierra Circular 7-1/4\"", 1]] },
    { d: 4, cl: "0102030406", items: [["Calibrador Pie de Rey", 1], ["Lijadora Orbital", 1]] },
    { d: 3, cl: "0102030407", items: [["Juego Destornilladores (6pz)", 2]] },
    { d: 1, cl: "0102030405", items: [["Taladro Percutor 1/2\"", 1], ["Nivel de Burbuja 60cm", 1]] },
    { d: 0, cl: "0102030406", items: [["Llave Ajustable 10\"", 1], ["Cinta Métrica 5m", 3]] },
  ];

  rawSales.forEach((s) => {
    const total = s.items.reduce((a, [name, qty]) => a + priceOf(name) * qty, 0);
    const ventaId = insertVenta.run(s.cl, daysAgo(s.d), total).lastInsertRowid;
    s.items.forEach(([name, qty]) => {
      insertItem.run(ventaId, prodIds[name], name, priceOf(name), qty);
    });
  });
}

module.exports = { db, init };
