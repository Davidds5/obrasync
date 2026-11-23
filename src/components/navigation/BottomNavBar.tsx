"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, Clock, Plus, Sparkles, User } from "lucide-react";

interface BottomNavBarProps {
  onOpenNewProject: () => void;
  onOpenAccountMenu: () => void;
  inProgressCount?: number;
}

export function BottomNavBar({
  onOpenNewProject,
  onOpenAccountMenu,
  inProgressCount = 0,
}: BottomNavBarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatus = searchParams?.get("status");

  // Não renderiza em rotas públicas ou no portal do cliente deslogado
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/termos" ||
    pathname === "/privacidade" ||
    (pathname.startsWith("/acompanhar") && !searchParams?.get("preview"))
  ) {
    return null;
  }

  // Verifica qual aba está ativa (0: Obras, 1: Andamento, 3: Demo, 4: Conta)
  let activeIndex = -1;
  if (pathname === "/dashboard" && !currentStatus) {
    activeIndex = 0;
  } else if (pathname === "/dashboard" && currentStatus === "IN_PROGRESS") {
    activeIndex = 1;
  } else if (pathname.startsWith("/acompanhar") && searchParams?.get("preview")) {
    activeIndex = 3;
  }

  return (
    <nav
      data-navbar-bottom="true"
      aria-label="Navegação Principal Inferior"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-zinc-200/90 px-2 pb-[env(safe-area-inset-bottom)] transition-transform duration-200 shadow-lg"
    >
      <div className="relative flex items-center justify-around h-16 max-w-md mx-auto">
        {/* Indicador deslizante superior */}
        {activeIndex !== -1 && (
          <div
            className="nav-indicator-pill"
            style={{
              left: `${activeIndex * 20 + 10}%`,
              transform: "translateX(-50%)",
            }}
          />
        )}

        {/* 1. Minhas Obras */}
        <Link
          href="/dashboard"
          aria-current={activeIndex === 0 ? "page" : undefined}
          className={`nav-touch-item outline-none focus:outline-none focus-visible:outline-none relative flex flex-col items-center justify-center flex-1 h-full py-1 text-center select-none ${
            activeIndex === 0 ? "text-[#18181B] font-bold" : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Building2
            size={20}
            strokeWidth={activeIndex === 0 ? 2.4 : 1.9}
            className={`transition-transform duration-150 ${activeIndex === 0 ? "scale-110" : ""}`}
          />
          <span className="text-[10px] leading-tight tracking-tight mt-1 whitespace-nowrap">
            Obras
          </span>
        </Link>

        {/* 2. Em Andamento */}
        <Link
          href="/dashboard?status=IN_PROGRESS"
          aria-current={activeIndex === 1 ? "page" : undefined}
          className={`nav-touch-item outline-none focus:outline-none focus-visible:outline-none relative flex flex-col items-center justify-center flex-1 h-full py-1 text-center select-none ${
            activeIndex === 1 ? "text-[#18181B] font-bold" : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <div className="relative">
            <Clock
              size={20}
              strokeWidth={activeIndex === 1 ? 2.4 : 1.9}
              className={`transition-transform duration-150 ${activeIndex === 1 ? "scale-110" : ""}`}
            />
            {inProgressCount > 0 && (
              <span className="absolute -top-1 -right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
            )}
          </div>
          <span className="text-[10px] leading-tight tracking-tight mt-1 whitespace-nowrap">
            Andamento
          </span>
        </Link>

        {/* 3. Ação Rápida Central: Nova Obra (FAB Tátil) */}
        <div className="flex flex-col items-center justify-center flex-1 h-full py-0.5">
          <button
            onClick={onOpenNewProject}
            aria-label="Cadastrar Nova Obra"
            className="btn-tactile outline-none focus:outline-none focus-visible:outline-none flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl shadow-md text-white -mt-2 border-2 border-white"
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
          <span className="text-[9px] font-bold text-zinc-700 leading-tight tracking-tight mt-0.5 select-none">
            Nova
          </span>
        </div>

        {/* 4. Portal Demo / Exemplo */}
        <Link
          href="/acompanhar/demo?preview=true"
          aria-current={activeIndex === 3 ? "page" : undefined}
          className={`nav-touch-item outline-none focus:outline-none focus-visible:outline-none relative flex flex-col items-center justify-center flex-1 h-full py-1 text-center select-none ${
            activeIndex === 3 ? "text-[#18181B] font-bold" : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Sparkles
            size={20}
            strokeWidth={activeIndex === 3 ? 2.4 : 1.9}
            className={`transition-transform duration-150 ${activeIndex === 3 ? "scale-110" : ""}`}
          />
          <span className="text-[10px] leading-tight tracking-tight mt-1 whitespace-nowrap">
            Exemplo
          </span>
        </Link>

        {/* 5. Menu da Conta / Ajustes */}
        <button
          onClick={onOpenAccountMenu}
          aria-label="Configurações e Conta"
          className="nav-touch-item outline-none focus:outline-none focus-visible:outline-none relative flex flex-col items-center justify-center flex-1 h-full py-1 text-center select-none text-zinc-500 hover:text-zinc-900"
        >
          <User size={20} strokeWidth={1.9} />
          <span className="text-[10px] leading-tight tracking-tight mt-1 whitespace-nowrap">
            Conta
          </span>
        </button>
      </div>
    </nav>
  );
}
