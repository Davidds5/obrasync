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
}

export function DashboardHeader({
  tenant,
  user,
  onOpenNewProject,
  onOpenDeleteAccount,
  onLogout,
}: DashboardHeaderProps) {
  return (
    <header className="border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE]/95 backdrop-blur-md sticky top-0 z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C85A17] text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-serif-editorial text-sm sm:text-base font-bold text-[#1F140E] truncate">
                {tenant?.name}
              </h1>
              <span className="rounded-full bg-[#EDE4D8] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#C85A17] border border-[rgba(200,90,23,0.25)] shrink-0">
                {tenant?.plan || "FREE"}
              </span>
            </div>
            <p className="text-[11px] text-[#856E64] truncate">Olá, {user?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenNewProject}
            className="btn-tactile flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-bold rounded-xl shadow-md"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Obra</span>
          </button>
          <button
            onClick={onOpenDeleteAccount}
            title="Gerenciar / Excluir Conta (LGPD)"
            className="btn-secondary-tactile flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 hover:text-rose-700"
          >
            <ShieldAlert className="h-4 w-4" />
          </button>
          <button
            onClick={onLogout}
            title="Sair da Conta"
            className="btn-secondary-tactile flex h-9 w-9 items-center justify-center rounded-xl"
          >
            <LogOut className="h-4 w-4 text-[#856E64]" />
          </button>
        </div>
      </div>
    </header>
  );
}

