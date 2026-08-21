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
  HardHat,
  CheckCircle2,
  TrendingUp,
  MessageCircle,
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
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] text-stone-500">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-800 border-t-transparent" />
          <span>Carregando painel do escritório...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-800 antialiased">
      {/* Header do Dashboard */}
      <header className="border-b border-stone-200/90 bg-white/90 backdrop-blur-md sticky top-0 z-30 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-900 shadow-md shadow-amber-950/15">
              <Compass className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="font-heading text-xs sm:text-base font-bold text-stone-900 truncate">{tenant?.name}</h1>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-900 border border-amber-300 shrink-0">
                  {tenant?.plan || "FREE"}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 truncate">Olá, {user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-amber-900 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-bold text-white shadow-md shadow-amber-950/15 transition hover:bg-amber-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nova Obra</span>
            </button>
            <button
              onClick={handleLogout}
              title="Sair"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Stats Cards - Layout Assimétrico Editorial */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Card Destaque Grande (7 Colunas) - Média Geral com Barra de Progresso e Gráfico */}
          <div className="md:col-span-7 relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white p-7 sm:p-8 shadow-sm flex flex-col justify-between">
            {/* Elemento Gráfico Translúcido de Fundo */}
            <div className="absolute -right-6 -bottom-6 text-stone-900/[0.03] pointer-events-none select-none">
              <Building2 className="h-44 w-44 stroke-[1]" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-amber-900">
                  <TrendingUp className="h-5 w-5 stroke-[1.5]" />
                  <span className="text-[11px] font-bold uppercase tracking-wider font-sans-heading">
                    Evolução Média dos Projetos
                  </span>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-200">
                  Ritmo do Escritório
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif-editorial text-5xl sm:text-6xl font-normal text-stone-900">
                  {projects.length > 0
                    ? Math.round(
                        projects.reduce((acc, curr) => acc + (curr.progress?.percentage || 0), 0) /
                          projects.length
                      )
                    : 0}
                  %
                </span>
                <span className="text-xs text-stone-500 font-sans">
                  conclusão ponderada geral
                </span>
              </div>

              <p className="mt-2 text-xs text-stone-600 max-w-md font-sans leading-relaxed">
                Média calculada com base na complexidade e pesos individuais das etapas de todas as suas obras ativas.
              </p>
            </div>

            {/* Barra de Progresso do Card Principal */}
            <div className="relative z-10 mt-6 pt-5 border-t border-stone-100">
              <div className="h-2.5 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
                <div
                  className="h-full bg-stone-900 rounded-full transition-all duration-700"
                  style={{
                    width: `${
                      projects.length > 0
                        ? Math.round(
                            projects.reduce(
                              (acc, curr) => acc + (curr.progress?.percentage || 0),
                              0
                            ) / projects.length
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Coluna com 2 Cards Menores (5 Colunas) */}
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5">
            {/* Card Menor 1: Obras em Execução */}
            <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 bg-[#faf8f5] p-6 shadow-sm flex flex-col justify-between">
              <div className="absolute right-4 top-4 text-amber-900/10 pointer-events-none select-none">
                <HardHat className="h-20 w-20 stroke-[1.2]" />
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-amber-900">
                  <HardHat className="h-4 w-4 stroke-[1.5]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                    Em Canteiro
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <p className="font-serif-editorial text-3xl sm:text-4xl font-normal text-stone-900">
                    {projects.filter((p) => p.status === "IN_PROGRESS").length}
                  </p>
                  <span className="text-[11px] font-medium text-stone-500">obras ativas</span>
                </div>
              </div>

              <div className="relative z-10 mt-3 pt-2.5 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500">
                <span>Com diários abertos</span>
                <span className="h-2 w-2 rounded-full bg-amber-800 animate-pulse" />
              </div>
            </div>

            {/* Card Menor 2: Total de Projetos no Portfólio */}
            <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div className="absolute right-4 top-4 text-stone-900/5 pointer-events-none select-none">
                <Layers className="h-20 w-20 stroke-[1.2]" />
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-stone-700">
                  <Layers className="h-4 w-4 stroke-[1.5]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                    Acervo do Escritório
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <p className="font-serif-editorial text-3xl sm:text-4xl font-normal text-stone-900">
                    {projects.length}
                  </p>
                  <span className="text-[11px] font-medium text-stone-500">projetos totais</span>
                </div>
              </div>

              <div className="relative z-10 mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                <span>Histórico completo</span>
                <span className="font-mono text-[10px] text-stone-400">UUID Seguro</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Obras */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-stone-900">Projetos & Obras do Escritório</h2>
            <span className="text-xs text-stone-500">{projects.length} obra(s) cadastrada(s)</span>
          </div>

          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center shadow-sm">
              <Building2 className="h-12 w-12 text-stone-400" />
              <h3 className="font-heading mt-4 text-base font-bold text-stone-900">Nenhuma obra cadastrada ainda</h3>
              <p className="mt-1 max-w-md text-xs text-stone-500">
                Cadastre sua primeira obra para organizar o cronograma, registrar o diário com fotos e gerar o link
                exclusivo para seu cliente.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-6 flex items-center gap-2 rounded-xl bg-amber-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-800"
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
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:border-amber-700/50 hover:shadow-md"
                >
                  <div>
                    {/* Imagem de Capa */}
                    <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                      <img
                        src={project.coverImageUrl}
                        alt={project.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-black/20" />
                      
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-amber-900 shadow-sm border border-stone-200">
                          {project.progress?.percentage || 0}% Concluído
                        </span>
                      </div>

                      {project.progress?.delayedStages > 0 && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 shadow-sm border border-rose-200">
                          <AlertTriangle className="h-3 w-3" />
                          <span>{project.progress.delayedStages} etapa(s) em atraso</span>
                        </div>
                      )}
                    </div>

                    {/* Informações da Obra */}
                    <div className="p-5">
                      <h3 className="font-heading text-base font-bold text-stone-900 transition group-hover:text-amber-900">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-500 line-clamp-1">{project.address || "Endereço não informado"}</p>

                      <div className="mt-4 border-t border-stone-100 pt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-stone-500">Cliente:</span>
                          <span className="font-medium text-stone-800">{project.clientName || "Não vinculado"}</span>
                        </div>
                      </div>

                      {/* Barra de Progresso Ponderado */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1.5 font-medium">
                          <span className="text-stone-600">Progresso Ponderado</span>
                          <span className="font-bold text-amber-900">{project.progress?.percentage || 0}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-700 to-amber-900 transition-all duration-500"
                            style={{ width: `${project.progress?.percentage || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rodapé do Card */}
                  <div className="border-t border-stone-100 bg-stone-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
                            const clientGreeting = project.clientName ? `Olá, ${project.clientName}!` : "Olá!";
                            const message = `${clientGreeting} Aqui está o link exclusivo do seu Diário de Obra para acompanhar o progresso em tempo real:\n\n${url}`;
                            window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank");
                          }}
                          className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
                          title="Enviar pelo WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </button>
                        <span className="text-stone-300">•</span>
                        <Link
                          href={`/acompanhar/${project.magicToken}?preview=true`}
                          className="text-xs text-stone-600 hover:text-stone-900 transition flex items-center gap-1 font-medium"
                        >
                          <span>Ver Portal</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>

                      <Link
                        href={`/dashboard/obras/${project.id}`}
                        className="flex items-center gap-1.5 rounded-xl bg-amber-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-800"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h3 className="font-heading text-base font-bold text-stone-900">Cadastrar Nova Obra</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700">Nome do Projeto / Obra *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Reforma Apto Moema 180m²"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">Endereço da Obra</label>
                <input
                  type="text"
                  placeholder="Ex: Av. Ibirapuera, 2000 - Moema, SP"
                  value={newProjectAddress}
                  onChange={(e) => setNewProjectAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700">Nome do Cliente</label>
                  <input
                    type="text"
                    placeholder="Ex: Dr. Fernando"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">E-mail do Cliente</label>
                  <input
                    type="email"
                    placeholder="cliente@email.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700">Data de Início Prevista</label>
                  <input
                    type="date"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">Data de Término Prevista</label>
                  <input
                    type="date"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200">
                💡 <span className="font-bold">As 7 etapas padrão de arquitetura</span> serão configuradas automaticamente com pesos equilibrados. Você poderá editá-las a qualquer momento.
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-amber-900 px-5 py-2 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50"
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
