"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Compass,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Layers,
  FileText,
  Sparkles,
  MapPin,
  Building2,
  ChevronRight,
  ExternalLink,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export default function ClientPortalPage({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = use(params);
  const token = resolvedParams.token;

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"diary" | "stages" | "docs">("diary");
  const [isArchitectViewing, setIsArchitectViewing] = useState(false);

  useEffect(() => {
    fetchClientPortal();
    checkIfArchitectLoggedIn();
  }, [token]);

  const checkIfArchitectLoggedIn = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        setIsArchitectViewing(true);
      }
    } catch {
      setIsArchitectViewing(false);
    }
  };

  const fetchClientPortal = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/client/portal/${token}`);
      if (!res.ok) {
        throw new Error("Obra não encontrada");
      }
      const data = await res.json();
      setProject(data.project);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] text-slate-300">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
          <span>Carregando seu espaço da obra...</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060913] px-4 text-center text-white">
        <Compass className="h-12 w-12 text-slate-600 mb-3" />
        <h2 className="font-heading text-xl font-bold">Link de Acompanhamento Inválido</h2>
        <p className="mt-2 text-sm text-slate-400">
          Não conseguimos encontrar esta obra. Verifique o link enviado pela sua arquiteta ou escritório.
        </p>
      </div>
    );
  }

  const { tenant, progress } = project;

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 selection:bg-teal-500 selection:text-white antialiased">
      {/* Banner de Modo de Pré-visualização da Arquiteta (Só aparece se a arquiteta estiver logada) */}
      {isArchitectViewing && (
        <div className="sticky top-0 z-50 flex items-center justify-between border-b border-teal-500/30 bg-teal-950/90 px-6 py-2.5 text-xs text-teal-200 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
            <span>
              <strong>Modo de Pré-visualização:</strong> Você está vendo exatamente o que seu cliente enxerga.
            </span>
          </div>

          <button
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.location.href = "/dashboard";
              }
            }}
            className="flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1 text-xs font-bold text-slate-950 shadow transition hover:bg-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar ao Painel da Arquiteta</span>
          </button>
        </div>
      )}

      {/* Branding Header do Escritório */}
      <header className="border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {tenant?.logoUrl ? (
              <img src={tenant.logoUrl} alt={tenant.name} className="h-10 w-10 rounded-xl object-cover" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white font-bold">
                {tenant?.name?.charAt(0) || "A"}
              </div>
            )}
            <div>
              <h1 className="font-heading text-base font-bold text-white leading-tight">{tenant?.name}</h1>
              <p className="text-[11px] text-teal-400 font-medium">Portal Exclusivo do Cliente</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300 border border-slate-800">
              Acompanhamento 24/7
            </div>
          </div>
        </div>
      </header>

      {/* Hero da Obra */}
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 shadow-2xl">
          {/* Capa */}
          <div className="relative h-48 w-full bg-slate-900 sm:h-64">
            <img
              src={project.coverImageUrl}
              alt={project.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6">
              <div className="flex items-center gap-2 text-xs font-medium text-teal-300">
                <MapPin className="h-3.5 w-3.5" />
                <span>{project.address || "Local da Obra"}</span>
              </div>
              <h2 className="font-heading mt-1 text-2xl font-black text-white sm:text-3xl">
                {project.name}
              </h2>
            </div>
          </div>

          {/* Card de Progresso Geral */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                  Evolução da Obra
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-black text-teal-400">
                    {progress?.percentage || 0}%
                  </span>
                  <span className="text-sm font-medium text-slate-400">concluído</span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs text-slate-400">Previsão de Entrega:</span>
                <p className="font-heading text-sm font-bold text-white">
                  {project.endDateExpected
                    ? new Date(project.endDateExpected).toLocaleDateString("pt-BR", {
                        month: "long",
                        year: "numeric",
                      })
                    : "Em definição"}
                </p>
              </div>
            </div>

            {/* Barra de Progresso Suave */}
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-1000"
                style={{ width: `${progress?.percentage || 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Trilho de Etapas Resumido (Visual Timeline) */}
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-300">
            Fases do Projeto
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {project.stages.map((stage: any, idx: number) => {
              const isCompleted = stage.status === "COMPLETED";
              const isInProgress = stage.status === "IN_PROGRESS";

              return (
                <div
                  key={stage.id}
                  className={`rounded-xl border p-3.5 transition ${
                    isCompleted
                      ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-300"
                      : isInProgress
                      ? "border-teal-500/40 bg-teal-950/30 text-teal-200 shadow-lg shadow-teal-950"
                      : "border-slate-800 bg-slate-950/60 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Etapa {idx + 1}</span>
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : isInProgress ? (
                      <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs font-bold text-white line-clamp-2">{stage.name}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tabs de Conteúdo */}
        <div className="mt-8 flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab("diary")}
            className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition ${
              activeTab === "diary"
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📸 Diário de Obra</span>
          </button>

          <button
            onClick={() => setActiveTab("docs")}
            className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition ${
              activeTab === "docs"
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📁 Documentos ({project.documents.length})</span>
          </button>
        </div>

        {/* FEED DO DIÁRIO DE OBRA */}
        {activeTab === "diary" && (
          <div className="mt-6 space-y-6">
            {project.updates.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 p-8 text-center text-sm text-slate-400">
                Nenhuma atualização recente postada no diário ainda.
              </div>
            ) : (
              project.updates.map((update: any) => (
                <div
                  key={update.id}
                  className="rounded-3xl border border-slate-850 bg-slate-900/60 p-6 shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                    <div>
                      <h4 className="font-heading text-lg font-bold text-white">{update.title}</h4>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {new Date(update.createdAt).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                        {update.stage && ` • ${update.stage}`}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-300 leading-relaxed sm:text-base">
                    {update.description}
                  </p>

                  {update.images && update.images.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {update.images.map((img: string, i: number) => (
                        <div
                          key={i}
                          className="group relative h-64 overflow-hidden rounded-2xl bg-slate-950 shadow-md"
                        >
                          <img
                            src={img}
                            alt="Foto do Diário"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* DOCUMENTOS */}
        {activeTab === "docs" && (
          <div className="mt-6 space-y-3">
            {project.documents.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 p-8 text-center text-sm text-slate-400">
                Nenhum documento anexado ainda.
              </div>
            ) : (
              project.documents.map((doc: any) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-850 bg-slate-900/60 p-5 transition hover:border-slate-700"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-950 text-teal-400 border border-teal-800/40">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{doc.name}</h4>
                      <p className="text-xs text-slate-400">
                        Disponibilizado em {new Date(doc.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>

                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400"
                  >
                    <span>Abrir PDF</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Footer Minimalista */}
      <footer className="mt-16 border-t border-slate-900 py-8 text-center text-xs text-slate-500">
        Plataforma {tenant?.name} • Desenvolvido com ObraSync
      </footer>
    </div>
  );
}
