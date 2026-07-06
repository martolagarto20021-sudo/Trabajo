const express = require("express");
const { db } = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  const ventas = db.prepare(`
    SELECT v.*, cl.nombres as cliente_nombres, cl.apellidos as cliente_apellidos
    FROM ventas v LEFT JOIN clientes cl ON cl.id = v.cliente_id
    ORDER BY v.fecha DESC
  `).all();
  const items = db.prepare("SELECT * FROM venta_items WHERE venta_id = ?");
  const result = ventas.map((v) => ({ ...v, items: items.all(v.id) }));
  res.json(result);
});

router.post("/", (req, res) => {
  const { cliente_id, items } = req.body || {};
  if (!cliente_id) return res.status(400).json({ errors: { cliente_id: "Selecciona un cliente." } });
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ errors: { items: "Agrega al menos un producto a la venta." } });
  }

  const cliente = db.prepare("SELECT * FROM clientes WHERE id = ?").get(cliente_id);
  if (!cliente) return res.status(400).json({ errors: { cliente_id: "El cliente seleccionado no existe." } });

  for (const it of items) {
    const p = db.prepare("SELECT * FROM productos WHERE id = ?").get(it.producto_id);
    if (!p) return res.status(400).json({ errors: { items: `Un producto de la venta ya no existe.` } });
    if (it.cantidad < 1) return res.status(400).json({ errors: { items: `La cantidad de "${p.nombre}" debe ser al menos 1.` } });
    if (p.stock < it.cantidad) return res.status(400).json({ errors: { items: `Stock insuficiente para "${p.nombre}" (disponible: ${p.stock}).` } });
  }

  const total = items.reduce((a, it) => {
    const p = db.prepare("SELECT precio FROM productos WHERE id = ?").get(it.producto_id);
    return a + p.precio * it.cantidad;
  }, 0);

  let ventaId;
  try {
    db.exec("BEGIN");
    ventaId = db.prepare("INSERT INTO ventas (cliente_id, fecha, total) VALUES (?, ?, ?)")
      .run(cliente_id, new Date().toISOString(), total).lastInsertRowid;
    items.forEach((it) => {
      const p = db.prepare("SELECT * FROM productos WHERE id = ?").get(it.producto_id);
      db.prepare(
        "INSERT INTO venta_items (venta_id, producto_id, nombre_producto, precio, cantidad) VALUES (?, ?, ?, ?, ?)"
      ).run(ventaId, p.id, p.nombre, p.precio, it.cantidad);
      db.prepare("UPDATE productos SET stock = stock - ? WHERE id = ?").run(it.cantidad, p.id);
    });
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    return res.status(500).json({ errors: { items: "No se pudo registrar la venta. Intenta de nuevo." } });
  }

  const venta = db.prepare("SELECT * FROM ventas WHERE id = ?").get(ventaId);
  venta.items = db.prepare("SELECT * FROM venta_items WHERE venta_id = ?").all(ventaId);
  res.status(201).json(venta);
});

module.exports = router;
