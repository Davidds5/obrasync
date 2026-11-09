"use client";

import { useState } from "react";
import { X, Sparkles } from "lucide-react";

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateProjectModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateProjectModalProps) {
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectAddress, setNewProjectAddress] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newStartDate, setNewStartDate] = useState("");
  const [newEndDate, setNewEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProjectName,
          address: newProjectAddress,
          clientName: newClientName,
          clientEmail: newClientEmail,
          startDateExpected: newStartDate || null,
          endDateExpected: newEndDate || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao criar obra.");
      }

      setNewProjectName("");
      setNewProjectAddress("");
      setNewClientName("");
      setNewClientEmail("");
      setNewStartDate("");
      setNewEndDate("");
      onClose();
      onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
      <div className="w-full max-w-lg card-surface rounded-3xl p-6 shadow-2xl modal-card-slide">
        <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-4">
          <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">Cadastrar Nova Obra</h3>
          <button onClick={onClose} className="text-[#856E64] hover:text-[#1F140E]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1F140E]">Nome da Obra *</label>
            <input
              type="text"
              required
              placeholder="Ex: Reforma Apto 402 - Ed. Jardins"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F140E]">Endereço Completo</label>
            <input
              type="text"
              placeholder="Rua, Número, Bairro, Cidade"
              value={newProjectAddress}
              onChange={(e) => setNewProjectAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1F140E]">Nome do Cliente</label>
              <input
                type="text"
                placeholder="Ex: Carlos & Marina"
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1F140E]">E-mail do Cliente</label>
              <input
                type="email"
                placeholder="cliente@email.com"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1F140E]">Data de Início Prevista</label>
              <input
                type="date"
                value={newStartDate}
                onChange={(e) => setNewStartDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1F140E]">Data de Término Prevista</label>
              <input
                type="date"
                value={newEndDate}
                onChange={(e) => setNewEndDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-3 text-xs text-[#5C453B] border border-[rgba(45,25,15,0.1)]">
            💡 <span className="font-bold text-[#1F140E]">As 7 etapas padrão de arquitetura</span> serão configuradas automaticamente com pesos equilibrados.
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl shadow-md disabled:opacity-50"
            >
              {submitting ? "Cadastrando..." : "Criar Obra"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

