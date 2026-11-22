"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Plus } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { CreateProjectModal } from "@/components/dashboard/CreateProjectModal";
import { DeleteAccountModal } from "@/components/DeleteAccountModal";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DesktopSidebarNav } from "@/components/navigation/DesktopSidebarNav";
import { BottomNavBar } from "@/components/navigation/BottomNavBar";
import { MobileAccountDrawer } from "@/components/navigation/MobileAccountDrawer";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusFilter = searchParams?.get("status");

  const [projects, setProjects] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Estados dos Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAccountDrawerOpen, setIsAccountDrawerOpen] = useState(false);

  // Estado da Sidebar Desktop Colapsável
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("obrasync_sidebar_collapsed");
      if (saved !== null) {
        setCollapsed(saved === "true");
      }
    }
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("obrasync_sidebar_collapsed", String(next));
    }
  };

  const fetchSessionAndProjects = async () => {
    try {
      setLoading(true);
      const authRes = await fetch("/api/auth/me");
      if (!authRes.ok) {
        router.push("/");
        return;
      }
      const authData = await authRes.json();
      setTenant(authData.tenant);
      setUser(authData.user);

      const projRes = await fetch("/api/projects");
      if (projRes.ok) {
        const projData = await projRes.json();
        setProjects(projData.projects || []);
      }
    } catch (err) {
      console.error("[Dashboard] Erro ao carregar dados:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionAndProjects();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/");
  };

  // Contagem de obras em andamento
  const inProgressCount = useMemo(() => {
    return projects.filter((p) => p.status === "IN_PROGRESS").length;
  }, [projects]);

  // Lista filtrada (se houver filtro na URL, ex: ?status=IN_PROGRESS)
  const displayedProjects = useMemo(() => {
    if (!statusFilter) return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen text-[#141416] antialiased selection:bg-[#18181B] selection:text-white bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE]">
      {/* 1. Navegação Lateral Desktop (Variação 1 - nav-padrao) */}
      <DesktopSidebarNav
        tenant={tenant}
        user={user}
        onOpenNewProject={() => setIsModalOpen(true)}
        onOpenDeleteAccount={() => setIsDeleteModalOpen(true)}
        onLogout={handleLogout}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        inProgressCount={inProgressCount}
      />

      {/* 2. Header Superior Fino (com recuo responsivo alinhado à sidebar) */}
      <DashboardHeader
        tenant={tenant}
        user={user}
        onOpenNewProject={() => setIsModalOpen(true)}
        onOpenDeleteAccount={() => setIsDeleteModalOpen(true)}
        onLogout={handleLogout}
        collapsed={collapsed}
      />

      {/* 3. Conteúdo Principal com Safe Paddings */}
      <main
        className={`mx-auto max-w-7xl px-4 sm:px-6 py-8 transition-all duration-200 pb-[calc(96px+env(safe-area-inset-bottom))] ${
          collapsed ? "lg:pl-[96px]" : "lg:pl-[264px]"
        }`}
      >
        {/* Métricas e Estatísticas */}
        <DashboardStats projects={projects} />

        {/* Listagem de Obras */}
        <div>
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Portfólio de Obras
                </span>
                {statusFilter && (
                  <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                    Filtrado: {statusFilter === "IN_PROGRESS" ? "Em Andamento" : statusFilter}
                  </span>
                )}
              </div>
              <h2 className="font-serif-editorial text-xl font-bold text-zinc-900 mt-0.5">
                {statusFilter === "IN_PROGRESS"
                  ? "Obras Ativas em Andamento"
                  : "Obras e Reformas do Escritório"}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {statusFilter && (
                <Link
                  href="/dashboard"
                  className="btn-secondary-tactile text-[11px] font-bold px-2.5 py-1.5 rounded-lg text-zinc-600 hover:text-zinc-900"
                >
                  Limpar Filtro
                </Link>
              )}
              <span className="text-xs text-zinc-500 font-medium">
                {displayedProjects.length} de {projects.length} obra(s)
              </span>
            </div>
          </div>

          {displayedProjects.length === 0 ? (
            <div className="bg-white flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 p-12 text-center shadow-xs">
              <Building2 className="h-12 w-12 text-zinc-400" />
              <h3 className="font-serif-editorial mt-4 text-lg font-bold text-zinc-900">
                {statusFilter
                  ? "Nenhuma obra com o status selecionado"
                  : "Nenhuma obra cadastrada ainda"}
              </h3>
              <p className="mt-1 max-w-md text-xs text-zinc-500">
                {statusFilter
                  ? "Não há obras com este filtro no momento. Clique em 'Limpar Filtro' para ver todas."
                  : "Cadastre sua primeira obra para organizar o cronograma, registrar o diário com fotos e gerar o link exclusivo para seu cliente."}
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-tactile mt-6 flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>Cadastrar Primeira Obra</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedProjects.map((project, index) => (
                <ScrollReveal key={project.id} delay={index * 60}>
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>

        {/* 4. Rodapé LGPD do Painel */}
        <footer className="mt-16 border-t border-zinc-200/80 py-8 text-center text-xs text-zinc-500">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacidade" className="hover:underline">Privacidade</Link>
            <span>•</span>
            <Link href="/termos" className="hover:underline">Termos de Uso</Link>
            <span>•</span>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="text-zinc-500 hover:text-rose-600 font-medium transition-colors"
            >
              Excluir minha conta (LGPD)
            </button>
          </div>
        </footer>
      </main>

      {/* 5. Barra Inferior Mobile (< 1024px - Variação 1 nav-padrao) */}
      <BottomNavBar
        onOpenNewProject={() => setIsModalOpen(true)}
        onOpenAccountMenu={() => setIsAccountDrawerOpen(true)}
        inProgressCount={inProgressCount}
      />

      {/* 6. Drawer de Conta Mobile */}
      <MobileAccountDrawer
        isOpen={isAccountDrawerOpen}
        onClose={() => setIsAccountDrawerOpen(false)}
        tenant={tenant}
        user={user}
        onOpenDeleteAccount={() => setIsDeleteModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* 7. Modais de Ação */}
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchSessionAndProjects}
      />

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
