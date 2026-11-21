"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Compass,
  CheckCircle2,
  FileText,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Download,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export default function ClientPortalPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const isPreviewMode = searchParams.get("preview") === "true";

  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "stages" | "documents">("feed");
  const [isArchitectLogged, setIsArchitectLogged] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedPhotoModal, setSelectedPhotoModal] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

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
      const res = await fetch(`/api/client/portal/${token}?page=1&limit=6`);
      if (!res.ok) {
        throw new Error("Portal não encontrado ou link expirado.");
      }
      const data = await res.json();
      setPortalData(data);
      setCurrentPage(1);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Portal não encontrado ou link expirado.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientPortal();
    if (isPreviewMode) {
      checkIfArchitectIsLogged();
    }
  }, [token, isPreviewMode]);

  const loadMoreUpdates = async () => {
    if (loadingMore) return;
    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      const res = await fetch(`/api/client/portal/${token}?page=${nextPage}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        const newUpdates = data.project?.updates || [];
        setPortalData((prev: any) => ({
          ...prev,
          project: {
            ...prev.project,
            updates: [...(prev.project?.updates || []), ...newUpdates],
            pagination: data.project?.pagination,
          },
        }));
        setCurrentPage(nextPage);
      }
    } catch (err) {
      console.error("Erro ao carregar mais relatos:", err);
    } finally {
      setLoadingMore(false);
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
    <div className="min-h-screen text-[#141416] antialiased pb-20 selection:bg-[#18181B] selection:text-white bg-[#FBFBFA]">
      {/* Barra de Retorno Exclusiva da Arquiteta (Apenas em modo Preview do Painel) */}
      {isPreviewMode && isArchitectLogged && (
        <div className="bg-[#18181B] text-[#FAF6F0] px-6 py-2 text-xs flex items-center justify-between border-b border-stone-800 animate-in fade-in duration-200">
          <span className="font-medium flex items-center gap-1.5 text-stone-300">
            👁️ Modo Pré-visualização: você está conferindo como o seu cliente enxerga este portal.
          </span>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 font-bold text-stone-300 hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar ao Painel</span>
          </Link>
        </div>
      )}

      {/* Header do Portal do Cliente */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FBFBFA]/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight text-[#141416]">
                {tenant.name}
              </span>
              <span className="block text-[10px] text-stone-500">Portal do Cliente</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? "Sair da Apresentação" : "Modo Apresentação (Tela Cheia)"}
              className="btn-secondary-tactile flex h-8 w-8 items-center justify-center rounded-xl text-stone-600"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-800 border border-stone-200">
              {progress.percentage}% Concluído
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-6">
        {/* Card de Capa da Obra */}
        <div className="card-surface relative overflow-hidden rounded-3xl shadow-sm border border-stone-200/80">
          <div className="relative h-48 sm:h-64 w-full bg-stone-100">
            <img
              src={project.coverImageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"}
              alt={project.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-3 py-0.5 text-[11px] font-bold text-white border border-white/20">
                  <Sparkles className="h-3 w-3 text-stone-300" />
                  {tenant.name}
                </span>
                <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
                  {project.name}
                </h2>
                <p className="text-xs text-stone-300 mt-0.5">{project.address || "São Paulo, SP"}</p>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                <span className="text-[10px] text-stone-300 uppercase tracking-wider font-semibold">
                  Cliente
                </span>
                <p className="text-sm font-bold text-white">{project.clientName || "Cliente Especial"}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex justify-between text-xs font-bold text-[#141416] mb-2">
              <span>Evolução Geral da Obra</span>
              <span className="text-[#141416] font-mono text-sm">{progress.percentage}%</span>
            </div>
            <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
              <div
                className="h-full bg-gradient-to-r from-[#18181B] to-[#786452] rounded-full progress-animated"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Abas Estilo Feed Mobile-Friendly com Física Tátil */}
        <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl bg-zinc-100 p-1.5 border border-zinc-200">
          <button
            onClick={() => setActiveTab("feed")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "feed"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <span>Diário</span>
            <span className="opacity-80 font-mono">({project.updates?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab("stages")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "stages"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <span>Etapas</span>
            <span className="opacity-80 font-mono">({project.stages?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "documents"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <span>Plantas</span>
            <span className="opacity-80 font-mono">({project.documents?.length || 0})</span>
          </button>
        </div>

        {/* Aba 1: Feed de Fotos e Diário */}
        {activeTab === "feed" && (
          <div className="mt-6 space-y-6 tab-content-fade">
            {project.updates?.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-xs text-stone-500 shadow-sm">
                Nenhum relato publicado pela arquiteta ainda. Em breve novas atualizações aparecerão aqui!
              </div>
            ) : (
              project.updates.map((update: any, index: number) => (
                <ScrollReveal key={update.id} delay={index * 60}>
                  <div
                    className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm interactive-card"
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

                  {/* Fotos em Grade Agradável com Zoom e Download */}
                  {((update.photos && update.photos.length > 0) || (update.images && update.images.length > 0)) && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(update.photos || update.images || []).map((photo: any, pIdx: number) => {
                        const url = typeof photo === "string" ? photo : photo.photoUrl;
                        return (
                          <div
                            key={photo.id || pIdx}
                            onClick={() => setSelectedPhotoModal(url)}
                            className="group relative overflow-hidden rounded-2xl bg-stone-100 border border-stone-200 cursor-pointer"
                          >
                            <img
                              src={url}
                              alt="Foto da obra"
                              className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/20 flex items-center justify-center">
                              <span className="opacity-0 group-hover:opacity-100 transition duration-200 rounded-full bg-stone-900/80 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-white shadow-lg flex items-center gap-1.5">
                                <Maximize2 className="h-3.5 w-3.5" />
                                <span>Ver em Alta Resolução</span>
                              </span>
                            </div>
                            <a 
                              href={url} 
                              download 
                              onClick={(e) => e.stopPropagation()}
                              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-md text-stone-900 hover:bg-amber-900 hover:text-white transition opacity-0 group-hover:opacity-100"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                </ScrollReveal>
              ))
            )}

            {/* Botão de Paginação Incremental (Carregar Mais) */}
            {project.pagination?.hasMore && (
              <div className="pt-2 text-center">
                <button
                  onClick={loadMoreUpdates}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-6 py-3 text-xs font-bold text-stone-800 shadow-sm transition hover:bg-stone-50 hover:border-amber-800 hover:text-amber-900 disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-amber-900 border-t-transparent" />
                      <span>Buscando relatos anteriores...</span>
                    </>
                  ) : (
                    <span>Carregar relatos anteriores ({project.pagination.total - project.updates.length} restantes)</span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Aba 2: Cronograma */}
        {activeTab === "stages" && (
          <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm tab-content-fade">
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
          <div className="mt-6 space-y-4 tab-content-fade">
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

      {/* Modal de Foto em Alta Resolução (Zoom & Download) */}
      {selectedPhotoModal && (
        <div 
          onClick={() => setSelectedPhotoModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md modal-overlay-fade"
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-3xl bg-stone-950 p-2 shadow-2xl modal-card-slide" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              <a
                href={selectedPhotoModal}
                download
                className="flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white hover:text-stone-900 transition shadow-lg"
              >
                <Download className="h-4 w-4" />
                <span>Baixar Foto</span>
              </a>
              <button
                onClick={() => setSelectedPhotoModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white hover:text-stone-900 transition shadow-lg"
              >
                ✕
              </button>
            </div>
            <img
              src={selectedPhotoModal}
              alt="Foto em alta resolução da obra"
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
