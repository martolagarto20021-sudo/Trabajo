import { useEffect, useState } from "react";
import { Plus, Tags, Pencil, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { Card, PageHeader, EmptyState, Badge, Modal, Field, TextInput, TextArea, Button, IconButton } from "../components/ui";

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  function reload() {
    setLoading(true);
    return Promise.all([api.getCategorias(), api.getProductos()])
      .then(([c, p]) => { setCategorias(c); setProductos(p); })
      .finally(() => setLoading(false));
  }
  useEffect(() => { reload(); }, []);

  async function removeCategoria(id) {
    if (!confirm("¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.")) return;
    await api.deleteCategoria(id);
    reload();
  }

  return (
    <div>
      <PageHeader
        title="Categorías"
        subtitle="Organiza productos por familias de herramientas."
        action={<Button onClick={() => setModal({ mode: "new" })}><Plus size={16} /> Nueva categoría</Button>}
      />

      {loading ? (
        <div className="text-sm text-[var(--ink-soft)]">Cargando categorías…</div>
      ) : categorias.length === 0 ? (
        <Card>
          <EmptyState icon={Tags} title="No hay categorías registradas" subtitle="Crea la primera para empezar a organizar tu inventario."
            action={<Button onClick={() => setModal({ mode: "new" })}><Plus size={16} /> Nueva categoría</Button>} />
        </Card>
      ) : (
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
          {categorias.map((c) => {
            const count = productos.filter((p) => p.categoria_id === c.id).length;
            return (
              <Card key={c.id} className="p-[18px]">
                <div className="flex justify-between items-start">
                  <div className="w-9 h-9 rounded-lg bg-[var(--green-soft)] flex items-center justify-center">
                    <Tags size={16} className="text-[var(--green)]" />
                  </div>
                  <div className="flex gap-0.5">
                    <IconButton onClick={() => setModal({ mode: "edit", category: c })}><Pencil size={14} /></IconButton>
                    <IconButton onClick={() => removeCategoria(c.id)}><Trash2 size={14} style={{ color: "#E8604A" }} /></IconButton>
                  </div>
                </div>
                <div className="font-bold text-[15px] text-[var(--ink)] mt-3">{c.nombre}</div>
                <div className="text-[12.5px] text-[var(--ink-soft)] mt-1 min-h-[32px]">{c.descripcion}</div>
                <div className="mt-2.5"><Badge>{count} producto{count !== 1 ? "s" : ""}</Badge></div>
              </Card>
            );
          })}
        </div>
      )}

      {modal && (
        <CategoryModal
          initial={modal.category}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); reload(); }}
        />
      )}
    </div>
  );
}

function CategoryModal({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial || { nombre: "", descripcion: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!form.nombre?.trim()) return setErrors({ nombre: "El nombre es obligatorio." });
    setSaving(true);
    try {
      if (initial?.id) await api.updateCategoria(initial.id, form);
      else await api.createCategoria(form);
      onSaved();
    } catch (err) {
      setErrors(err.errors || { nombre: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={initial ? "Editar categoría" : "Nueva categoría"}
      onClose={onClose}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
      </>}
    >
      <Field label="Nombre" error={errors.nombre}>
        <TextInput error={errors.nombre} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
      </Field>
      <Field label="Descripción">
        <TextArea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
      </Field>
    </Modal>
  );
}
