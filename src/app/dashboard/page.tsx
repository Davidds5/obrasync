"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Plus,
  Building2,
  Layers,
  ArrowUpRight,
  LogOut,
  AlertTriangle,
  HardHat,
  TrendingUp,
  MessageCircle,
  X,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { DeleteAccountModal } from "@/components/DeleteAccountModal";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modal Exclusão de Conta (LGPD)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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

  useEffect(() => {
    fetchSessionAndProjects();
  }, []);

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
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EE] text-[#5C453B]">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#C85A17] border-t-transparent" />
          <span className="font-bold text-xs">Carregando painel do escritório...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#1F140E] antialiased selection:bg-[#C85A17] selection:text-white">
      {/* Header do Dashboard Tátil */}
      <header className="border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C85A17] text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif-editorial text-sm sm:text-base font-bold text-[#1F140E] truncate">
                  {tenant?.name}
                </h1>
                <span className="rounded-full bg-[#EDE4D8] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#C85A17] border border-[rgba(200,90,23,0.25)] shrink-0">
                  {tenant?.plan || "FREE"}
                </span>
              </div>
              <p className="text-[11px] text-[#856E64] truncate">Olá, {user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn-tactile flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-bold rounded-xl shadow-md"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Obra</span>
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              title="Gerenciar / Excluir Conta (LGPD)"
              className="btn-secondary-tactile flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 hover:text-rose-700"
            >
              <ShieldAlert className="h-4 w-4" />
            </button>
            <button
              onClick={handleLogout}
              title="Sair da Conta"
              className="btn-secondary-tactile flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <LogOut className="h-4 w-4 text-[#856E64]" />
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal do Painel */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* Stats Cards - Layout Tátil de Alto Contraste */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Card Destaque Grande (7 Colunas) */}
          <div className="md:col-span-7 card-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#C85A17]">
                <TrendingUp className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider font-sans-heading">
                  Evolução Ponderada Global
                </span>
              </div>
              <span className="rounded-full bg-[#FAF7F2] px-3 py-1 text-xs font-bold text-[#1F140E] border border-[rgba(45,25,15,0.1)]">
                {projects.length} Obra(s) Ativa(s)
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-serif-editorial text-5xl sm:text-6xl font-normal text-[#1F140E]">
                {projects.length > 0
                  ? Math.round(
                      projects.reduce((acc, curr) => acc + (curr.progress?.percentage || 0), 0) /
                        projects.length
                    )
                  : 0}
                %
              </span>
              <span className="text-xs text-[#856E64] font-medium">conclusão média ponderada</span>
            </div>

            <p className="mt-2 text-xs text-[#5C453B] max-w-md leading-relaxed">
              Média calculada com base na complexidade e pesos individuais das etapas de todas as suas obras ativas.
            </p>

            {/* Barra de Progresso Tátil */}
            <div className="mt-6 pt-4 border-t border-[rgba(45,25,15,0.08)]">
              <div className="h-3 w-full bg-[#EDE4D8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C85A17] to-[#A25265] rounded-full transition-all duration-700"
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
            {/* Card Menor 1: Em Canteiro */}
            <div className="interactive-card card-surface rounded-3xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#C85A17]">
                  <HardHat className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                    Em Canteiro
                  </span>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#C85A17] animate-pulse" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <p className="font-serif-editorial text-3xl font-bold text-[#1F140E]">
                  {projects.filter((p) => p.status === "IN_PROGRESS").length}
                </p>
                <span className="text-xs text-[#856E64]">obras em execução</span>
              </div>
            </div>

            {/* Card Menor 2: Total Acervo */}
            <div className="interactive-card card-surface rounded-3xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#1F140E]">
                  <Layers className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                    Acervo Completo
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#856E64]">UUID Seguro</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <p className="font-serif-editorial text-3xl font-bold text-[#1F140E]">
                  {projects.length}
                </p>
                <span className="text-xs text-[#856E64]">projetos arquivados/ativos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Obras */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif-editorial text-xl font-bold text-[#1F140E]">
              Obras e Reformas do Escritório
            </h2>
            <span className="text-xs text-[#856E64] font-medium">{projects.length} obra(s) no total</span>
          </div>

          {projects.length === 0 ? (
            <div className="card-surface flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[rgba(45,25,15,0.18)] p-12 text-center">
              <Building2 className="h-12 w-12 text-[#856E64]" />
              <h3 className="font-serif-editorial mt-4 text-lg font-bold text-[#1F140E]">
                Nenhuma obra cadastrada ainda
              </h3>
              <p className="mt-1 max-w-md text-xs text-[#5C453B]">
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
                <div
                  key={project.id}
                  className="interactive-card card-surface group flex flex-col justify-between overflow-hidden rounded-3xl"
                >
                  <div>
                    {/* Imagem de Capa */}
                    <div className="relative h-44 w-full overflow-hidden bg-[#EDE4D8]">
                      <img
                        src={project.coverImageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"}
                        alt={project.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                      
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#C85A17] shadow-sm border border-[rgba(45,25,15,0.1)]">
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
                      <h3 className="font-serif-editorial text-base font-bold text-[#1F140E] transition group-hover:text-[#C85A17]">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#856E64] line-clamp-1">
                        {project.address || "Endereço não informado"}
                      </p>

                      <div className="mt-4 border-t border-[rgba(45,25,15,0.08)] pt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#856E64]">Cliente:</span>
                          <span className="font-bold text-[#1F140E]">{project.clientName || "Não vinculado"}</span>
                        </div>
                      </div>

                      {/* Barra de Progresso Ponderado */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1.5 font-medium">
                          <span className="text-[#5C453B]">Progresso Ponderado</span>
                          <span className="font-bold text-[#C85A17] font-mono">{project.progress?.percentage || 0}%</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EDE4D8]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C85A17] to-[#A25265] transition-all duration-500"
                            style={{ width: `${project.progress?.percentage || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rodapé do Card com Ações Táteis */}
                  <div className="border-t border-[rgba(45,25,15,0.08)] bg-[#FAF7F2] p-4">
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
                        <span className="text-[rgba(45,25,15,0.2)]">•</span>
                        <Link
                          href={`/acompanhar/${project.magicToken}?preview=true`}
                          className="text-xs text-[#5C453B] hover:text-[#1F140E] transition flex items-center gap-1 font-bold"
                        >
                          <span>Ver Portal</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>

                      <Link
                        href={`/dashboard/obras/${project.id}`}
                        className="btn-tactile flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm"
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

      {/* Modal Criar Nova Obra com Animação Tátil */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-lg card-surface rounded-3xl p-6 shadow-2xl modal-card-slide">
            <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-4">
              <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">Cadastrar Nova Obra</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#856E64] hover:text-[#1F140E]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Nome do Projeto / Obra *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Reforma Apto Moema 180m²"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Endereço da Obra</label>
                <input
                  type="text"
                  placeholder="Ex: Av. Ibirapuera, 2000 - Moema, SP"
                  value={newProjectAddress}
                  onChange={(e) => setNewProjectAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F140E]">Nome do Cliente</label>
                  <input
                    type="text"
                    placeholder="Ex: Dr. Fernando"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F140E]">E-mail do Cliente</label>
                  <input
                    type="email"
                    placeholder="cliente@email.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F140E]">Data de Início Prevista</label>
                  <input
                    type="date"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F140E]">Data de Término Prevista</label>
                  <input
                    type="date"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAF7F2] p-3 text-xs text-[#5C453B] border border-[rgba(45,25,15,0.1)]">
                💡 <span className="font-bold text-[#1F140E]">As 7 etapas padrão de arquitetura</span> serão configuradas automaticamente com pesos equilibrados.
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {submitting ? "Cadastrando..." : "Criar Obra"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rodapé LGPD do Painel */}
      <footer className="mt-16 border-t border-[rgba(45,25,15,0.08)] py-8 text-center text-xs text-[#856E64]">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/privacidade" className="hover:underline">Privacidade</Link>
          <span>•</span>
          <Link href="/termos" className="hover:underline">Termos de Uso</Link>
          <span>•</span>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="text-stone-500 hover:text-rose-600 font-medium transition-colors"
          >
            Excluir minha conta (LGPD)
          </button>
        </div>
      </footer>

      {/* Modal Exclusão de Conta (LGPD) */}
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        isOwner={user?.role === "OWNER"}
      />
    </div>
  );
}
