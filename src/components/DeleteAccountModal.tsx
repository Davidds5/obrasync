"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { safeReadApiResponse } from "@/lib/safe-fetch";
import { AlertTriangle, Trash2, X, ShieldAlert } from "lucide-react";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  isOwner?: boolean;
}

export function DeleteAccountModal({ isOpen, onClose, isOwner = true }: DeleteAccountModalProps) {
  const router = useRouter();
  const [confirmationText, setConfirmationText] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: password || undefined,
          confirmationText: confirmationText || undefined,
        }),
      });

      const result = await safeReadApiResponse(res, "Erro ao excluir conta.");
      if (!result.ok) {
        throw new Error(result.error || "Erro ao excluir conta.");
      }

      // Redireciona para home após exclusão concluída
      router.push("/?deleted=true");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 p-4 backdrop-blur-sm modal-overlay-fade">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-zinc-200 modal-card-slide max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
          <div className="flex items-center gap-2 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
            <h3 className="font-serif-editorial text-lg font-bold text-zinc-900">
              Excluir Minha Conta (LGPD)
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-zinc-400 hover:text-zinc-700 p-1"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        <div className="mt-4 rounded-xl bg-rose-50/80 border border-rose-200/60 p-3.5 text-xs text-rose-900 space-y-1.5 leading-relaxed">
          <p className="font-bold flex items-center gap-1 text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Ação Irreversível (Artigo 18 da LGPD)</span>
          </p>
          <p>
            {isOwner
              ? "Ao prosseguir, seu escritório será excluído permanentemente, incluindo todas as obras, relatos fotográficos, plantas em PDF e acessos de clientes. Caso possua uma assinatura ativa no Plano PRO, ela será cancelada no Stripe automaticamente."
              : "Ao prosseguir, seu acesso será removido e sua autoria em relatos será anonimizada."}
          </p>
        </div>

        <form onSubmit={handleDelete} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-zinc-900">
              Confirme sua senha de acesso:
            </label>
            <input
              type="password"
              placeholder="Sua senha atual"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="text-center text-[11px] text-zinc-400 font-medium">ou</div>

          <div>
            <label className="block text-xs font-bold text-zinc-900">
              Digite <span className="font-mono text-rose-600 font-black">EXCLUIR</span> para confirmar:
            </label>
            <input
              type="text"
              placeholder="EXCLUIR"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 focus:border-rose-500 focus:outline-none font-mono"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || (!password && confirmationText !== "EXCLUIR")}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 shadow-md disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span>{loading ? "Excluindo tudo..." : "Excluir Definitivamente"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

