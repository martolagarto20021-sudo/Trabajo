import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, Tags, Users, Receipt, BarChart3, Wrench, LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { StampLogo, CornerMarks } from "./ui";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/productos", label: "Productos", icon: Package },
  { to: "/categorias", label: "Categorías", icon: Tags },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/ventas", label: "Ventas", icon: Receipt },
  { to: "/reportes", label: "Reportes", icon: BarChart3 },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="w-[236px] shrink-0 bg-[var(--chrome)] text-white flex flex-col p-4 relative overflow-hidden">
      <CornerMarks color="rgba(79,195,232,0.18)" />
      <div className="flex items-center gap-3 px-1 pb-5">
        <StampLogo size={38} />
        <div>
          <div className="font-display font-bold text-[15px] leading-tight">Herramientas Master</div>
          <div className="text-[11px] text-[#7C93AC] mt-0.5">ERP de taller</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 mt-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition ${
                  isActive
                    ? "bg-[rgba(79,195,232,0.14)] text-white font-semibold border-l-2 border-dashed border-[var(--cyan)]"
                    : "text-[#9CB2C6] font-medium border-l-2 border-transparent hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} color={isActive ? "var(--cyan)" : "#7C93AC"} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <div className="border-t border-dashed border-white/10 mb-3" />
        <div className="flex items-center gap-2 px-1 mb-2">
          <div className="w-7 h-7 rounded-full bg-[var(--amber-soft)] text-[#B9791F] flex items-center justify-center text-[11px] font-mono font-bold">
            {(user?.nombre || "A")[0]}
          </div>
          <div className="text-[12px] text-[#B9CADA] truncate">{user?.email}</div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-[12.5px] text-[#9CB2C6] hover:text-white px-2 py-2 rounded-lg hover:bg-white/5 w-full cursor-pointer"
        >
          <LogOut size={14} /> Cerrar sesión
        </button>
      </div>
    </div>
  );
}
