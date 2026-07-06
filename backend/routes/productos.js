const express = require("express");
const { db } = require("../db");
const { validate } = require("../utils");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, c.nombre as categoria_nombre
    FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
    ORDER BY p.nombre
  `).all();
  res.json(rows);
});

function validateProduct(body) {
  const { nombre, precio, stock } = body;
  return validate({
    nombre: () => (!nombre || !nombre.trim() ? "El nombre es obligatorio." : null),
    precio: () => (precio === undefined || precio === "" || isNaN(precio) || Number(precio) < 0 ? "El precio debe ser un número mayor o igual a 0." : null),
    stock: () => (stock === undefined || stock === "" || isNaN(stock) || Number(stock) < 0 || !Number.isInteger(Number(stock)) ? "El stock debe ser un número entero mayor o igual a 0." : null),
  });
}

router.post("/", (req, res) => {
  const { nombre, descripcion, precio, stock, categoria_id } = req.body || {};
  const errors = validateProduct(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  const info = db.prepare(
    "INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id) VALUES (?, ?, ?, ?, ?)"
  ).run(nombre.trim(), descripcion || "", Number(precio), Number(stock), categoria_id || null);
  res.status(201).json(db.prepare("SELECT * FROM productos WHERE id = ?").get(info.lastInsertRowid));
});

router.put("/:id", (req, res) => {
  const { nombre, descripcion, precio, stock, categoria_id } = req.body || {};
  const errors = validateProduct(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  db.prepare(
    "UPDATE productos SET nombre=?, descripcion=?, precio=?, stock=?, categoria_id=? WHERE id=?"
  ).run(nombre.trim(), descripcion || "", Number(precio), Number(stock), categoria_id || null, req.params.id);
  res.json(db.prepare("SELECT * FROM productos WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM productos WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

module.exports = router;
