"use client";

import { useEffect, useState } from "react";
import { AdminMetrics } from "@/components/admin/AdminMetrics";
import { AdminTenantsTable } from "@/components/admin/AdminTenantsTable";
import { AdminBannerManager } from "@/components/admin/AdminBannerManager";
import { AdminConfirmModal } from "@/components/admin/AdminConfirmModal";

interface ConfirmModalState {
  isOpen: boolean;
  type: "EXTEND_TRIAL" | "UPGRADE_PRO" | "BLOCK" | "UNBLOCK" | "DELETE_BANNER" | null;
  tenantId?: string;
  tenantName?: string;
  title: string;
  description: string;
  confirmButtonText: string;
  confirmButtonColor: "amber" | "emerald" | "rose";
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [activeBanner, setActiveBanner] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bannerMessage, setBannerMessage] = useState("");
  const [bannerType, setBannerType] = useState("INFO");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // 🛡️ Estado do Modal de Confirmação Seguro
  const [modalState, setModalState] = useState<ConfirmModalState>({
    isOpen: false,
    type: null,
    title: "",
    description: "",
    confirmButtonText: "",
    confirmButtonColor: "amber",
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

  // Abre Modal de Confirmação
  function openConfirmModal(
    type: "EXTEND_TRIAL" | "UPGRADE_PRO" | "BLOCK" | "UNBLOCK" | "DELETE_BANNER",
    tenantId?: string,
    tenantName?: string
  ) {
    if (type === "EXTEND_TRIAL") {
      setModalState({
        isOpen: true,
        type: "EXTEND_TRIAL",
        tenantId,
        tenantName,
        title: "Estender Período de Testes?",
        description: `Deseja estender o período de testes do escritório "${tenantName}" por mais 30 dias? Um e-mail de notificação será enviado automaticamente para a arquiteta.`,
        confirmButtonText: "Sim, Adicionar +30 Dias",
        confirmButtonColor: "amber",
      });
    } else if (type === "UPGRADE_PRO") {
      setModalState({
        isOpen: true,
        type: "UPGRADE_PRO",
        tenantId,
        tenantName,
        title: "Confirmar Upgrade para Plano PRO?",
        description: `Confirmar a promoção de "${tenantName}" para o plano PRO ATIVO? Certifique-se de que o pagamento da assinatura foi devidamente validado. Um e-mail de boas-vindas será enviado.`,
        confirmButtonText: "Confirmar Assinatura PRO",
        confirmButtonColor: "emerald",
      });
    } else if (type === "BLOCK") {
      setModalState({
        isOpen: true,
        type: "BLOCK",
        tenantId,
        tenantName,
        title: "Bloquear Acesso do Escritório?",
        description: `ATENÇÃO: Tem certeza de que deseja bloquear o acesso de "${tenantName}"? A arquiteta e todos os clientes vinculados perderão acesso à plataforma imediatamente até o desbloqueio.`,
        confirmButtonText: "Bloquear Acesso Imediatamente",
        confirmButtonColor: "rose",
      });
    } else if (type === "UNBLOCK") {
      setModalState({
        isOpen: true,
        type: "UNBLOCK",
        tenantId,
        tenantName,
        title: "Desbloquear Acesso do Escritório?",
        description: `Deseja restaurar o acesso à plataforma para "${tenantName}" e seus clientes?`,
        confirmButtonText: "Sim, Desbloquear Conta",
        confirmButtonColor: "emerald",
      });
    } else if (type === "DELETE_BANNER") {
      setModalState({
        isOpen: true,
        type: "DELETE_BANNER",
        title: "Remover Aviso Global?",
        description: "Deseja remover o banner de aviso ativo do topo de todas as páginas da plataforma?",
        confirmButtonText: "Remover Aviso",
        confirmButtonColor: "rose",
      });
    }
  }

  // Executa a Ação Confirmada no Modal
  async function handleExecuteConfirmedAction() {
    const { type, tenantId } = modalState;
    setModalState((prev) => ({ ...prev, isOpen: false }));

    if (!type) return;

    if (type === "EXTEND_TRIAL" && tenantId) {
      setActionLoading(`extend-${tenantId}`);
      try {
        const res = await fetch(`/api/admin/tenants/${tenantId}/extend-trial`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ days: 30 }),
        });
        const data = await res.json();
        if (res.ok) {
          setFeedback({ type: "success", msg: data.message });
          loadDashboardData();
        } else {
          setFeedback({ type: "error", msg: data.error });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        setFeedback({ type: "error", msg });
      } finally {
        setActionLoading(null);
      }
    } else if (type === "UPGRADE_PRO" && tenantId) {
      setActionLoading(`pro-${tenantId}`);
      try {
        const res = await fetch(`/api/admin/tenants/${tenantId}/upgrade-to-pro`, {
          method: "PATCH",
        });
        const data = await res.json();
        if (res.ok) {
          setFeedback({ type: "success", msg: data.message });
          loadDashboardData();
        } else {
          setFeedback({ type: "error", msg: data.error });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        setFeedback({ type: "error", msg });
      } finally {
        setActionLoading(null);
      }
    } else if ((type === "BLOCK" || type === "UNBLOCK") && tenantId) {
      const isBlocking = type === "BLOCK";
      setActionLoading(`block-${tenantId}`);
      try {
        const res = await fetch(`/api/admin/tenants/${tenantId}/block`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ block: isBlocking }),
        });
        const data = await res.json();
        if (res.ok) {
          setFeedback({ type: "success", msg: data.message });
          loadDashboardData();
        } else {
          setFeedback({ type: "error", msg: data.error });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        setFeedback({ type: "error", msg });
      } finally {
        setActionLoading(null);
      }
    } else if (type === "DELETE_BANNER") {
      setActionLoading("delete-banner");
      try {
        const res = await fetch("/api/admin/banner", { method: "DELETE" });
        const data = await res.json();
        if (res.ok) {
          setFeedback({ type: "success", msg: data.message });
          setBannerMessage("");
          loadDashboardData();
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        setFeedback({ type: "error", msg });
      } finally {
        setActionLoading(null);
      }
    }
  }

  // Salvar Banner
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
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", msg: data.message });
        loadDashboardData();
      } else {
        setFeedback({ type: "error", msg: data.error });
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
