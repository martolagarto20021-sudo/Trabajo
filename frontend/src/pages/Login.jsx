import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wrench, Lock, Mail, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { StampLogo, CornerMarks, DimensionDivider } from "../components/ui";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Ingresa correo y contraseña.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" style={{ background: "var(--chrome)" }}>
      <BlueprintGrid />
      <CornerMarks color="rgba(79,195,232,0.3)" />

      <div className="relative z-10 w-full max-w-[900px] mx-4 grid md:grid-cols-2 gap-0 items-center">
        <div className="hidden md:flex flex-col gap-5 pr-10 text-white">
          <StampLogo size={56} />
          <div>
            <div className="font-display font-bold text-3xl leading-tight">Herramientas<br />Master</div>
            <div className="text-[#8FA8C2] text-sm mt-3 max-w-[280px]">
              Control de inventario, ventas y clientes para el taller — con precisión de plano técnico.
            </div>
          </div>
          <ToolSchematic />
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-2xl" style={{ transform: "rotate(-0.4deg)" }}>
          <div className="md:hidden flex items-center gap-3 mb-5">
            <StampLogo size={34} />
            <div className="font-display font-bold text-lg text-[var(--ink)]">Herramientas Master</div>
          </div>
          <div className="font-display font-bold text-xl text-[var(--ink)]">Iniciar sesión</div>
          <div className="text-[13px] text-[var(--ink-soft)] mt-1">Ingresa tus credenciales para entrar al taller.</div>
          <div className="my-4"><DimensionDivider color="#E3EAF0" /></div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3.5">
              <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1.5">Correo electrónico</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-3 text-[var(--ink-soft)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@herramientasmaster.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[var(--line)] text-sm outline-none focus:border-[var(--cyan)] focus:ring-2 focus:ring-[rgba(79,195,232,0.15)] bg-[#FBFCFE]"
                />
              </div>
            </div>
            <div className="mb-1">
              <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1.5">Contraseña</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-3 text-[var(--ink-soft)]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[var(--line)] text-sm outline-none focus:border-[var(--cyan)] focus:ring-2 focus:ring-[rgba(79,195,232,0.15)] bg-[#FBFCFE]"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-[12.5px] text-[var(--red)] mt-3 bg-[var(--red-soft)] rounded-lg px-3 py-2">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-5 py-2.5 rounded-lg bg-[var(--amber)] text-[#1A1200] font-semibold text-sm hover:brightness-95 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Verificando…" : "Entrar al taller"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-dashed border-[var(--line)] text-[11.5px] text-[var(--ink-soft)] leading-relaxed font-mono">
            DEMO — admin@herramientasmaster.com / Taller2026*
          </div>
        </div>
      </div>
    </div>
  );
}

function BlueprintGrid() {
  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.35]" preserveAspectRatio="none">
      <defs>
        <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M 34 0 L 0 0 0 34" fill="none" stroke="rgba(79,195,232,0.12)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

function ToolSchematic() {
  return (
    <svg viewBox="0 0 260 140" className="w-[260px] mt-2 opacity-90">
      <g stroke="#4FC3E8" strokeWidth="1.4" fill="none">
        <rect x="20" y="30" width="90" height="26" rx="5" />
        <rect x="105" y="38" width="46" height="10" rx="2" />
        <circle cx="200" cy="43" r="24" />
        <circle cx="200" cy="43" r="15" strokeDasharray="2 3" />
        <line x1="20" y1="70" x2="110" y2="70" strokeDasharray="3 3" />
        <line x1="20" y1="66" x2="20" y2="74" />
        <line x1="110" y1="66" x2="110" y2="74" />
      </g>
      <text x="20" y="88" fill="#7C93AC" fontFamily="IBM Plex Mono, monospace" fontSize="8">90mm</text>
      <g stroke="#F2A93B" strokeWidth="1.4" fill="none">
        <line x1="30" y1="110" x2="230" y2="110" strokeDasharray="4 3" />
        <path d="M30 105 L20 110 L30 115" />
        <path d="M230 105 L240 110 L230 115" />
      </g>
      <text x="100" y="128" fill="#7C93AC" fontFamily="IBM Plex Mono, monospace" fontSize="8">ESCALA 1:1 — FICHA TÉCNICA</text>
    </svg>
  );
}
