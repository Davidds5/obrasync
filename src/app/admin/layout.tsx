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
    <div className="min-h-screen text-[#1F140E] antialiased selection:bg-[#C85A17] selection:text-white">
      {/* Header Editorial Exclusivo do Super Admin */}
      <header className="sticky top-0 z-40 border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE]/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-[rgba(200,90,23,0.4)] shadow-md shadow-amber-950/15">
              <img
                src="/clovin-avatar.png"
                alt="Clovin - Dono da Plataforma"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight text-[#1F140E]">
                  Obra<span className="text-[#C85A17]">Sync</span>
                </span>
                <span className="rounded-full bg-[#EDE4D8] border border-[rgba(200,90,23,0.3)] px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#C85A17]">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#856E64] font-medium">Painel do Dono (Clovin)</p>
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
