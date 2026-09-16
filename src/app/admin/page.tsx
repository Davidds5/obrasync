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
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-bold shadow-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border border-emerald-300 text-emerald-900"
              : "bg-rose-50 border border-rose-300 text-rose-900"
          }`}
        >
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)} className="underline ml-4">
            Fechar
          </button>
        </div>
      )}

      {/* 1. MÉTRICAS GLOBAIS DA PLATAFORMA */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
              <Activity className="h-5 w-5 text-amber-800" />
              <span>Visão Geral da Plataforma</span>
            </h2>
            <p className="text-xs text-stone-500">Métricas consolidadas em tempo real de todos os escritórios</p>
          </div>
          <button
            onClick={loadDashboardData}
            className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition shadow-sm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-amber-800" : ""}`} />
            <span>Atualizar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Escritórios */}
          <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Escritórios
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Building2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-stone-900 leading-none">
                  {metrics?.tenants.total || 0}
                </span>
                <span className="text-xs font-semibold text-stone-500">cadastrado(s)</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-stone-100">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {metrics?.tenants.active || 0} PRO
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                {metrics?.tenants.trial || 0} Teste
              </span>
              {metrics?.tenants.blocked > 0 && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800 border border-rose-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  {metrics?.tenants.blocked} Bloq.
                </span>
              )}
            </div>
          </div>

          {/* Card 2: Obras */}
          <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Obras em Andamento
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <HardHat className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-stone-900 leading-none">
                  {metrics?.projects.active || 0}
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  de {metrics?.projects.total || 0} totais
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100">
              <p className="text-[11px] text-stone-500 font-medium">Em todos os escritórios ativos</p>
            </div>
          </div>

          {/* Card 3: Clientes */}
          <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Clientes Finais
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-stone-900 leading-none">
                  {metrics?.clients.totalInvites || 0}
                </span>
                <span className="text-xs font-semibold text-stone-500">links gerados</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100">
              <p className="text-[11px] text-stone-500 font-medium">Acompanham obras via WhatsApp</p>
            </div>
          </div>

          {/* Card 4: Tráfego */}
          <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Visualizações (30 Dias)
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Activity className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-emerald-800 leading-none">
                  {metrics?.totalAccessLast30Days || 0}
                </span>
                <span className="text-xs font-semibold text-stone-500">acessos reais</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100">
              <p className="text-[11px] text-stone-500 font-medium">Com janela anti-spam de 10 min</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GESTÃO DE ESCRITÓRIOS (TENANTS) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-800" />
              <span>Escritórios & Clientes Cadastrados</span>
            </h2>
            <p className="text-xs text-stone-500">Gerencie planos, estenda períodos de teste ou bloqueie contas</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Filtro Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 focus:outline-none shadow-sm"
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
        <div className="rounded-3xl border border-stone-200 bg-white shadow-sm overflow-hidden">
          {/* VISUALIZAÇÃO MOBILE (Cards limpos e empilhados perfeitamente) */}
          <div className="divide-y divide-stone-100 md:hidden">
            {tenants.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-400">
                Nenhum escritório cadastrado.
              </div>
            ) : (
              tenants.map((t) => {
                const isBlocked = t.status === "BLOCKED";
                const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                return (
                  <div key={t.id} className="p-4 space-y-3">
                    {/* Header do Card: Nome e Avatar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center font-bold text-sm text-white shadow-sm"
                          style={{ backgroundColor: t.brandColor || "#78350f" }}
                        >
                          {t.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-stone-900 text-sm leading-tight">{t.name}</p>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {t.owner ? `${t.owner.name} (${t.owner.email})` : "Sem dono associado"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Informações: Badges, Status Online e Obras */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {/* Status de Conexão em Tempo Real */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                          t.isOnline
                            ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                            : "bg-stone-50 text-stone-600 border-stone-200"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            t.isOnline ? "bg-emerald-500 animate-pulse" : "bg-stone-400"
                          }`}
                        />
                        {t.lastSeenText}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                          isBlocked
                            ? "bg-rose-50 text-rose-800 border-rose-300"
                            : isPro
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : t.status === "EXPIRED"
                            ? "bg-stone-100 text-stone-600 border-stone-300"
                            : "bg-amber-50 text-amber-900 border-amber-300"
                        }`}
                      >
                        {isBlocked ? "🚫 Bloqueado" : isPro ? "💎 Plano PRO" : t.status === "EXPIRED" ? "⌛ Expirado" : "⏳ 30 Dias Teste"}
                      </span>

                      {/* Contador de Dias */}
                      {isPro ? (
                        <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50/60 px-2 py-1 rounded-md border border-emerald-200">
                          Assinatura Ativa
                        </span>
                      ) : t.daysRemainingTrial !== null ? (
                        <span
                          className={`text-[11px] font-semibold px-2 py-1 rounded-md border ${
                            t.daysRemainingTrial > 5
                              ? "bg-amber-50/60 text-amber-900 border-amber-200"
                              : "bg-rose-50/60 text-rose-800 border-rose-200"
                          }`}
                        >
                          {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                        </span>
                      ) : null}

                      <span className="text-[11px] font-bold text-stone-600 bg-stone-100 px-2 py-1 rounded-md">
                        {t.totalProjects} obra(s)
                      </span>
                    </div>

                    {/* Botões de Ação Mobile */}
                    <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                      <button
                        onClick={() => openConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                        disabled={actionLoading === `extend-${t.id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white py-2 text-xs font-bold text-amber-900 hover:bg-stone-50 shadow-sm"
                      >
                        <PlusCircle className="h-3.5 w-3.5 text-amber-800" />
                        <span>+30 Dias</span>
                      </button>

                      {!isPro && (
                        <button
                          onClick={() => openConfirmModal("UPGRADE_PRO", t.id, t.name)}
                          disabled={actionLoading === `pro-${t.id}`}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-800 shadow-sm"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Tornar PRO</span>
                        </button>
                      )}

                      <button
                        onClick={() => openConfirmModal(isBlocked ? "UNBLOCK" : "BLOCK", t.id, t.name)}
                        disabled={actionLoading === `block-${t.id}`}
                        className={`flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold shadow-sm ${
                          isBlocked
                            ? "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                            : "border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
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

          {/* VISUALIZAÇÃO DESKTOP (Tabela tradicional espaçosa) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Escritório & Arquiteta</th>
                  <th className="py-3.5 px-4">Conexão / Atividade</th>
                  <th className="py-3.5 px-4">Plano / Status</th>
                  <th className="py-3.5 px-4">Período de Testes</th>
                  <th className="py-3.5 px-4">Obras</th>
                  <th className="py-3.5 px-4 text-right">Ações Rápidas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {tenants.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-stone-400">
                      Nenhum escritório cadastrado com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  tenants.map((t) => {
                    const isBlocked = t.status === "BLOCKED";
                    const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                    return (
                      <tr key={t.id} className="hover:bg-stone-50/80 transition">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0"
                              style={{ backgroundColor: t.brandColor || "#78350f" }}
                            >
                              {t.name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-stone-900 text-sm">{t.name}</p>
                              <p className="text-[11px] text-stone-500">
                                {t.owner ? `${t.owner.name} (${t.owner.email})` : "Sem dono associado"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Status de Conexão / Atividade */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                              t.isOnline
                                ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                                : "bg-stone-50 text-stone-600 border-stone-200"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                t.isOnline ? "bg-emerald-500 animate-pulse" : "bg-stone-400"
                              }`}
                            />
                            {t.lastSeenText}
                          </span>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border ${
                              isBlocked
                                ? "bg-rose-50 text-rose-800 border-rose-300"
                                : isPro
                                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                : t.status === "EXPIRED"
                                ? "bg-stone-100 text-stone-600 border-stone-300"
                                : "bg-amber-50 text-amber-900 border-amber-300"
                            }`}
                          >
                            {isBlocked ? "🚫 Bloqueado" : isPro ? "💎 Plano PRO" : t.status === "EXPIRED" ? "⌛ Expirado" : "⏳ 30 Dias Teste"}
                          </span>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap">
                          {isPro ? (
                            <span className="text-emerald-700 font-semibold">Assinatura Ativa</span>
                          ) : t.daysRemainingTrial !== null ? (
                            <div>
                              <span
                                className={`font-bold ${
                                  t.daysRemainingTrial > 5 ? "text-amber-900" : "text-rose-700"
                                }`}
                              >
                                {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                              </span>
                              <p className="text-[10px] text-stone-500">
                                {t.trialEndsAt ? new Date(t.trialEndsAt).toLocaleDateString("pt-BR") : "—"}
                              </p>
                            </div>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>

                        <td className="py-4 px-4 font-semibold text-stone-700 whitespace-nowrap">
                          {t.totalProjects} obra(s)
                        </td>

                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {/* Botão +30 dias */}
                            <button
                              onClick={() => openConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                              disabled={actionLoading === `extend-${t.id}`}
                              className="flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-stone-50 shadow-sm transition"
                              title="Adicionar +30 dias de teste grátis"
                            >
                              <PlusCircle className="h-3.5 w-3.5 text-amber-800" />
                              <span>+30 Dias</span>
                            </button>

                            {/* Botão Tornar PRO */}
                            {!isPro && (
                              <button
                                onClick={() => openConfirmModal("UPGRADE_PRO", t.id, t.name)}
                                disabled={actionLoading === `pro-${t.id}`}
                                className="flex items-center gap-1 rounded-xl bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-800 shadow-sm transition"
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
                              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition shadow-sm ${
                                isBlocked
                                  ? "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                                  : "border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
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
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-amber-800" />
              <span>Banner Global de Avisos</span>
            </h2>
            <p className="text-xs text-stone-500">Publique alertas ou notificações que aparecem no topo para todas as arquitetas e clientes</p>
          </div>

          {activeBanner && (
            <button
              onClick={() => openConfirmModal("DELETE_BANNER")}
              disabled={actionLoading === "delete-banner"}
              className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 shadow-sm transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Desativar Aviso Ativo</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSaveBanner} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Mensagem do Aviso *
              </label>
              <input
                type="text"
                value={bannerMessage}
                onChange={(e) => setBannerMessage(e.target.value)}
                placeholder="Ex: Manutenção programada para hoje às 23:00 (duração estimada: 15 min)."
                required
                className="w-full rounded-xl border border-stone-300 bg-[#faf8f5] px-4 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Tipo do Alerta
              </label>
              <select
                value={bannerType}
                onChange={(e) => setBannerType(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-[#faf8f5] px-3 py-2.5 text-xs font-bold text-stone-700 focus:border-amber-800 focus:outline-none"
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
            className="flex items-center gap-2 rounded-xl bg-amber-900 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-950/15 hover:bg-amber-800 transition"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Publicar Aviso Global</span>
          </button>
        </form>
      </section>

      {/* 🛡️ MODAL DE CONFIRMAÇÃO SEGURO (ZERO AÇÕES ACIDENTAIS) */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4">
            {/* Botão Fechar */}
            <button
              onClick={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-700"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Ícone e Título */}
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  modalState.confirmButtonColor === "rose"
                    ? "bg-rose-100 text-rose-700"
                    : modalState.confirmButtonColor === "emerald"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                {modalState.confirmButtonColor === "rose" ? (
                  <AlertTriangle className="h-6 w-6" />
                ) : (
                  <CheckCircle2 className="h-6 w-6" />
                )}
              </div>
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-stone-900 leading-tight">
                  {modalState.title}
                </h3>
              </div>
            </div>

            {/* Descrição com Informações Claras */}
            <p className="text-xs text-stone-600 leading-relaxed">
              {modalState.description}
            </p>

            {/* Botões de Ação */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition shadow-sm"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleExecuteConfirmedAction}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition ${
                  modalState.confirmButtonColor === "rose"
                    ? "bg-rose-700 hover:bg-rose-800 shadow-rose-900/20"
                    : modalState.confirmButtonColor === "emerald"
                    ? "bg-emerald-700 hover:bg-emerald-800 shadow-emerald-900/20"
                    : "bg-amber-900 hover:bg-amber-800 shadow-amber-950/20"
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
