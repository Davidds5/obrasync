import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth";
import { AdminHeaderNav } from "./AdminHeaderNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireSuperAdmin();

  // Se não for SUPER_ADMIN, redireciona para a home
  if (!admin) {
    redirect("/?error=unauthorized");
  }

  return (
    <div className="min-h-screen text-[#141416] antialiased selection:bg-[#18181B] selection:text-white bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE]">
      {/* Header Editorial Exclusivo do Super Admin */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-xl border border-zinc-200 shadow-xs">
              <img
                src="/clovin-avatar.png"
                alt="Clovin - Dono da Plataforma"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight text-zinc-900">
                  Obra<span className="text-[#786452] font-sans font-medium">Sync</span>
                </span>
                <span className="rounded-full bg-zinc-100 border border-zinc-200 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-zinc-700">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-500 font-medium">Painel Corporativo Global</p>
            </div>
          </div>

          <AdminHeaderNav />
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
