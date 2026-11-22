"use client";

import { Compass, Plus, LogOut, ShieldAlert } from "lucide-react";

interface DashboardHeaderProps {
  tenant: {
    name?: string;
    plan?: string;
  } | null;
  user: {
    name?: string;
  } | null;
  onOpenNewProject: () => void;
  onOpenDeleteAccount: () => void;
  onLogout: () => void;
  collapsed?: boolean;
}

export function DashboardHeader({
  tenant,
  user,
  onOpenNewProject,
  onOpenDeleteAccount,
  onLogout,
  collapsed = false,
}: DashboardHeaderProps) {
  return (
    <header
      data-navbar-top="true"
      className={`border-b border-zinc-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30 transition-all duration-200 shadow-xs ${
        collapsed ? "lg:pl-[72px]" : "lg:pl-60"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo visível no mobile */}
          <div className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-serif-editorial text-sm sm:text-base font-bold text-zinc-900 truncate">
                {tenant?.name || "Painel de Obras"}
              </h1>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-zinc-700 border border-zinc-200 shrink-0">
                {tenant?.plan || "FREE"}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 truncate">Olá, {user?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenNewProject}
            className="btn-tactile flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-bold rounded-xl shadow-md"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nova Obra</span>
            <span className="sm:hidden">Nova</span>
          </button>
          <button
            onClick={onOpenDeleteAccount}
            title="Gerenciar / Excluir Conta (LGPD)"
            className="hidden sm:flex btn-secondary-tactile h-9 w-9 items-center justify-center rounded-xl text-zinc-500 hover:text-rose-600 hover:border-rose-300"
          >
            <ShieldAlert className="h-4 w-4" />
          </button>
          <button
            onClick={onLogout}
            title="Sair da Conta"
            className="hidden sm:flex btn-secondary-tactile h-9 w-9 items-center justify-center rounded-xl text-zinc-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
