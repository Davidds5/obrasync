"use client";

import { Building2, PlusCircle, Sparkles, Ban } from "lucide-react";

interface AdminTenantsTableProps {
  tenants: any[];
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  actionLoading: string | null;
  onOpenConfirmModal: (
    type: "EXTEND_TRIAL" | "UPGRADE_PRO" | "BLOCK" | "UNBLOCK" | "DELETE_BANNER",
    tenantId?: string,
    tenantName?: string
  ) => void;
}

export function AdminTenantsTable({
  tenants,
  statusFilter,
  setStatusFilter,
  actionLoading,
  onOpenConfirmModal,
}: AdminTenantsTableProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-zinc-800" />
            <span>Escritórios & Clientes Cadastrados</span>
          </h2>
          <p className="text-xs text-zinc-500">Gerencie planos, estenda períodos de teste ou bloqueie contas</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filtro Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-zinc-900 focus:outline-none shadow-xs"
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
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-zinc-200/90">
        {/* VISUALIZAÇÃO MOBILE */}
        <div className="divide-y divide-zinc-100 md:hidden">
          {tenants.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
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
                        className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-xs"
                        style={{ backgroundColor: t.brandColor || "#18181B" }}
                      >
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 text-sm leading-tight">{t.name}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">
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
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-zinc-50 text-zinc-500 border-zinc-200"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          t.isOnline ? "bg-emerald-600 animate-pulse" : "bg-zinc-400"
                        }`}
                      />
                      {t.lastSeenText}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                        isBlocked
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : isPro
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : t.status === "EXPIRED"
                          ? "bg-zinc-100 text-zinc-600 border-zinc-200"
                          : "bg-zinc-100 text-zinc-800 border-zinc-200"
                      }`}
                    >
                      {isBlocked
                        ? "🚫 Bloqueado"
                        : isPro
                        ? "💎 Plano PRO"
                        : t.status === "EXPIRED"
                        ? "⌛ Expirado"
                        : "⏳ 30 Dias Teste"}
                    </span>

                    {/* Contador de Dias */}
                    {isPro ? (
                      <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        Assinatura Ativa
                      </span>
                    ) : t.daysRemainingTrial !== null ? (
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                          t.daysRemainingTrial > 5
                            ? "bg-zinc-100 text-zinc-800 border-zinc-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                      </span>
                    ) : null}

                    <span className="text-[11px] font-bold text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-full border border-zinc-200">
                      {t.totalProjects} obra(s)
                    </span>
                  </div>

                  {/* Botões de Ação Mobile */}
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
                    <button
                      onClick={() => onOpenConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                      disabled={actionLoading === `extend-${t.id}`}
                      className="btn-secondary-tactile flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl text-zinc-800"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>+30 Dias</span>
                    </button>

                    {!isPro && (
                      <button
                        onClick={() => onOpenConfirmModal("UPGRADE_PRO", t.id, t.name)}
                        disabled={actionLoading === `pro-${t.id}`}
                        className="btn-tactile flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Tornar PRO</span>
                      </button>
                    )}

                    <button
                      onClick={() => onOpenConfirmModal(isBlocked ? "UNBLOCK" : "BLOCK", t.id, t.name)}
                      disabled={actionLoading === `block-${t.id}`}
                      className={`btn-secondary-tactile flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold ${
                        isBlocked ? "text-zinc-900" : "text-rose-600 hover:bg-rose-50 border-rose-200"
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
            <thead className="border-b border-zinc-200 bg-zinc-50/80 text-zinc-600 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-4 px-5">Escritório & Arquiteta</th>
                <th className="py-4 px-5">Conexão / Atividade</th>
                <th className="py-4 px-5">Plano / Status</th>
                <th className="py-4 px-5">Período de Testes</th>
                <th className="py-4 px-5">Obras</th>
                <th className="py-4 px-5 text-right">Ações Rápidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-zinc-900">
              {tenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-500">
                    Nenhum escritório cadastrado.
                  </td>
                </tr>
              ) : (
                tenants.map((t) => {
                  const isBlocked = t.status === "BLOCKED";
                  const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                  return (
                    <tr key={t.id} className="hover:bg-zinc-50/60 transition">
                      {/* Escritório & Arquiteta */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-xs"
                            style={{ backgroundColor: t.brandColor || "#18181B" }}
                          >
                            {t.name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900 text-sm">{t.name}</p>
                            <p className="text-xs text-zinc-500">
                              {t.owner ? `${t.owner.name} (${t.owner.email})` : "Sem dono associado"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Conexão / Atividade */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                              t.isOnline
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-zinc-50 text-zinc-500 border-zinc-200"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                t.isOnline ? "bg-emerald-600 animate-pulse" : "bg-zinc-400"
                              }`}
                            />
                            {t.lastSeenText}
                          </span>
                        </div>
                      </td>

                      {/* Plano / Status */}
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                            isBlocked
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : isPro
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : t.status === "EXPIRED"
                              ? "bg-zinc-100 text-zinc-600 border-zinc-200"
                              : "bg-zinc-100 text-zinc-800 border-zinc-200"
                          }`}
                        >
                          {isBlocked
                            ? "🚫 Bloqueado"
                            : isPro
                            ? "💎 Plano PRO"
                            : t.status === "EXPIRED"
                            ? "⌛ Expirado"
                            : "⏳ 30 Dias Teste"}
                        </span>
                      </td>

                      {/* Período de Testes */}
                      <td className="py-4 px-5">
                        {isPro ? (
                          <span className="text-xs text-emerald-700 font-bold">Assinatura Ativa</span>
                        ) : t.daysRemainingTrial !== null ? (
                          <span
                            className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${
                              t.daysRemainingTrial > 5
                                ? "bg-zinc-100 text-zinc-800 border-zinc-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500">-</span>
                        )}
                      </td>

                      {/* Obras */}
                      <td className="py-4 px-5">
                        <span className="font-bold text-zinc-900">{t.totalProjects}</span>
                        <span className="text-zinc-500 ml-1">cadastrada(s)</span>
                      </td>

                      {/* Ações Rápidas */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Botão +30 Dias */}
                          <button
                            onClick={() => onOpenConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                            disabled={actionLoading === `extend-${t.id}`}
                            className="btn-secondary-tactile flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-xl text-zinc-800"
                            title="Adicionar mais 30 dias de teste"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            <span>+30 Dias</span>
                          </button>

                          {/* Botão Tornar PRO */}
                          {!isPro && (
                            <button
                              onClick={() => onOpenConfirmModal("UPGRADE_PRO", t.id, t.name)}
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
                            onClick={() => onOpenConfirmModal(isBlocked ? "UNBLOCK" : "BLOCK", t.id, t.name)}
                            disabled={actionLoading === `block-${t.id}`}
                            className={`btn-secondary-tactile flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-xl ${
                              isBlocked ? "text-zinc-900" : "text-rose-600 hover:bg-rose-50 border-rose-200"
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
  );
}

