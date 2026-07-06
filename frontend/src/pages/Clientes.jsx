import { useEffect, useState } from "react";
import { Plus, Search, Users, Pencil, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { Card, PageHeader, EmptyState, Modal, Field, TextInput, Button, IconButton } from "../components/ui";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null);

  function reload() {
    setLoading(true);
    return api.getClientes().then(setClientes).finally(() => setLoading(false));
  }
  useEffect(() => { reload(); }, []);

  const filtered = clientes.filter((c) =>
    (c.id + c.nombres + c.apellidos + (c.email || "")).toLowerCase().includes(q.toLowerCase())
  );

  async function removeCliente(id) {
    if (!confirm("¿Eliminar este cliente?")) return;
    await api.deleteCliente(id);
    reload();
  }

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle="Gestiona compradores y datos de contacto."
        action={<Button onClick={() => setModal({ mode: "new" })}><Plus size={16} /> Nuevo cliente</Button>}
      />

      <Card className="p-4 mb-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-[var(--ink-soft)]" />
          <TextInput placeholder="Identificación, nombre o email" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-[var(--ink-soft)]">Cargando clientes…</div>
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon={Users} title="No hay clientes para mostrar" subtitle="Registra tu primer cliente para empezar a vender." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#F7FAFC] text-left">
                {["Identificación", "Nombre", "Email", "Teléfono", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-[11.5px] text-[var(--ink-soft)] font-semibold uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-[var(--line)]">
                  <td className="font-mono px-4 py-3 text-[13px] text-[var(--ink)]">{c.id}</td>
                  <td className="px-4 py-3 text-[13.5px] text-[var(--ink)] font-medium">{c.nombres} {c.apellidos}</td>
                  <td className="px-4 py-3 text-[13px] text-[var(--ink-soft)]">{c.email}</td>
                  <td className="font-mono px-4 py-3 text-[13px] text-[var(--ink-soft)]">{c.telefono}</td>
                  <td className="px-4 py-3 text-right">
                    <IconButton onClick={() => setModal({ mode: "edit", editing: c.id, form: c })}><Pencil size={14} /></IconButton>
                    <IconButton onClick={() => removeCliente(c.id)}><Trash2 size={14} style={{ color: "#E8604A" }} /></IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {modal && <ClientModal modal={modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
    </div>
  );
}

function ClientModal({ modal, onClose, onSaved }) {
  const [form, setForm] = useState(modal.form || { id: "", nombres: "", apellidos: "", email: "", telefono: "", direccion: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validateClientSide() {
    const errs = {};
    if (!modal.editing && !form.id?.trim()) errs.id = "La identificación es obligatoria.";
    if (!form.nombres?.trim()) errs.nombres = "El nombre es obligatorio.";
    if (!form.apellidos?.trim()) errs.apellidos = "El apellido es obligatorio.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Correo con formato inválido.";
    return errs;
  }

  async function handleSave() {
    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length) return setErrors(clientErrors);
    setSaving(true);
    try {
      if (modal.editing) await api.updateCliente(modal.editing, form);
      else await api.createCliente(form);
      onSaved();
    } catch (err) {
      setErrors(err.errors || { id: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={modal.editing ? "Editar cliente" : "Nuevo cliente"}
      onClose={onClose}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
      </>}
    >
      <div className="flex gap-3">
        <div className="flex-1"><Field label="Identificación" error={errors.id}><TextInput error={errors.id} disabled={!!modal.editing} value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} /></Field></div>
        <div className="flex-1"><Field label="Nombres" error={errors.nombres}><TextInput error={errors.nombres} value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} /></Field></div>
      </div>
      <div className="flex gap-3">
        <div className="flex-1"><Field label="Apellidos" error={errors.apellidos}><TextInput error={errors.apellidos} value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} /></Field></div>
        <div className="flex-1"><Field label="Email" error={errors.email}><TextInput error={errors.email} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field></div>
      </div>
      <div className="flex gap-3">
        <div className="flex-1"><Field label="Teléfono"><TextInput value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></Field></div>
        <div className="flex-1"><Field label="Dirección"><TextInput value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></Field></div>
      </div>
    </Modal>
  );
}
