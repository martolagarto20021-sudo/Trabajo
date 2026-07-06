const express = require("express");
const { db } = require("../db");
const { validate, isEmail } = require("../utils");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM clientes ORDER BY nombres").all());
});

function validateClient(body, isNew) {
  const { id, nombres, apellidos, email } = body;
  return validate({
    id: () => (isNew && (!id || !id.trim()) ? "La identificación es obligatoria." : null),
    nombres: () => (!nombres || !nombres.trim() ? "El nombre es obligatorio." : null),
    apellidos: () => (!apellidos || !apellidos.trim() ? "El apellido es obligatorio." : null),
    email: () => (email && !isEmail(email) ? "El correo no tiene un formato válido." : null),
  });
}

router.post("/", (req, res) => {
  const { id, nombres, apellidos, email, telefono, direccion } = req.body || {};
  const errors = validateClient(req.body || {}, true);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  const existing = db.prepare("SELECT id FROM clientes WHERE id = ?").get(id.trim());
  if (existing) return res.status(400).json({ errors: { id: "Ya existe un cliente con esa identificación." } });
  db.prepare(
    "INSERT INTO clientes (id, nombres, apellidos, email, telefono, direccion) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id.trim(), nombres.trim(), apellidos.trim(), email || "", telefono || "", direccion || "");
  res.status(201).json(db.prepare("SELECT * FROM clientes WHERE id = ?").get(id.trim()));
});

router.put("/:id", (req, res) => {
  const { nombres, apellidos, email, telefono, direccion } = req.body || {};
  const errors = validateClient(req.body || {}, false);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  db.prepare(
    "UPDATE clientes SET nombres=?, apellidos=?, email=?, telefono=?, direccion=? WHERE id=?"
  ).run(nombres.trim(), apellidos.trim(), email || "", telefono || "", direccion || "", req.params.id);
  res.json(db.prepare("SELECT * FROM clientes WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM clientes WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

module.exports = router;
