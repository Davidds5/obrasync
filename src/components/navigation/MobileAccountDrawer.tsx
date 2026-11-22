"use client";

import Link from "next/link";
import { X, LogOut, ShieldAlert, FileText, ExternalLink } from "lucide-react";

interface MobileAccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tenant: {
    name?: string;
    plan?: string;
  } | null;
  user: {
    name?: string;
    email?: string;
    role?: string;
  } | null;
  onOpenDeleteAccount: () => void;
  onLogout: () => void;
}

export function MobileAccountDrawer({
  isOpen,
  onClose,
  tenant,
  user,
  onOpenDeleteAccount,
  onLogout,
}: MobileAccountDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm modal-overlay-fade lg:hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-2xl modal-card-slide border-t border-zinc-200"
      >
        {/* Header do Drawer */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#18181B] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {user?.name?.[0]?.toUpperCase() || "A"}
            </div>
            <div>
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900 leading-tight">
                {user?.name || "Arquiteta"}
              </h3>
              <p className="text-xs text-zinc-500">{tenant?.name || "Escritório de Arquitetura"}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-xl hover:bg-zinc-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Informações de Plano */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-zinc-50 p-3.5 border border-zinc-200/80">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
              Plano de Assinatura
            </span>
            <span className="text-sm font-bold text-zinc-900">
              {tenant?.plan === "PRO" ? "Plano PRO Ilimitado" : "Plano Grátis (1 Obra Ativa)"}
            </span>
          </div>
          <span className="rounded-full bg-zinc-200 px-3 py-1 text-xs font-bold text-zinc-800">
            {tenant?.plan || "FREE"}
          </span>
        </div>

        {/* Links & Ações */}
        <div className="mt-4 space-y-1.5">
          <Link
            href="/termos"
            onClick={onClose}
            className="flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition"
          >
            <div className="flex items-center gap-2.5">
              <FileText size={16} className="text-zinc-500" />
              <span>Termos de Uso</span>
            </div>
            <ExternalLink size={14} className="text-zinc-400" />
          </Link>

          <Link
            href="/privacidade"
            onClick={onClose}
            className="flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition"
          >
            <div className="flex items-center gap-2.5">
              <FileText size={16} className="text-zinc-500" />
              <span>Política de Privacidade (LGPD)</span>
            </div>
            <ExternalLink size={14} className="text-zinc-400" />
          </Link>

          <button
            onClick={() => {
              onClose();
              onOpenDeleteAccount();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition text-left"
          >
            <ShieldAlert size={16} />
            <span>Gerenciar / Excluir Minha Conta</span>
          </button>
        </div>

        {/* Botão Sair */}
        <div className="mt-6 pt-3 border-t border-zinc-100">
          <button
            onClick={onLogout}
            className="btn-secondary-tactile w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-zinc-800"
          >
            <LogOut size={16} />
            <span>Sair da Conta</span>
          </button>
        </div>
      </div>
    </div>
  );
}
