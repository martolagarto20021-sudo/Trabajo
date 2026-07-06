const express = require("express");
const { db } = require("../db");
const { validate } = require("../utils");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM productos p WHERE p.categoria_id = c.id) as producto_count
    FROM categorias c ORDER BY c.nombre
  `).all();
  res.json(rows);
});

router.post("/", (req, res) => {
  const { nombre, descripcion } = req.body || {};
  const errors = validate({
    nombre: () => (!nombre || !nombre.trim() ? "El nombre es obligatorio." : null),
  });
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  try {
    const info = db.prepare("INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)").run(nombre.trim(), descripcion || "");
    res.status(201).json(db.prepare("SELECT * FROM categorias WHERE id = ?").get(info.lastInsertRowid));
  } catch (e) {
    res.status(400).json({ errors: { nombre: "Ya existe una categoría con ese nombre." } });
  }
});

router.put("/:id", (req, res) => {
  const { nombre, descripcion } = req.body || {};
  const errors = validate({
    nombre: () => (!nombre || !nombre.trim() ? "El nombre es obligatorio." : null),
  });
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  db.prepare("UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?").run(nombre.trim(), descripcion || "", req.params.id);
  res.json(db.prepare("SELECT * FROM categorias WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("UPDATE productos SET categoria_id = NULL WHERE categoria_id = ?").run(req.params.id);
  db.prepare("DELETE FROM categorias WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

module.exports = router;
