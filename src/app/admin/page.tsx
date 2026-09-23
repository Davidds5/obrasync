"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  HardHat,
  Users,
  Activity,
  PlusCircle,
  Sparkles,
  Ban,
  Megaphone,
  RefreshCw,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react";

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
      } catch (err: any) {
        setFeedback({ type: "error", msg: err.message });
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
      } catch (err: any) {
        setFeedback({ type: "error", msg: err.message });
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
      } catch (err: any) {
        setFeedback({ type: "error", msg: err.message });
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
      } catch (err: any) {
        setFeedback({ type: "error", msg: err.message });
      } finally {
        setActionLoading(null);
      }
    }
  }

  // 4. Salvar Banner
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
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setActionLoading(null);
    }
  }

  // 5. Desativar Banner
  async function handleDeleteBanner() {
    if (!confirm("Deseja remover o aviso global do topo do site?")) return;
    setActionLoading("delete-banner");
    try {
      const res = await fetch("/api/admin/banner", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", msg: data.message });
        setBannerMessage("");
        loadDashboardData();
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-bold shadow-md border ${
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

      {/* 1. MÉTRICAS GLOBAIS DA PLATAFORMA */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1F140E] flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#C85A17]" />
              <span>Visão Geral da Plataforma</span>
            </h2>
            <p className="text-xs text-[#856E64]">Métricas consolidadas em tempo real de todos os escritórios</p>
          </div>
          <button
            onClick={loadDashboardData}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#C85A17]" : "text-[#856E64]"}`} />
            <span>Atualizar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Escritórios */}
          <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                  Escritórios
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                  <Building2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                  {metrics?.tenants.total || 0}
                </span>
                <span className="text-xs font-semibold text-[#856E64]">cadastrado(s)</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-[rgba(45,25,15,0.08)]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF7EE] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D] border border-[rgba(21,128,61,0.25)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                {metrics?.tenants.active || 0} PRO
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE4D8] px-2.5 py-0.5 text-[10px] font-bold text-[#C85A17] border border-[rgba(200,90,23,0.3)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C85A17]" />
                {metrics?.tenants.trial || 0} Teste
              </span>
              {metrics?.tenants.blocked > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[10px] font-bold text-[#DC2626] border border-[rgba(220,38,38,0.25)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                  {metrics?.tenants.blocked} Bloq.
                </span>
              )}
            </div>
          </div>

          {/* Card 2: Obras */}
          <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                  Obras em Andamento
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                  <HardHat className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                  {metrics?.projects.active || 0}
                </span>
                <span className="text-xs font-semibold text-[#856E64]">
                  de {metrics?.projects.total || 0} totais
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
              <p className="text-[11px] text-[#856E64] font-medium">Em todos os escritórios ativos</p>
            </div>
          </div>

          {/* Card 3: Clientes */}
          <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                  Clientes Finais
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                  {metrics?.clients.totalInvites || 0}
                </span>
                <span className="text-xs font-semibold text-[#856E64]">links gerados</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
              <p className="text-[11px] text-[#856E64] font-medium">Acompanham obras via WhatsApp</p>
            </div>
          </div>

          {/* Card 4: Tráfego */}
          <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                  Visualizações (30 Dias)
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EBF7EE] text-[#15803D]">
                  <Activity className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-[#15803D] leading-none tabular-nums">
                  {metrics?.totalAccessLast30Days || 0}
                </span>
                <span className="text-xs font-semibold text-[#856E64]">acessos reais</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
              <p className="text-[11px] text-[#856E64] font-medium">Com janela anti-spam de 10 min</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GESTÃO DE ESCRITÓRIOS (TENANTS) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1F140E] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#C85A17]" />
              <span>Escritórios & Clientes Cadastrados</span>
            </h2>
            <p className="text-xs text-[#856E64]">Gerencie planos, estenda períodos de teste ou bloqueie contas</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Filtro Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[rgba(45,25,15,0.15)] bg-white px-3 py-2 text-xs font-bold text-[#1F140E] focus:outline-none shadow-sm"
            >
              <option value="">Todos os Status</option>
              <option value="TRIAL">Em Teste (Trial)</option>
              <option value="ACTIVE">Ativos (PRO)</option>
              <option value="EXPIRED">Trial Expirado</option>
              <option value="BLOCKED">Bloqueados</option>
            </select>
          </div>
        </div>

        {/* Tabela de Escritórios (Desktop) / Cards (Mobile) */}
        <div className="card-surface rounded-3xl overflow-hidden shadow-sm">
          {/* VISUALIZAÇÃO MOBILE */}
          <div className="divide-y divide-[rgba(45,25,15,0.08)] md:hidden">
            {tenants.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#856E64]">
                Nenhum escritório cadastrado.
              </div>
            ) : (
              tenants.map((t) => {
                const isBlocked = t.status === "BLOCKED";
                const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                return (
                  <div key={t.id} className="p-4 space-y-3 interactive-item">
                    {/* Header do Card: Nome e Avatar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center font-bold text-sm text-white shadow-sm"
                          style={{ backgroundColor: t.brandColor || "#C85A17" }}
                        >
                          {t.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-[#1F140E] text-sm leading-tight">{t.name}</p>
                          <p className="text-xs text-[#856E64] mt-0.5">
                            {t.owner ? `${t.owner.name} (${t.owner.email})` : "Sem dono associado"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Informações: Badges, Status Online e Obras */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {/* Status de Conexão em Tempo Real */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                          t.isOnline
                            ? "bg-[#EBF7EE] text-[#15803D] border-[rgba(21,128,61,0.25)]"
                            : "bg-[#F7F3EE] text-[#856E64] border-[rgba(45,25,15,0.1)]"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            t.isOnline ? "bg-[#15803D] animate-pulse" : "bg-stone-400"
                          }`}
                        />
                        {t.lastSeenText}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                          isBlocked
                            ? "bg-[#FDECEC] text-[#DC2626] border-[rgba(220,38,38,0.25)]"
                            : isPro
                            ? "bg-[#EBF7EE] text-[#15803D] border-[rgba(21,128,61,0.25)]"
                            : t.status === "EXPIRED"
                            ? "bg-stone-100 text-stone-600 border-stone-300"
                            : "bg-[#EDE4D8] text-[#C85A17] border-[rgba(200,90,23,0.3)]"
                        }`}
                      >
                        {isBlocked ? "🚫 Bloqueado" : isPro ? "💎 Plano PRO" : t.status === "EXPIRED" ? "⌛ Expirado" : "⏳ 30 Dias Teste"}
                      </span>

                      {/* Contador de Dias */}
                      {isPro ? (
                        <span className="text-[11px] text-[#15803D] font-semibold bg-[#EBF7EE] px-2.5 py-1 rounded-full border border-[rgba(21,128,61,0.25)]">
                          Assinatura Ativa
                        </span>
                      ) : t.daysRemainingTrial !== null ? (
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                            t.daysRemainingTrial > 5
                              ? "bg-[#EDE4D8] text-[#C85A17] border-[rgba(200,90,23,0.3)]"
                              : "bg-[#FDECEC] text-[#DC2626] border-[rgba(220,38,38,0.25)]"
                          }`}
                        >
                          {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                        </span>
                      ) : null}

                      <span className="text-[11px] font-bold text-[#5C453B] bg-[#EDE4D8] px-2.5 py-1 rounded-full">
                        {t.totalProjects} obra(s)
                      </span>
                    </div>

                    {/* Botões de Ação Mobile */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[rgba(45,25,15,0.08)]">
                      <button
                        onClick={() => openConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                        disabled={actionLoading === `extend-${t.id}`}
                        className="btn-secondary-tactile flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl text-[#C85A17]"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span>+30 Dias</span>
                      </button>

                      {!isPro && (
                        <button
                          onClick={() => openConfirmModal("UPGRADE_PRO", t.id, t.name)}
                          disabled={actionLoading === `pro-${t.id}`}
                          className="btn-tactile flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Tornar PRO</span>
                        </button>
                      )}

                      <button
                        onClick={() => openConfirmModal(isBlocked ? "UNBLOCK" : "BLOCK", t.id, t.name)}
                        disabled={actionLoading === `block-${t.id}`}
                        className={`btn-secondary-tactile flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold ${
                          isBlocked
                            ? "text-[#1F140E]"
                            : "text-[#DC2626]"
                        }`}
                        title={isBlocked ? "Desbloquear" : "Bloquear"}
                      >
                        <Ban className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* VISUALIZAÇÃO DESKTOP */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE] text-[#856E64] uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-4 px-5">Escritório & Arquiteta</th>
                  <th className="py-4 px-5">Conexão / Atividade</th>
                  <th className="py-4 px-5">Plano / Status</th>
                  <th className="py-4 px-5">Período de Testes</th>
                  <th className="py-4 px-5">Obras</th>
                  <th className="py-4 px-5 text-right">Ações Rápidas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(45,25,15,0.06)] text-[#1F140E]">
                {tenants.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#856E64]">
                      Nenhum escritório cadastrado com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  tenants.map((t) => {
                    const isBlocked = t.status === "BLOCKED";
                    const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                    return (
                      <tr key={t.id} className="interactive-item hover:bg-[#FAF7F2] transition">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-9 w-9 rounded-2xl flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0"
                              style={{ backgroundColor: t.brandColor || "#C85A17" }}
                            >
                              {t.name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-[#1F140E] text-sm">{t.name}</p>
                              <p className="text-[11px] text-[#856E64]">
                                {t.owner ? `${t.owner.name} (${t.owner.email})` : "Sem dono associado"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Status de Conexão / Atividade */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                              t.isOnline
                                ? "bg-[#EBF7EE] text-[#15803D] border-[rgba(21,128,61,0.25)]"
                                : "bg-[#F7F3EE] text-[#856E64] border-[rgba(45,25,15,0.1)]"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                t.isOnline ? "bg-[#15803D] animate-pulse" : "bg-stone-400"
                              }`}
                            />
                            {t.lastSeenText}
                          </span>
                        </td>

                        <td className="py-4 px-5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border ${
                              isBlocked
                                ? "bg-[#FDECEC] text-[#DC2626] border-[rgba(220,38,38,0.25)]"
                                : isPro
                                ? "bg-[#EBF7EE] text-[#15803D] border-[rgba(21,128,61,0.25)]"
                                : t.status === "EXPIRED"
                                ? "bg-stone-100 text-stone-600 border-stone-300"
                                : "bg-[#EDE4D8] text-[#C85A17] border-[rgba(200,90,23,0.3)]"
                            }`}
                          >
                            {isBlocked ? "🚫 Bloqueado" : isPro ? "💎 Plano PRO" : t.status === "EXPIRED" ? "⌛ Expirado" : "⏳ 30 Dias Teste"}
                          </span>
                        </td>

                        <td className="py-4 px-5 whitespace-nowrap">
                          {isPro ? (
                            <span className="text-[#15803D] font-bold text-xs">Assinatura Ativa</span>
                          ) : t.daysRemainingTrial !== null ? (
                            <div>
                              <span
                                className={`font-bold tabular-nums ${
                                  t.daysRemainingTrial > 5 ? "text-[#C85A17]" : "text-[#DC2626]"
                                }`}
                              >
                                {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                              </span>
                              <p className="text-[10px] text-[#856E64]">
                                {t.trialEndsAt ? new Date(t.trialEndsAt).toLocaleDateString("pt-BR") : "—"}
                              </p>
                            </div>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>

                        <td className="py-4 px-5 font-bold text-[#1F140E] tabular-nums whitespace-nowrap">
                          {t.totalProjects} obra(s)
                        </td>

                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {/* Botão +30 dias */}
                            <button
                              onClick={() => openConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                              disabled={actionLoading === `extend-${t.id}`}
                              className="btn-secondary-tactile flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-xl text-[#C85A17]"
                              title="Adicionar +30 dias de teste grátis"
                            >
                              <PlusCircle className="h-3.5 w-3.5" />
                              <span>+30 Dias</span>
                            </button>

                            {/* Botão Tornar PRO */}
                            {!isPro && (
                              <button
                                onClick={() => openConfirmModal("UPGRADE_PRO", t.id, t.name)}
                                disabled={actionLoading === `pro-${t.id}`}
                                className="btn-tactile flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-xl"
                                title="Promover para PRO Ativo"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Tornar PRO</span>
                              </button>
                            )}

                            {/* Botão Bloquear / Desbloquear */}
                            <button
                              onClick={() => openConfirmModal(isBlocked ? "UNBLOCK" : "BLOCK", t.id, t.name)}
                              disabled={actionLoading === `block-${t.id}`}
                              className={`btn-secondary-tactile flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-xl ${
                                isBlocked
                                  ? "text-[#1F140E]"
                                  : "text-[#DC2626]"
                              }`}
                              title={isBlocked ? "Desbloquear escritório" : "Bloquear escritório"}
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>{isBlocked ? "Desbloquear" : "Bloquear"}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. BANNER GLOBAL DE AVISOS */}
      <section className="card-surface rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1F140E] flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#C85A17]" />
              <span>Banner Global de Avisos</span>
            </h2>
            <p className="text-xs text-[#856E64]">Publique alertas ou notificações que aparecem no topo para todas as arquitetas e clientes</p>
          </div>

          {activeBanner && (
            <button
              onClick={() => openConfirmModal("DELETE_BANNER")}
              disabled={actionLoading === "delete-banner"}
              className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Desativar Aviso Ativo</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSaveBanner} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-[#1F140E] mb-1">
                Mensagem do Aviso *
              </label>
              <input
                type="text"
                value={bannerMessage}
                onChange={(e) => setBannerMessage(e.target.value)}
                placeholder="Ex: Manutenção programada para hoje às 23:00 (duração estimada: 15 min)."
                required
                className="w-full rounded-xl border border-[rgba(45,25,15,0.15)] bg-[#F7F3EE] px-4 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F140E] mb-1">
                Tipo do Alerta
              </label>
              <select
                value={bannerType}
                onChange={(e) => setBannerType(e.target.value)}
                className="w-full rounded-xl border border-[rgba(45,25,15,0.15)] bg-[#F7F3EE] px-3 py-2.5 text-xs font-bold text-[#1F140E] focus:border-[#C85A17] focus:outline-none"
              >
                <option value="INFO">Azul (Informativo / Novidade)</option>
                <option value="AVISO">Amarelo (Aviso de Manutenção)</option>
                <option value="URGENTE">Vermelho (Urgente / Alerta)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading === "banner"}
            className="btn-tactile flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Publicar Aviso Global</span>
          </button>
        </form>
      </section>

      {/* 🛡️ MODAL DE CONFIRMAÇÃO SEGURO */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-overlay-fade">
          <div className="card-surface modal-card-slide relative w-full max-w-md rounded-3xl p-6 space-y-4">
            {/* Botão Fechar */}
            <button
              onClick={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
              className="absolute top-5 right-5 text-[#856E64] hover:text-[#1F140E]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Ícone e Título */}
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  modalState.confirmButtonColor === "rose"
                    ? "bg-[#FDECEC] text-[#DC2626]"
                    : modalState.confirmButtonColor === "emerald"
                    ? "bg-[#EBF7EE] text-[#15803D]"
                    : "bg-[#EDE4D8] text-[#C85A17]"
                }`}
              >
                {modalState.confirmButtonColor === "rose" ? (
                  <AlertTriangle className="h-6 w-6" />
                ) : (
                  <CheckCircle2 className="h-6 w-6" />
                )}
              </div>
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E] leading-tight">
                  {modalState.title}
                </h3>
              </div>
            </div>

            {/* Descrição com Informações Claras */}
            <p className="text-xs text-[#5C453B] leading-relaxed">
              {modalState.description}
            </p>

            {/* Botões de Ação */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[rgba(45,25,15,0.08)]">
              <button
                type="button"
                onClick={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleExecuteConfirmedAction}
                className={`px-4 py-2 text-xs font-bold rounded-xl shadow-md transition text-white ${
                  modalState.confirmButtonColor === "rose"
                    ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                    : modalState.confirmButtonColor === "emerald"
                    ? "bg-[#15803D] hover:bg-[#166534]"
                    : "btn-tactile"
                }`}
              >
                {modalState.confirmButtonText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
