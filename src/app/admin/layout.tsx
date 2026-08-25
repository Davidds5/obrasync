import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireSuperAdmin();

  // Se não for SUPER_ADMIN, redireciona para a home
  if (!admin) {
    redirect("/?error=unauthorized");
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-800 antialiased font-sans selection:bg-amber-800 selection:text-white">
      {/* Header Editorial Exclusivo do Super Admin */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-800/40 shadow-md shadow-amber-950/15">
              <img
                src="/clovin-avatar.png"
                alt="Clovin - Dono da Plataforma"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight text-stone-900">
                  Diário de <span className="text-amber-800">Obra</span>
                </span>
                <span className="rounded-md bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 font-medium">Painel do Dono (Clovin)</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-stone-300 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:bg-stone-50 hover:text-stone-900"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-amber-800" />
              <span className="hidden xs:inline sm:inline">Painel Geral</span>
              <span className="xs:hidden sm:hidden">Painel</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
