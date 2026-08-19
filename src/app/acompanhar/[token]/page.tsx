"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Compass,
  CheckCircle2,
  Clock,
  Circle,
  FileText,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Lock,
  ArrowLeft,
} from "lucide-react";

export default function ClientPortalPage() {
  const params = useParams();
  const token = params.token as string;

  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "stages" | "documents">("feed");
  const [isArchitectLogged, setIsArchitectLogged] = useState(false);

  useEffect(() => {
    fetchClientPortal();
    checkIfArchitectIsLogged();
  }, [token]);

  const checkIfArchitectIsLogged = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        setIsArchitectLogged(true);
      }
    } catch {
      setIsArchitectLogged(false);
    }
  };

  const fetchClientPortal = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/client/portal/${token}`);
      if (!res.ok) {
        throw new Error("Portal não encontrado ou link expirado.");
      }
      const data = await res.json();
      setPortalData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] text-stone-500">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-800 border-t-transparent" />
          <span>Abrindo o portal da sua obra...</span>
        </div>
      </div>
    );
  }

  if (error || !portalData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f5] p-6 text-center text-stone-800">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="font-heading mt-4 text-xl font-bold text-stone-900">Acesso não encontrado</h2>
        <p className="mt-2 text-xs text-stone-500 max-w-sm">
          O link que você acessou pode estar incorreto ou o escritório desativou temporariamente o portal.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-amber-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-800"
        >
          Voltar ao Início
        </Link>
      </div>
    );
  }

  const project = portalData.project || portalData;
  const tenant = project.tenant || { name: "Escritório de Arquitetura" };
  const progress = project.progress || { percentage: 0, completedCount: 0, totalCount: 0 };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-800 antialiased pb-20 selection:bg-amber-800 selection:text-white">
      {/* Barra de Acesso da Arquiteta */}
      {isArchitectLogged && (
        <div className="bg-amber-900 text-white px-6 py-2 text-xs flex items-center justify-between border-b border-amber-950">
          <span className="font-medium flex items-center gap-1.5">
            👁️ Você está visualizando este portal exatamente como seu cliente vê.
          </span>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 font-bold underline hover:text-amber-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar ao Painel da Arquiteta</span>
          </Link>
        </div>
      )}

      {/* Header do Portal do Cliente */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/90 backdrop-blur-lg shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-900 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading text-sm font-bold tracking-tight text-stone-900">
                {tenant.name}
              </span>
              <span className="block text-[10px] text-stone-500">Portal do Cliente</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-300">
              {progress.percentage}% Concluído
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-4xl px-6 pt-6">
        {/* Card de Capa da Obra */}
        <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="relative h-48 sm:h-64 w-full bg-stone-100">
            <img
              src={project.coverImageUrl}
              alt={project.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/30 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Acompanhamento em Tempo Real
              </span>
              <h1 className="font-heading text-xl sm:text-2xl font-bold mt-1 text-white">
                {project.name}
              </h1>
              <p className="text-xs text-stone-200 mt-1">{project.address || "São Paulo - SP"}</p>
            </div>
          </div>

          {/* Barra de Progresso Real Ponderado */}
          <div className="p-6">
            <div className="flex items-center justify-between text-xs font-semibold mb-2 text-stone-700">
              <span>Evolução Geral da Reforma</span>
              <span className="font-bold text-amber-900">{progress.percentage}% Concluído</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-700 to-amber-900 transition-all duration-700"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-stone-500">
              <span>{progress.completedStages} de {progress.totalStages} etapas concluídas</span>
              <span>Cálculo ponderado por complexidade</span>
            </div>
          </div>
        </div>

        {/* Abas Estilo Feed Mobile-Friendly */}
        <div className="mt-6 grid grid-cols-3 gap-1 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-sm">
          <button
            onClick={() => setActiveTab("feed")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "feed"
                ? "bg-amber-900 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <span>📸 Diário</span>
            <span className="opacity-80">({project.updates?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab("stages")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "stages"
                ? "bg-amber-900 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <span>📋 Etapas</span>
            <span className="opacity-80">({project.stages?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "documents"
                ? "bg-amber-900 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <span>📁 Plantas</span>
            <span className="opacity-80">({project.documents?.length || 0})</span>
          </button>
        </div>

        {/* Aba 1: Feed de Fotos e Diário */}
        {activeTab === "feed" && (
          <div className="mt-6 space-y-6">
            {project.updates?.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-xs text-stone-500 shadow-sm">
                Nenhum relato publicado pela arquiteta ainda. Em breve novas atualizações aparecerão aqui!
              </div>
            ) : (
              project.updates.map((update: any) => (
                <div
                  key={update.id}
                  className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="font-heading text-base font-bold text-stone-900">{update.title}</h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {new Date(update.createdAt).toLocaleDateString("pt-BR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        • {new Date(update.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>

                    {update.stage && (
                      <span className="self-start sm:self-auto rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900 border border-amber-200">
                        {update.stage.name}
                      </span>
                    )}
                  </div>

                  {update.description && (
                    <p className="mt-4 text-xs text-stone-700 leading-relaxed">{update.description}</p>
                  )}

                  {/* Fotos em Grade Agradável */}
                  {((update.photos && update.photos.length > 0) || (update.images && update.images.length > 0)) && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(update.photos || update.images || []).map((photo: any, pIdx: number) => {
                        const url = typeof photo === "string" ? photo : photo.photoUrl;
                        return (
                          <div
                            key={photo.id || pIdx}
                            className="group relative overflow-hidden rounded-2xl bg-stone-100 border border-stone-200"
                          >
                            <img
                              src={url}
                              alt="Foto da obra"
                              className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Aba 2: Cronograma */}
        {activeTab === "stages" && (
          <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm">
            <h3 className="font-heading text-base font-bold text-stone-900 mb-6">Etapas da Reforma</h3>

            <div className="relative border-l-2 border-amber-200 ml-3 sm:ml-4 space-y-6 sm:space-y-8 pl-5 sm:pl-6">
              {project.stages?.map((stage: any, idx: number) => {
                const isCompleted = stage.status === "COMPLETED";
                const isInProgress = stage.status === "IN_PROGRESS";

                return (
                  <div key={stage.id} className="relative">
                    {/* Marcador do Ponto */}
                    <div
                      className={`absolute -left-[31px] sm:-left-[35px] flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border-2 ${
                        isCompleted
                          ? "border-emerald-600 bg-emerald-500 text-white"
                          : isInProgress
                          ? "border-amber-700 bg-amber-800 text-white animate-pulse"
                          : "border-stone-300 bg-white text-stone-400"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <span className="text-[10px] font-bold">{idx + 1}</span>
                      )}
                    </div>

                    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h4 className="font-heading text-sm font-bold text-stone-900 leading-snug">{stage.name}</h4>
                        <span
                          className={`self-start sm:self-auto shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                              : isInProgress
                              ? "bg-amber-50 text-amber-900 border-amber-300"
                              : "bg-stone-100 text-stone-600 border-stone-300"
                          }`}
                        >
                          {isCompleted
                            ? "✓ Concluída"
                            : isInProgress
                            ? "Em Execução"
                            : "Aguardando Início"}
                        </span>
                      </div>

                      {stage.description && (
                        <p className="mt-1.5 text-xs text-stone-600">{stage.description}</p>
                      )}

                      <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-stone-500 border-t border-stone-200/60 pt-2">
                        <span>Peso de Impacto: {stage.weight}</span>
                        <span>
                          {stage.dateExpectedStart
                            ? `${new Date(stage.dateExpectedStart).toLocaleDateString("pt-BR")} até ${
                                stage.dateExpectedEnd
                                  ? new Date(stage.dateExpectedEnd).toLocaleDateString("pt-BR")
                                  : "—"
                              }`
                            : "Cronograma flexível"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Aba 3: Documentos */}
        {activeTab === "documents" && (
          <div className="mt-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-stone-900">Plantas & Documentos Aprovados</h3>

            {project.documents?.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-xs text-stone-500 shadow-sm">
                Nenhum arquivo ou planta disponibilizado no momento.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.documents?.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-heading text-xs font-bold text-stone-900 line-clamp-1">{doc.name}</h4>
                        <p className="text-[10px] text-stone-500 uppercase">
                          {String(doc.type || doc.category || "DOCUMENTO").replace("_", " ")}
                        </p>
                      </div>
                    </div>

                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-stone-100 px-3.5 py-1.5 text-xs font-bold text-stone-800 hover:bg-amber-900 hover:text-white transition"
                    >
                      Abrir PDF
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
