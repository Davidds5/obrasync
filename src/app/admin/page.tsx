"use client";

import { useEffect, useState } from "react";
import { AdminMetrics } from "@/components/admin/AdminMetrics";
import { AdminTenantsTable } from "@/components/admin/AdminTenantsTable";
import { AdminBannerManager } from "@/components/admin/AdminBannerManager";
import { AdminConfirmModal } from "@/components/admin/AdminConfirmModal";
import { useAdminActions } from "@/hooks/useAdminActions";
import { safeReadApiResponse } from "@/lib/safe-fetch";

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [activeBanner, setActiveBanner] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bannerMessage, setBannerMessage] = useState("");
  const [bannerType, setBannerType] = useState("INFO");

  const {
    actionLoading,
    setActionLoading,
    feedback,
    setFeedback,
    modalState,
    setModalState,
    openConfirmModal,
    handleExecuteConfirmedAction,
  } = useAdminActions(() => {
    loadDashboardData();
  });

  async function loadDashboardData() {
    setLoading(true);
    try {
      const [metricsRes, tenantsRes, bannerRes] = await Promise.all([
        fetch("/api/admin/metrics"),
        fetch(`/api/admin/tenants?status=${statusFilter}&search=${search}`),
        fetch("/api/admin/banner"),
      ]);

      if (metricsRes.ok) {
        const d = await metricsRes.json();
        setMetrics(d.metrics);
      }
      if (tenantsRes.ok) {
        const d = await tenantsRes.json();
        setTenants(d.tenants);
      }
      if (bannerRes.ok) {
        const d = await bannerRes.json();
        setActiveBanner(d.banner);
        if (d.banner) {
          setBannerMessage(d.banner.message);
          setBannerType(d.banner.type);
        }
      }
    } catch {
      setFeedback({ type: "error", msg: "Erro ao conectar com a API Administrativa." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, [statusFilter]);

  async function handleSaveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!bannerMessage.trim()) return;
    setActionLoading("banner");
    try {
      const res = await fetch("/api/admin/banner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: bannerMessage, type: bannerType }),
      });
      const result = await safeReadApiResponse(res, "Falha ao publicar banner.");
      if (result.ok && result.data) {
        setFeedback({ type: "success", msg: result.data.message });
        loadDashboardData();
      } else {
        setFeedback({ type: "error", msg: result.error || "Erro ao publicar banner." });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      setFeedback({ type: "error", msg });
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-bold shadow-md border toast-animated ${
            feedback.type === "success"
              ? "bg-[#EBF7EE] border-[#22C55E]/40 text-[#15803D]"
              : "bg-[#FDECEC] border-[#EF4444]/40 text-[#DC2626]"
          }`}
        >
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)} className="underline ml-4 text-xs font-bold">
            Fechar
          </button>
        </div>
      )}

      {/* 1. Métricas Globais da Plataforma */}
      <AdminMetrics
        metrics={metrics}
        loading={loading}
        onRefresh={loadDashboardData}
      />

      {/* 2. Gestão de Escritórios (Tenants) */}
      <AdminTenantsTable
        tenants={tenants}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        actionLoading={actionLoading}
        onOpenConfirmModal={openConfirmModal}
      />

      {/* 3. Banner Global de Avisos */}
      <AdminBannerManager
        activeBanner={activeBanner}
        bannerMessage={bannerMessage}
        setBannerMessage={setBannerMessage}
        bannerType={bannerType}
        setBannerType={setBannerType}
        actionLoading={actionLoading}
        onSaveBanner={handleSaveBanner}
        onDeleteBanner={() => openConfirmModal("DELETE_BANNER")}
      />

      {/* 4. Modal de Confirmação Seguro */}
      <AdminConfirmModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        description={modalState.description}
        confirmButtonText={modalState.confirmButtonText}
        confirmButtonColor={modalState.confirmButtonColor}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleExecuteConfirmedAction}
      />
    </div>
  );
}
