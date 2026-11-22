"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Compass,
  Building2,
  Clock,
  Plus,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ShieldAlert,
} from "lucide-react";

interface DesktopSidebarNavProps {
  tenant: {
    name?: string;
    plan?: string;
  } | null;
  user: {
    name?: string;
    email?: string;
    role?: string;
  } | null;
  onOpenNewProject: () => void;
  onOpenDeleteAccount: () => void;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  inProgressCount?: number;
}

export function DesktopSidebarNav({
  tenant,
  user,
  onOpenNewProject,
  onOpenDeleteAccount,
  onLogout,
  collapsed,
  onToggleCollapse,
  inProgressCount = 0,
}: DesktopSidebarNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatus = searchParams?.get("status");

  const isObrasActive = pathname === "/dashboard" && !currentStatus;
  const isAndamentoActive = pathname === "/dashboard" && currentStatus === "IN_PROGRESS";
  const isDemoActive = pathname.startsWith("/acompanhar") && searchParams?.get("preview") === "true";
  const isAdminActive = pathname.startsWith("/admin");

  return (
    <aside
      data-navbar-side="true"
      aria-label="Navegação Lateral do Escritório"
      className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-40 flex-col bg-white border-r border-zinc-200/90 transition-all duration-200 select-none shadow-xs ${
        collapsed ? "w-[72px]" : "w-60"
      }`}
    >
      {/* 1. Topo: Logo & Botão Colapsar */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-zinc-200/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs">
            <Compass className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-serif-editorial text-sm font-bold text-zinc-900 tracking-tight block truncate">
                ObraSync
              </span>
              <span className="text-[10px] text-zinc-500 font-medium block -mt-0.5 truncate">
                {tenant?.name || "Escritório"}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          title={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* 2. Botão de Ação Rápida: Nova Obra */}
      <div className="p-3">
        <button
          onClick={onOpenNewProject}
          className={`btn-tactile w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all ${
            collapsed ? "px-0" : "px-4"
          }`}
          title="Cadastrar Nova Obra"
        >
          <Plus size={16} strokeWidth={2.5} />
          {!collapsed && <span>Nova Obra</span>}
        </button>
      </div>

      {/* 3. Lista de Navegação Principal */}
      <nav className="flex-1 px-2.5 py-2 space-y-1.5 overflow-y-auto">
        {/* Minhas Obras */}
        <Link
          href="/dashboard"
          aria-current={isObrasActive ? "page" : undefined}
          className={`nav-sidebar-item relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
            isObrasActive
              ? "bg-zinc-100 text-[#18181B] border border-zinc-200/80 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
          }`}
          title={collapsed ? "Minhas Obras" : undefined}
        >
          {isObrasActive && <span className="nav-indicator-side top-2 bottom-2" />}
          <Building2 size={18} className={isObrasActive ? "text-[#18181B]" : "text-zinc-500"} />
          {!collapsed && <span>Minhas Obras</span>}
        </Link>

        {/* Obras em Andamento */}
        <Link
          href="/dashboard?status=IN_PROGRESS"
          aria-current={isAndamentoActive ? "page" : undefined}
          className={`nav-sidebar-item relative flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
            isAndamentoActive
              ? "bg-zinc-100 text-[#18181B] border border-zinc-200/80 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
          }`}
          title={collapsed ? "Obras em Andamento" : undefined}
        >
          <div className="flex items-center gap-3">
            {isAndamentoActive && <span className="nav-indicator-side top-2 bottom-2" />}
            <Clock size={18} className={isAndamentoActive ? "text-[#18181B]" : "text-zinc-500"} />
            {!collapsed && <span>Em Andamento</span>}
          </div>
          {!collapsed && inProgressCount > 0 && (
            <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-800">
              {inProgressCount}
            </span>
          )}
        </Link>

        {/* Portal de Exemplo / Demo */}
        <Link
          href="/acompanhar/demo?preview=true"
          aria-current={isDemoActive ? "page" : undefined}
          className={`nav-sidebar-item relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
            isDemoActive
              ? "bg-zinc-100 text-[#18181B] border border-zinc-200/80 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
          }`}
          title={collapsed ? "Portal de Exemplo (Demo)" : undefined}
        >
          {isDemoActive && <span className="nav-indicator-side top-2 bottom-2" />}
          <Sparkles size={18} className={isDemoActive ? "text-[#18181B]" : "text-zinc-500"} />
          {!collapsed && <span>Portal Exemplo</span>}
        </Link>

        {/* Super Admin (Se aplicável) */}
        {user?.role === "SUPER_ADMIN" && (
          <Link
            href="/admin"
            aria-current={isAdminActive ? "page" : undefined}
            className={`nav-sidebar-item relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isAdminActive
                ? "bg-zinc-100 text-[#18181B] border border-zinc-200/80 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
            title={collapsed ? "Painel Master Admin" : undefined}
          >
            {isAdminActive && <span className="nav-indicator-side top-2 bottom-2" />}
            <ShieldAlert size={18} className="text-amber-600" />
            {!collapsed && <span>Painel Admin</span>}
          </Link>
        )}
      </nav>

      {/* 4. Rodapé: Links e Perfil */}
      <div className="p-3 border-t border-zinc-200/80 space-y-2">
        {!collapsed && (
          <div className="flex items-center justify-between px-1 text-[11px] text-zinc-500">
            <button
              onClick={onOpenDeleteAccount}
              className="hover:text-rose-600 transition-colors font-medium text-left"
              title="Gerenciar / Excluir Conta (LGPD)"
            >
              Conta & LGPD
            </button>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold text-zinc-700 border border-zinc-200">
              {tenant?.plan || "FREE"}
            </span>
          </div>
        )}

        {/* Card do Usuário Compacto */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-50 border border-zinc-200/80">
          <div className="flex items-center gap-2 overflow-hidden min-w-0">
            <div className="h-7 w-7 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {user?.name?.[0]?.toUpperCase() || "A"}
            </div>
            {!collapsed && (
              <div className="truncate text-xs min-w-0">
                <p className="font-bold text-zinc-900 truncate leading-tight">
                  {user?.name || "Arquiteta"}
                </p>
                <p className="text-[10px] text-zinc-500 truncate leading-tight">
                  {user?.email || "escritorio@obrasync.com"}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 transition-colors shrink-0"
            title="Sair da conta"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
