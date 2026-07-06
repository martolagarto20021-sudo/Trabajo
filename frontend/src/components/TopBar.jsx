import { Search } from "lucide-react";

export default function TopBar() {
  return (
    <div className="h-[62px] border-b border-[var(--line)] flex items-center justify-between px-7 bg-white shrink-0">
      <div className="relative w-[320px] max-w-[40vw]">
        <Search size={15} className="absolute left-3 top-2.5 text-[var(--ink-soft)]" />
        <input
          placeholder="Buscar en el sistema"
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg)] border-none text-sm outline-none"
        />
      </div>
      <div className="text-[12px] font-mono text-[var(--ink-soft)] tracking-wide">
        REV. {new Date().toLocaleDateString("es-EC")}
      </div>
    </div>
  );
}
