"use client";

import { Paperclip, FileText } from "lucide-react";

export interface DocumentItem {
  id: string;
  name: string;
  type?: string | null;
  category?: string | null;
  fileUrl: string;
}

interface ObraDocumentsTabProps {
  documents: DocumentItem[];
  docName: string;
  setDocName: (name: string) => void;
  docCategory: string;
  setDocCategory: (cat: string) => void;
  docUrl: string;
  setDocUrl: (url: string) => void;
  submittingDoc: boolean;
  onCreateDocument: (e: React.FormEvent) => void;
  showToast: (msg: string) => void;
}

export function ObraDocumentsTab({
  documents,
  docName,
  setDocName,
  docCategory,
  setDocCategory,
  docUrl,
  setDocUrl,
  submittingDoc,
  onCreateDocument,
  showToast,
}: ObraDocumentsTabProps) {
  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Erro no upload");
      const data = await res.json();
      setDocUrl(data.url);
      if (!docName) setDocName(file.name);
      showToast("Arquivo carregado!");
    } catch {
      alert("Falha ao carregar arquivo.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 tab-content-fade">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200/90">
        <h3 className="font-serif-editorial text-base font-bold text-zinc-900 mb-4">Disponibilizar Documento / Planta</h3>
        <form onSubmit={onCreateDocument} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Nome do Arquivo / Prancha *</label>
            <input
              type="text"
              required
              placeholder="Ex: Planta Baixa Executiva - Revisão 03"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Categoria</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            >
              <option value="PLANTA_BAIXA">Planta Baixa / Arquitetônico</option>
              <option value="PROJETO_EXECUTIVO">Projeto Executivo</option>
              <option value="ELETRICA_HIDRAULICA">Elétrica & Hidráulica</option>
              <option value="MEMORIAL_DESCRITIVO">Memorial Descritivo</option>
              <option value="CONTRATO">Contrato / Orçamento</option>
              <option value="OUTRO">Outros</option>
            </select>
          </div>

          {/* Upload Direto de PDF/Documento */}
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Arquivo do Computador / Celular</label>
            <div className="mt-1 flex flex-col gap-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
                <Paperclip className="h-4 w-4" />
                <span>{docUrl ? "✓ Arquivo carregado com sucesso" : "Escolher PDF / Arquivo"}</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={handleUploadDoc}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingDoc || !docUrl}
            className="btn-tactile flex w-full items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl disabled:opacity-50"
          >
            <Paperclip className="h-3.5 w-3.5" />
            <span>{submittingDoc ? "Anexando..." : "Disponibilizar Documento"}</span>
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Documentos Disponíveis para o Cliente</h3>

        {documents.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500">
            Nenhum documento ou planta anexado ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-white flex items-center justify-between rounded-2xl p-4 shadow-sm border border-zinc-200/90 hover:border-zinc-300 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif-editorial text-xs font-bold text-zinc-900 line-clamp-1">{doc.name}</h4>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold">{String(doc.type || doc.category || "DOCUMENTO").replace("_", " ")}</p>
                  </div>
                </div>

                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary-tactile px-3 py-1.5 text-xs font-bold rounded-xl"
                >
                  Abrir
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
