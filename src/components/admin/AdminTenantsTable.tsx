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
                      onClick={() => onOpenConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                      disabled={actionLoading === `extend-${t.id}`}
                      className="btn-secondary-tactile flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl text-[#C85A17]"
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
                        isBlocked ? "text-[#1F140E]" : "text-[#DC2626]"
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
                    Nenhum escritório cadastrado.
                  </td>
                </tr>
              ) : (
                tenants.map((t) => {
                  const isBlocked = t.status === "BLOCKED";
                  const isPro = t.plan === "PRO" && t.status === "ACTIVE";

                  return (
                    <tr key={t.id} className="hover:bg-[#FAF7F2] transition">
                      {/* Escritório & Arquiteta */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center font-bold text-sm text-white shadow-sm"
                            style={{ backgroundColor: t.brandColor || "#C85A17" }}
                          >
                            {t.name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-[#1F140E] text-sm">{t.name}</p>
                            <p className="text-xs text-[#856E64]">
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
                        </div>
                      </td>

                      {/* Plano / Status */}
                      <td className="py-4 px-5">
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
                          <span className="text-xs text-[#15803D] font-bold">Assinatura Ativa</span>
                        ) : t.daysRemainingTrial !== null ? (
                          <span
                            className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${
                              t.daysRemainingTrial > 5
                                ? "bg-[#EDE4D8] text-[#C85A17] border-[rgba(200,90,23,0.3)]"
                                : "bg-[#FDECEC] text-[#DC2626] border-[rgba(220,38,38,0.25)]"
                            }`}
                          >
                            {t.daysRemainingTrial > 0 ? `${t.daysRemainingTrial} dias restantes` : "Expirou"}
                          </span>
                        ) : (
                          <span className="text-xs text-[#856E64]">-</span>
                        )}
                      </td>

                      {/* Obras */}
                      <td className="py-4 px-5">
                        <span className="font-bold text-[#1F140E]">{t.totalProjects}</span>
                        <span className="text-[#856E64] ml-1">cadastrada(s)</span>
                      </td>

                      {/* Ações Rápidas */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Botão +30 Dias */}
                          <button
                            onClick={() => onOpenConfirmModal("EXTEND_TRIAL", t.id, t.name)}
                            disabled={actionLoading === `extend-${t.id}`}
                            className="btn-secondary-tactile flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-xl text-[#C85A17]"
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
                              isBlocked ? "text-[#1F140E]" : "text-[#DC2626]"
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

