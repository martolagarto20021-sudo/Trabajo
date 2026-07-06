import { useEffect, useMemo, useState } from "react";
import { Boxes, DollarSign, Users, TrendingUp, AlertTriangle, ShoppingCart } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../api/client";
import { Card, Kpi, PageHeader, EmptyState, StockGauge } from "../components/ui";

const fmtMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
const LOW_STOCK = 5;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getProductos(), api.getCategorias(), api.getClientes(), api.getVentas()])
      .then(([productos, categorias, clientes, ventas]) => setData({ productos, categorias, clientes, ventas }))
      .finally(() => setLoading(false));
  }, []);

  const derived = useMemo(() => {
    if (!data) return null;
    const { productos, ventas } = data;
    const invValue = productos.reduce((a, p) => a + p.precio * p.stock, 0);
    const lowStock = productos.filter((p) => p.stock < LOW_STOCK);
    const now = Date.now();
    const monthSales = ventas.filter((v) => now - new Date(v.fecha).getTime() < 30 * 86400000);
    const monthRevenue = monthSales.reduce((a, v) => a + v.total, 0);

    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toLocaleDateString("es-EC", { day: "2-digit", month: "short" });
      const total = ventas.filter((v) => new Date(v.fecha).toDateString() === d.toDateString()).reduce((a, v) => a + v.total, 0);
      last7.push({ day: key, total: Number(total.toFixed(2)) });
    }

    const prodMap = {};
    ventas.forEach((v) => v.items.forEach((it) => { prodMap[it.nombre_producto] = (prodMap[it.nombre_producto] || 0) + it.cantidad; }));
    const topProducts = Object.entries(prodMap).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 5);

    return { invValue, lowStock, monthRevenue, monthSalesCount: monthSales.length, last7, topProducts };
  }, [data]);

  if (loading || !data || !derived) {
    return <div className="text-sm text-[var(--ink-soft)]">Cargando información del taller…</div>;
  }

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Vista general del taller, en tiempo real." />

      <div className="flex gap-3.5 flex-wrap mb-5">
        <Kpi icon={Boxes} label="Productos activos" value={data.productos.length} tone="steel" sub={`${data.categorias.length} categorías`} />
        <Kpi icon={DollarSign} label="Valor de inventario" value={fmtMoney(derived.invValue)} tone="secondary" />
        <Kpi icon={Users} label="Clientes registrados" value={data.clientes.length} tone="steel" />
        <Kpi icon={TrendingUp} label="Ventas (30 días)" value={fmtMoney(derived.monthRevenue)} tone="primary" sub={`${derived.monthSalesCount} ventas`} />
      </div>

      <div className="flex gap-4 flex-wrap">
        <Card className="p-5 flex-[2] min-w-[320px]">
          <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Ventas — últimos 7 días</div>
          <div className="h-[220px] mt-2.5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={derived.last7} margin={{ left: -20, right: 10 }}>
                <defs>
                  <linearGradient id="fillArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4FC3E8" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#4FC3E8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E3EAF0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#56708C" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#56708C" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => fmtMoney(v)} contentStyle={{ borderRadius: 10, border: "1px solid #DCE6EF", fontSize: 12 }} />
                <Area type="monotone" dataKey="total" stroke="#2C93B8" strokeWidth={2} fill="url(#fillArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 flex-1 min-w-[260px]">
          <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Top productos vendidos</div>
          {derived.topProducts.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="Aún sin ventas" subtitle="Registra tu primera venta." />
          ) : (
            <div className="mt-3 flex flex-col gap-2.5">
              {derived.topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center gap-2.5">
                  <div className="font-mono w-[22px] h-[22px] rounded-md bg-[var(--green-soft)] text-[var(--green)] text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                  <div className="flex-1 text-[13px] text-[var(--ink)] font-medium">{p.name}</div>
                  <div className="font-mono text-[12.5px] text-[var(--ink-soft)]">{p.qty} u.</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {derived.lowStock.length > 0 && (
        <Card className="p-5 mt-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-[var(--amber)]" style={{ color: "#B9791F" }} />
            <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Stock bajo — reponer pronto</div>
          </div>
          <div className="flex gap-2.5 flex-wrap">
            {derived.lowStock.map((p) => (
              <div key={p.id} className="border border-[var(--line)] rounded-xl px-3.5 py-2.5 min-w-[160px]">
                <div className="text-[13px] font-semibold text-[var(--ink)]">{p.nombre}</div>
                <div className="mt-1.5"><StockGauge stock={p.stock} /></div>
                <div className="font-mono text-[11.5px] mt-1 font-semibold" style={{ color: p.stock === 0 ? "var(--red)" : "#B9791F" }}>
                  {p.stock === 0 ? "Agotado" : `${p.stock} unidades`}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
