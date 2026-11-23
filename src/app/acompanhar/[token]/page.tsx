"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { PortalHeader } from "@/components/client-portal/PortalHeader";
import { PortalCoverCard } from "@/components/client-portal/PortalCoverCard";
import { PortalTabsNav, PortalTabType } from "@/components/client-portal/PortalTabsNav";
import { PortalFeedTab } from "@/components/client-portal/PortalFeedTab";
import { PortalStagesTab } from "@/components/client-portal/PortalStagesTab";
import { PortalDocumentsTab } from "@/components/client-portal/PortalDocumentsTab";
import { PortalPhotoModal } from "@/components/client-portal/PortalPhotoModal";

export default function ClientPortalPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const isPreviewMode = searchParams.get("preview") === "true";

  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTabType>("feed");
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
  const isDemo =
    token === "demo" ||
    tenant.name?.toLowerCase().includes("mariana rios") ||
    tenant.slug?.toLowerCase().includes("mariana");

  return (
    <div className="min-h-screen min-h-[100dvh] text-[#141416] antialiased pb-32 sm:pb-28 pb-[calc(140px+env(safe-area-inset-bottom))] selection:bg-[#18181B] selection:text-white bg-[#FBFBFA]">
      {/* Barra de Retorno Exclusiva da Arquiteta */}
      {isPreviewMode && isArchitectLogged && (
        <div className="bg-[#18181B] text-[#FAF6F0] px-3.5 sm:px-6 py-2 text-xs flex items-center justify-between gap-2.5 border-b border-stone-800 animate-in fade-in duration-200">
          <div className="flex items-center gap-1.5 text-stone-300 min-w-0">
            <span className="shrink-0 text-sm">👁️</span>
            <span className="text-[11px] sm:text-xs font-medium truncate">
              <span className="hidden sm:inline">Modo Pré-visualização: você está conferindo como o seu cliente enxerga este portal.</span>
              <span className="sm:hidden font-semibold">Prévia do Portal do Cliente</span>
            </span>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 font-bold text-stone-200 hover:text-white transition shrink-0 whitespace-nowrap text-[11px] sm:text-xs bg-stone-800/90 hover:bg-stone-700 px-2.5 py-1 rounded-lg border border-stone-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar</span>
            <span className="hidden sm:inline">ao Painel</span>
          </Link>
        </div>
      )}

      {/* Header do Portal do Cliente */}
      <PortalHeader
        tenantName={tenant.name}
        progressPercentage={progress.percentage}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        isDemo={isDemo}
      />

      {/* Main Container */}
      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-6">
        <PortalCoverCard
          project={project}
          tenantName={tenant.name}
          progressPercentage={progress.percentage}
          isDemo={isDemo}
        />

        <PortalTabsNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          updatesCount={project.updates?.length || 0}
          stagesCount={project.stages?.length || 0}
          documentsCount={project.documents?.length || 0}
        />

        {activeTab === "feed" && (
          <PortalFeedTab
            updates={project.updates || []}
            pagination={project.pagination}
            loadingMore={loadingMore}
            onLoadMore={loadMoreUpdates}
            onSelectPhoto={(url) => setSelectedPhotoModal(url)}
          />
        )}

        {activeTab === "stages" && (
          <PortalStagesTab stages={project.stages || []} />
        )}

        {activeTab === "documents" && (
          <PortalDocumentsTab documents={project.documents || []} />
        )}
      </main>

      {/* Modal de Foto em Alta Resolução */}
      <PortalPhotoModal
        photoUrl={selectedPhotoModal}
        onClose={() => setSelectedPhotoModal(null)}
      />
    </div>
  );
}
