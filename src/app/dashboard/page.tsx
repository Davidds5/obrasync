"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Plus,
  Building2,
  Calendar,
  Layers,
  ArrowUpRight,
  LogOut,
  Sparkles,
  AlertTriangle,
  FileText,
  Clock,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modal Nova Obra
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectAddress, setNewProjectAddress] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newStartDate, setNewStartDate] = useState("");
  const [newEndDate, setNewEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchSessionAndProjects();
  }, []);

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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.push("/");
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProjectName,
          address: newProjectAddress,
          clientName: newClientName,
          clientEmail: newClientEmail,
          startDateExpected: newStartDate || null,
          endDateExpected: newEndDate || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao criar obra.");
      }

      setIsModalOpen(false);
      setNewProjectName("");
      setNewProjectAddress("");
      setNewClientName("");
      setNewClientEmail("");
      fetchSessionAndProjects();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
          <span>Carregando painel do escritório...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header do Dashboard */}
      <header className="border-b border-slate-850 bg-slate-900/50 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 shadow-md shadow-teal-500/10">
              <Compass className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-lg font-bold text-white">{tenant?.name}</h1>
                <span className="rounded-full bg-teal-950 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-400 border border-teal-800/40">
                  {tenant?.plan || "FREE"}
                </span>
              </div>
              <p className="text-xs text-slate-400">Olá, {user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Obra</span>
            </button>
            <button
              onClick={handleLogout}
              title="Sair"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Banner de Boas-vindas / Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-850 bg-slate-900/50 p-5 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Obras em Andamento
            </span>
            <p className="font-heading mt-2 text-3xl font-extrabold text-white">
              {projects.filter((p) => p.status === "IN_PROGRESS").length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-850 bg-slate-900/50 p-5 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Média de Conclusão Geral
            </span>
            <p className="font-heading mt-2 text-3xl font-extrabold text-teal-400">
              {projects.length > 0
                ? Math.round(
                    projects.reduce((acc, curr) => acc + (curr.progress?.percentage || 0), 0) /
                      projects.length
                  )
                : 0}
              %
            </p>
          </div>

          <div className="rounded-2xl border border-slate-850 bg-slate-900/50 p-5 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total de Obras Cadastradas
            </span>
            <p className="font-heading mt-2 text-3xl font-extrabold text-slate-200">
              {projects.length}
            </p>
          </div>
        </div>

        {/* Lista de Obras */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-white">Projetos & Obras do Escritório</h2>
            <span className="text-xs text-slate-400">{projects.length} obra(s) encontrada(s)</span>
          </div>

          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center">
              <Building2 className="h-12 w-12 text-slate-600" />
              <h3 className="font-heading mt-4 text-lg font-bold text-white">Nenhuma obra cadastrada ainda</h3>
              <p className="mt-1 max-w-md text-sm text-slate-400">
                Cadastre sua primeira obra para organizar o cronograma, registrar o diário com fotos e gerar o link
                exclusivo para seu cliente.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-6 flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                <Plus className="h-4 w-4" />
                Cadastrar Primeira Obra
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-850 bg-slate-900/60 shadow-lg transition duration-300 hover:border-slate-700 hover:bg-slate-900"
                >
                  <div>
                    {/* Imagem de Capa */}
                    <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                      <img
                        src={project.coverImageUrl}
                        alt={project.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />
                      
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-teal-300 backdrop-blur-md border border-slate-700/50">
                          {project.progress?.percentage || 0}% Concluído
                        </span>
                      </div>

                      {project.progress?.delayedStages > 0 && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-rose-950/90 px-2.5 py-1 text-[11px] font-semibold text-rose-300 backdrop-blur-md border border-rose-800/60">
                          <AlertTriangle className="h-3 w-3" />
                          <span>{project.progress.delayedStages} etapa(s) em atraso</span>
                        </div>
                      )}
                    </div>

                    {/* Informações da Obra */}
                    <div className="p-5">
                      <h3 className="font-heading text-lg font-bold text-white transition group-hover:text-teal-400">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400 line-clamp-1">{project.address || "Endereço não informado"}</p>

                      <div className="mt-4 border-t border-slate-800/80 pt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Cliente:</span>
                          <span className="font-medium text-slate-200">{project.clientName || "Não vinculado"}</span>
                        </div>
                      </div>

                      {/* Barra de Progresso Ponderado */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-400">Progresso Ponderado</span>
                          <span className="font-bold text-teal-400">{project.progress?.percentage || 0}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                            style={{ width: `${project.progress?.percentage || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rodapé do Card */}
                  <div className="border-t border-slate-800/80 bg-slate-950/40 p-4">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/acompanhar/${project.magicToken}`}
                        target="_blank"
                        className="text-xs text-teal-400 hover:underline flex items-center gap-1"
                      >
                        <span>Link do Cliente</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>

                      <Link
                        href={`/dashboard/obras/${project.id}`}
                        className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-500 hover:text-slate-950"
                      >
                        <span>Gerenciar</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal Criar Nova Obra */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-heading text-lg font-bold text-white">Cadastrar Nova Obra</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">Nome do Projeto / Obra *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Reforma Apto Moema 180m²"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Endereço da Obra</label>
                <input
                  type="text"
                  placeholder="Ex: Av. Ibirapuera, 2000 - Moema, SP"
                  value={newProjectAddress}
                  onChange={(e) => setNewProjectAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Nome do Cliente</label>
                  <input
                    type="text"
                    placeholder="Ex: Dr. Fernando"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">E-mail do Cliente</label>
                  <input
                    type="email"
                    placeholder="cliente@email.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Data de Início Prevista</label>
                  <input
                    type="date"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Data de Término Prevista</label>
                  <input
                    type="date"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-slate-950/80 p-3 text-xs text-slate-400 border border-slate-800">
                💡 <span className="text-slate-300 font-medium">As 7 etapas padrão de arquitetura</span> (Estudo, Demolição, Estrutura, Instalações, Acabamento, etc.) serão configuradas automaticamente com pesos equilibrados. Você poderá editá-las a qualquer momento.
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-teal-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400 disabled:opacity-50"
                >
                  {submitting ? "Cadastrando..." : "Criar Obra"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
