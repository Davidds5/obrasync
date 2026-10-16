"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";
import { useState } from "react";

export function AdminHeaderNav() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await fetch("/api/auth/me", { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Erro ao deslogar:", err);
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {/* Botão para voltar à Landing Page */}
      <Link
        href="/"
        className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl"
        title="Voltar para a página inicial (Landing Page)"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#C85A17]" />
        <span>Página Inicial</span>
      </Link>

      {/* Botão de Sair (Logout) */}
      <button
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-[rgba(45,25,15,0.12)] bg-white text-[#856E64] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all duration-150 cursor-pointer disabled:opacity-50"
        title="Encerrar sessão"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span>{loggingOut ? "Saindo..." : "Sair"}</span>
      </button>
    </div>
  );
}
