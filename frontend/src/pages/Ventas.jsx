import { useEffect, useState } from "react";
import { Plus, X, ShoppingCart, Receipt, AlertCircle } from "lucide-react";
import { api } from "../api/client";
import { Card, PageHeader, EmptyState, Field, Select, TextInput, Button } from "../components/ui";

const fmtMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
const fmtDate = (iso) => new Date(iso).toLocaleDateString("es-EC", { day: "2-digit", month: "short", year: "numeric" });

export default function Ventas() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [clientId, setClientId] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function reload() {
    return Promise.all([api.getClientes(), api.getProductos(), api.getVentas()])
      .then(([cl, pr, ve]) => { setClientes(cl); setProductos(pr); setVentas(ve); });
  }
  useEffect(() => { reload(); }, []);

  const total = cart.reduce((a, it) => a + it.precio * it.cantidad, 0);

  function addToCart() {
    setError("");
    const p = productos.find((x) => String(x.id) === String(productId));
    if (!p || Number(qty) < 1) return;
    const alreadyInCart = cart.find((it) => it.producto_id === p.id)?.cantidad || 0;
    if (alreadyInCart + Number(qty) > p.stock) {
      setError(`Solo hay ${p.stock} unidades disponibles de "${p.nombre}".`);
      return;
    }
    setCart((c) => {
      const exists = c.find((it) => it.producto_id === p.id);
      if (exists) return c.map((it) => (it.producto_id === p.id ? { ...it, cantidad: it.cantidad + Number(qty) } : it));
      return [...c, { producto_id: p.id, nombre: p.nombre, precio: p.precio, cantidad: Number(qty) }];
    });
    setQty(1);
  }
  function removeFromCart(pid) { setCart((c) => c.filter((it) => it.producto_id !== pid)); }

  async function confirmSale() {
    setError("");
    if (!clientId) return setError("Selecciona un cliente antes de confirmar.");
    if (cart.length === 0) return setError("Agrega al menos un producto a la venta.");
    setSaving(true);
    try {
      await api.createVenta({
        cliente_id: clientId,
        items: cart.map((it) => ({ producto_id: it.producto_id, cantidad: it.cantidad })),
      });
      setCart([]); setClientId(""); setProductId("");
      await reload();
    } catch (err) {
      const msg = err.errors ? Object.values(err.errors)[0] : err.message;
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Ventas" subtitle="Selecciona cliente, agrega productos y confirma el total." />

      <div className="flex gap-4 flex-wrap">
        <Card className="p-5 flex-[2] min-w-[320px]">
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-[160px]">
              <Field label="Cliente">
                <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                  <option value="">Seleccionar cliente</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombres} {c.apellidos}</option>)}
                </Select>
              </Field>
            </div>
            <div className="flex-1 min-w-[160px]">
              <Field label="Producto">
                <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
                  <option value="">Seleccionar producto</option>
                  {productos.filter((p) => p.stock > 0).map((p) => <option key={p.id} value={p.id}>{p.nombre} — {fmtMoney(p.precio)}</option>)}
                </Select>
              </Field>
            </div>
          </div>
          <div className="flex gap-3 items-end">
            <div className="w-[120px]"><Field label="Cantidad"><TextInput type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} /></Field></div>
            <div className="mb-3.5"><Button variant="ghost" onClick={addToCart} disabled={!productId}><Plus size={15} /> Agregar producto</Button></div>
          </div>

          <div className="border-t border-dashed border-[var(--line)] my-2" />

          <div className="mt-3.5">
            {cart.length === 0 ? (
              <EmptyState icon={ShoppingCart} title="Agrega productos para construir la venta." />
            ) : (
              <div className="flex flex-col gap-2">
                {cart.map((it) => (
                  <div key={it.producto_id} className="flex items-center gap-2.5 py-2 border-b border-[var(--line)]">
                    <div className="flex-1 text-[13.5px] text-[var(--ink)] font-medium">{it.nombre}</div>
                    <div className="font-mono text-[12.5px] text-[var(--ink-soft)]">{it.cantidad} × {fmtMoney(it.precio)}</div>
                    <div className="font-mono text-[13.5px] font-semibold text-[var(--ink)] w-[70px] text-right">{fmtMoney(it.cantidad * it.precio)}</div>
                    <button onClick={() => removeFromCart(it.producto_id)} className="cursor-pointer text-[var(--ink-soft)] hover:text-[var(--red)]"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-[12.5px] text-[var(--red)] mt-3 bg-[var(--red-soft)] rounded-lg px-3 py-2">
              <AlertCircle size={14} /> {error}
            </div>
          )}
        </Card>

        <Card className="p-5 flex-1 min-w-[240px] self-start">
          <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Resumen</div>
          <div className="flex justify-between mt-3.5 text-[13.5px] text-[var(--ink-soft)]">
            <span>Items</span><span className="font-mono">{cart.reduce((a, i) => a + i.cantidad, 0)}</span>
          </div>
          <div className="border-t border-[var(--line)] mt-2.5 pt-3 flex justify-between items-center">
            <span className="font-bold text-[15px] text-[var(--ink)]">Total</span>
            <span className="font-mono font-display font-bold text-xl text-[var(--ink)]">{fmtMoney(total)}</span>
          </div>
          <Button className="w-full justify-center mt-4" onClick={confirmSale} disabled={saving}>
            {saving ? "Confirmando…" : "Confirmar venta"}
          </Button>
        </Card>
      </div>

      <Card className="p-5 mt-4">
        <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Historial de ventas</div>
        {ventas.length === 0 ? (
          <EmptyState icon={Receipt} title="No hay ventas registradas." />
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            {ventas.slice(0, 8).map((v) => (
              <div key={v.id} className="flex items-center gap-2.5 py-2.5 border-b border-[var(--line)]">
                <div className="w-[30px] h-[30px] rounded-lg bg-[var(--amber-soft)] flex items-center justify-center">
                  <Receipt size={14} style={{ color: "#B9791F" }} />
                </div>
                <div className="flex-1">
                  <div className="text-[13.5px] font-medium text-[var(--ink)]">{v.cliente_nombres ? `${v.cliente_nombres} ${v.cliente_apellidos}` : "Cliente eliminado"}</div>
                  <div className="text-[11.5px] text-[var(--ink-soft)]">{fmtDate(v.fecha)} · {v.items.length} producto(s)</div>
                </div>
                <div className="font-mono font-semibold text-[var(--ink)]">{fmtMoney(v.total)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
