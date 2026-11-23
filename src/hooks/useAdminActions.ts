import { useState } from "react";
import { safeReadApiResponse } from "@/lib/safe-fetch";

export interface ConfirmModalState {
  isOpen: boolean;
  type: "EXTEND_TRIAL" | "UPGRADE_PRO" | "BLOCK" | "UNBLOCK" | "DELETE_BANNER" | null;
  tenantId?: string;
  tenantName?: string;
  title: string;
  description: string;
  confirmButtonText: string;
  confirmButtonColor: "amber" | "emerald" | "rose";
}

export function useAdminActions(onSuccess: () => void) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modalState, setModalState] = useState<ConfirmModalState>({
    isOpen: false,
    type: null,
    title: "",
    description: "",
    confirmButtonText: "",
    confirmButtonColor: "amber",
  });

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
        const result = await safeReadApiResponse(res, "Falha ao estender período de testes.");
        if (result.ok && result.data) {
          setFeedback({ type: "success", msg: result.data.message });
          onSuccess();
        } else {
          setFeedback({ type: "error", msg: result.error || "Erro ao estender período." });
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
        const result = await safeReadApiResponse(res, "Falha ao atualizar para Plano PRO.");
        if (result.ok && result.data) {
          setFeedback({ type: "success", msg: result.data.message });
          onSuccess();
        } else {
          setFeedback({ type: "error", msg: result.error || "Erro ao atualizar plano." });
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
        const result = await safeReadApiResponse(res, "Falha ao alterar status de bloqueio.");
        if (result.ok && result.data) {
          setFeedback({ type: "success", msg: result.data.message });
          onSuccess();
        } else {
          setFeedback({ type: "error", msg: result.error || "Erro ao alterar bloqueio." });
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
        const result = await safeReadApiResponse(res, "Falha ao desativar banner.");
        if (result.ok && result.data) {
          setFeedback({ type: "success", msg: result.data.message });
          onSuccess();
        } else {
          setFeedback({ type: "error", msg: result.error || "Erro ao remover banner." });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        setFeedback({ type: "error", msg });
      } finally {
        setActionLoading(null);
      }
    }
  }

  return {
    actionLoading,
    setActionLoading,
    feedback,
    setFeedback,
    modalState,
    setModalState,
    openConfirmModal,
    handleExecuteConfirmedAction,
  };
}
