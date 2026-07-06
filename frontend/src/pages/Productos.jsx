import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Package } from "lucide-react";
import { api } from "../api/client";
import { Card, PageHeader, EmptyState, Badge, StockGauge, Modal, Field, TextInput, Select, TextArea, Button, IconButton } from "../components/ui";

const fmtMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
const LOW_STOCK = 5;

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [modal, setModal] = useState(null);

  function reload() {
    setLoading(true);
    return Promise.all([api.getProductos(), api.getCategorias()])
      .then(([p, c]) => { setProductos(p); setCategorias(c); })
      .finally(() => setLoading(false));
  }
  useEffect(() => { reload(); }, []);

  const filtered = productos.filter((p) => {
    const matchQ = (p.nombre + " " + (p.descripcion || "")).toLowerCase().includes(q.toLowerCase());
    const matchCat = catFilter === "all" || String(p.categoria_id) === catFilter;
    const matchStock =
      stockFilter === "all" ||
      (stockFilter === "low" && p.stock > 0 && p.stock < LOW_STOCK) ||
      (stockFilter === "out" && p.stock === 0) ||
      (stockFilter === "ok" && p.stock >= LOW_STOCK);
    return matchQ && matchCat && matchStock;
  });

  async function removeProducto(id) {
    if (!confirm("¿Eliminar este producto del inventario?")) return;
    await api.deleteProducto(id);
    reload();
  }

  return (
    <div>
      <PageHeader
        title="Productos"
        subtitle="Consulta y mantiene el inventario de herramientas."
        action={<Button onClick={() => setModal({ mode: "new" })}><Plus size={16} /> Nuevo producto</Button>}
      />

      <Card className="p-4 mb-4">
        <div className="flex gap-3 flex-wrap">
          <div className="flex-[2] min-w-[200px] relative">
            <Search size={15} className="absolute left-3 top-3 text-[var(--ink-soft)]" />
            <TextInput placeholder="Buscar por nombre o descripción" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="flex-1 min-w-[160px]">
            <option value="all">Todas las categorías</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Select>
          <Select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="flex-1 min-w-[140px]">
            <option value="all">Todo el stock</option>
            <option value="ok">Stock saludable</option>
            <option value="low">Stock bajo</option>
            <option value="out">Agotado</option>
          </Select>
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-[var(--ink-soft)]">Cargando productos…</div>
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon={Package} title="No hay productos para los filtros seleccionados" subtitle="Ajusta la búsqueda o registra un nuevo producto." /></Card>
      ) : (
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {filtered.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="font-semibold text-[14.5px] text-[var(--ink)] leading-snug">{p.nombre}</div>
                <div className="flex gap-0.5 shrink-0">
                  <IconButton onClick={() => setModal({ mode: "edit", product: p })}><Pencil size={14} /></IconButton>
                  <IconButton onClick={() => removeProducto(p.id)}><Trash2 size={14} className="text-[var(--red)]" style={{ color: "#E8604A" }} /></IconButton>
                </div>
              </div>
              <div className="mt-1">{p.categoria_nombre ? <Badge>{p.categoria_nombre}</Badge> : <Badge>Sin categoría</Badge>}</div>
              {p.descripcion && <div className="text-[12.5px] text-[var(--ink-soft)] mt-2 min-h-[32px]">{p.descripcion}</div>}
              <div className="flex justify-between items-center mt-3">
                <div className="font-mono text-[17px] font-bold text-[var(--ink)]">{fmtMoney(p.precio)}</div>
                <div className="font-mono text-[11.5px] text-[var(--ink-soft)]">{p.stock} u.</div>
              </div>
              <div className="mt-2"><StockGauge stock={p.stock} /></div>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <ProductModal
          categorias={categorias}
          initial={modal.product}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); reload(); }}
        />
      )}
    </div>
  );
}

function ProductModal({ categorias, initial, onClose, onSaved }) {
  const [form, setForm] = useState(
    initial || { nombre: "", precio: "", stock: 0, categoria_id: categorias[0]?.id || "", descripcion: "" }
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validateClientSide() {
    const errs = {};
    if (!form.nombre?.trim()) errs.nombre = "El nombre es obligatorio.";
    if (form.precio === "" || isNaN(form.precio) || Number(form.precio) < 0) errs.precio = "Ingresa un precio válido (≥ 0).";
    if (form.stock === "" || isNaN(form.stock) || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) errs.stock = "Ingresa un stock entero (≥ 0).";
    return errs;
  }

  async function handleSave() {
    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length) return setErrors(clientErrors);
    setSaving(true);
    try {
      const payload = { ...form, precio: Number(form.precio), stock: Number(form.stock) };
      if (initial?.id) await api.updateProducto(initial.id, payload);
      else await api.createProducto(payload);
      onSaved();
    } catch (err) {
      setErrors(err.errors || { nombre: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={initial ? "Editar producto" : "Nuevo producto"}
      onClose={onClose}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
      </>}
    >
      <Field label="Nombre" error={errors.nombre}>
        <TextInput error={errors.nombre} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder='Ej. Taladro Percutor 1/2"' />
      </Field>
      <div className="flex gap-3">
        <div className="flex-1"><Field label="Precio (USD)" error={errors.precio}><TextInput error={errors.precio} type="number" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} /></Field></div>
        <div className="flex-1"><Field label="Stock" error={errors.stock}><TextInput error={errors.stock} type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></Field></div>
      </div>
      <Field label="Categoría">
        <Select value={form.categoria_id || ""} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}>
          <option value="">Sin categoría</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Select>
      </Field>
      <Field label="Descripción">
        <TextArea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
      </Field>
    </Modal>
  );
}
