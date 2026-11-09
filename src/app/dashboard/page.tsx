"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Plus } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { CreateProjectModal } from "@/components/dashboard/CreateProjectModal";
import { DeleteAccountModal } from "@/components/DeleteAccountModal";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-zinc-500">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <span className="font-bold text-xs">Carregando painel do escritório...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#141416] antialiased selection:bg-[#18181B] selection:text-white bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE]">
      {/* 1. Header Modular */}
      <DashboardHeader
        tenant={tenant}
        user={user}
        onOpenNewProject={() => setIsModalOpen(true)}
        onOpenDeleteAccount={() => setIsDeleteModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* 2. Conteúdo Principal */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* Métricas e Estatísticas */}
        <DashboardStats projects={projects} />

        {/* Listagem de Obras */}
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Portfólio de Obras
              </span>
              <h2 className="font-serif-editorial text-xl font-bold text-zinc-900">
                Obras e Reformas do Escritório
              </h2>
            </div>
            <span className="text-xs text-zinc-500 font-medium">{projects.length} obra(s) no total</span>
          </div>

          {projects.length === 0 ? (
            <div className="bg-white flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 p-12 text-center shadow-xs">
              <Building2 className="h-12 w-12 text-zinc-400" />
              <h3 className="font-serif-editorial mt-4 text-lg font-bold text-zinc-900">
                Nenhuma obra cadastrada ainda
              </h3>
              <p className="mt-1 max-w-md text-xs text-zinc-500">
                Cadastre sua primeira obra para organizar o cronograma, registrar o diário com fotos e gerar o link
                exclusivo para seu cliente.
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
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* 3. Rodapé LGPD do Painel */}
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

      {/* 4. Modais */}
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchSessionAndProjects}
      />

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        isOwner={user?.role === "OWNER"}
      />
    </div>
  );
}
