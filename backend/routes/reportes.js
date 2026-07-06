const express = require("express");
const { db } = require("../db");

const router = express.Router();

function rangeBounds(desde, hasta) {
  const start = desde ? new Date(desde + "T00:00:00").getTime() : 0;
  const end = hasta ? new Date(hasta + "T23:59:59").getTime() : Date.now();
  return { start, end };
}

function getSalesInRange(desde, hasta) {
  const { start, end } = rangeBounds(desde, hasta);
  const ventas = db.prepare(`
    SELECT v.*, cl.nombres as cliente_nombres, cl.apellidos as cliente_apellidos
    FROM ventas v LEFT JOIN clientes cl ON cl.id = v.cliente_id
  `).all().filter((v) => {
    const t = new Date(v.fecha).getTime();
    return t >= start && t <= end;
  });
  const itemsStmt = db.prepare("SELECT * FROM venta_items WHERE venta_id = ?");
  return ventas.map((v) => ({ ...v, items: itemsStmt.all(v.id) }));
}

router.get("/", (req, res) => {
  const { desde, hasta } = req.query;
  const ventas = getSalesInRange(desde, hasta);
  const revenue = ventas.reduce((a, v) => a + v.total, 0);
  const byDay = {};
  ventas.forEach((v) => {
    const key = new Date(v.fecha).toISOString().slice(0, 10);
    byDay[key] = (byDay[key] || 0) + v.total;
  });
  const chart = Object.entries(byDay).sort(([a], [b]) => (a > b ? 1 : -1)).map(([day, total]) => ({ day, total: Number(total.toFixed(2)) }));
  const prodMap = {};
  ventas.forEach((v) => v.items.forEach((it) => { prodMap[it.nombre_producto] = (prodMap[it.nombre_producto] || 0) + it.cantidad; }));
  const topProducts = Object.entries(prodMap).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty);
  res.json({ revenue, count: ventas.length, chart, topProducts, ventas });
});

router.get("/csv", (req, res) => {
  const { desde, hasta } = req.query;
  const ventas = getSalesInRange(desde, hasta);
  const rows = [["ID Venta", "Fecha", "Cliente", "Producto", "Cantidad", "Precio Unitario", "Subtotal"]];
  ventas.forEach((v) => {
    const cliente = v.cliente_nombres ? `${v.cliente_nombres} ${v.cliente_apellidos}` : "N/A";
    v.items.forEach((it) => {
      rows.push([
        v.id,
        new Date(v.fecha).toLocaleDateString("es-EC"),
        cliente,
        it.nombre_producto,
        it.cantidad,
        it.precio.toFixed(2),
        (it.precio * it.cantidad).toFixed(2),
      ]);
    });
  });
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="reporte_${desde || "inicio"}_${hasta || "hoy"}.csv"`);
  res.send("\uFEFF" + csv);
});

module.exports = router;
