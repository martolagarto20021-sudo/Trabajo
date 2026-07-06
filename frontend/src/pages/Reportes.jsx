import { useState } from "react";
import { BarChart3, DollarSign, Receipt, Download, FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { api } from "../api/client";
import { Card, PageHeader, EmptyState, Kpi, Field, TextInput, Button, Badge } from "../components/ui";

const fmtMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);

export default function Reportes() {
  const [desde, setDesde] = useState(() => new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10));
  const [hasta, setHasta] = useState(() => new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const data = await api.getReporte(desde, hasta);
      setReport(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleCsv() {
    setDownloading(true);
    try { await api.downloadCsv(desde, hasta); } finally { setDownloading(false); }
  }

  function handlePdf() {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Herramientas Master — Reporte de ventas", 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Período: ${desde} a ${hasta}`, 14, 25);
    doc.text(`Ingresos: ${fmtMoney(report.revenue)}   ·   Ventas: ${report.count}`, 14, 31);

    autoTable(doc, {
      startY: 38,
      head: [["Producto", "Unidades vendidas"]],
      body: report.topProducts.map((p) => [p.name, p.qty]),
      headStyles: { fillColor: [14, 27, 43] },
      styles: { fontSize: 9 },
    });

    doc.save(`reporte_${desde}_${hasta}.pdf`);
  }

  return (
    <div>
      <PageHeader title="Reportes" subtitle="Ventas por rango y productos más vendidos." />

      <Card className="p-4 mb-4">
        <div className="flex gap-3 items-end flex-wrap">
          <div className="flex-1 min-w-[160px]"><Field label="Desde"><TextInput type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></Field></div>
          <div className="flex-1 min-w-[160px]"><Field label="Hasta"><TextInput type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></Field></div>
          <div className="mb-3.5"><Button onClick={generate} disabled={loading}>{loading ? "Generando…" : "Generar"}</Button></div>
        </div>
      </Card>

      {!report ? (
        <Card><EmptyState icon={BarChart3} title="Genera un reporte para ver resultados." /></Card>
      ) : report.count === 0 ? (
        <Card><EmptyState icon={BarChart3} title="No hay ventas en el rango seleccionado." /></Card>
      ) : (
        <>
          <div className="flex gap-3.5 mb-4 flex-wrap items-start">
            <Kpi icon={DollarSign} label="Ingresos del período" value={fmtMoney(report.revenue)} tone="secondary" />
            <Kpi icon={Receipt} label="Ventas registradas" value={report.count} tone="primary" />
            <div className="flex gap-2 flex-1 min-w-[220px] items-stretch">
              <Button variant="dark" className="flex-1 justify-center" onClick={handleCsv} disabled={downloading}>
                <Download size={15} /> {downloading ? "Descargando…" : "Descargar CSV"}
              </Button>
              <Button variant="ghost" className="flex-1 justify-center" onClick={handlePdf}>
                <FileText size={15} /> Descargar PDF
              </Button>
            </div>
          </div>

          <Card className="p-5 mb-4">
            <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Ingresos por día</div>
            <div className="h-[220px] mt-2.5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.chart} margin={{ left: -20, right: 10 }}>
                  <CartesianGrid stroke="#E3EAF0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#56708C" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#56708C" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(v)} contentStyle={{ borderRadius: 10, border: "1px solid #DCE6EF", fontSize: 12 }} />
                  <Bar dataKey="total" fill="#3FAE83" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <div className="font-display font-bold text-[14.5px] text-[var(--ink)]">Productos más vendidos en el período</div>
            <div className="mt-3 flex flex-col gap-2">
              {report.topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center gap-2.5">
                  <div className="font-mono w-[22px] text-xs text-[var(--ink-soft)]">{i + 1}</div>
                  <div className="flex-1 text-[13.5px] text-[var(--ink)]">{p.name}</div>
                  <Badge tone="good">{p.qty} u.</Badge>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
