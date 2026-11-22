"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Eye,
  MessageCircle,
  RefreshCw,
  FileDown,
} from "lucide-react";

interface ObraHeaderNavProps {
  project: {
    id: string;
    name: string;
    address?: string | null;
    magicToken: string;
    clientName?: string | null;
    progress?: {
      percentage: number;
    };
  };
  generatingPdf: boolean;
  onDownloadPdf: () => void;
  onOpenWhatsApp: () => void;
  onCopyClientLink: () => void;
  onOpenRegenerateModal: () => void;
}

export function ObraHeaderNav({
  project,
  generatingPdf,
  onDownloadPdf,
  onOpenWhatsApp,
  onCopyClientLink,
  onOpenRegenerateModal,
}: ObraHeaderNavProps) {
  return (
    <header
      data-navbar-top="true"
      className="border-b border-zinc-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-xs"
    >
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 sm:px-6 py-2.5 sm:py-3.5">
        {/* Topo do Header: Botão Voltar, Nome da Obra e Progresso */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Link
            href="/dashboard"
            className="btn-secondary-tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-700"
            title="Voltar ao Painel"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <h1 className="font-serif-editorial text-sm sm:text-base font-bold text-zinc-900 truncate">
                {project.name}
              </h1>
              <span className="rounded-full bg-zinc-100 px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-zinc-700 border border-zinc-200 shrink-0 whitespace-nowrap">
                {project.progress?.percentage || 0}% Concluído
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-zinc-500 truncate mt-0.5">
              {project.address || "Sem endereço informado"}
            </p>
          </div>
        </div>

        {/* Linha de Ações Rápidas: Scroll Horizontal Fluido no Mobile, Alinhado à Direita no Desktop */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 w-full sm:w-auto justify-start sm:justify-end -mx-3.5 px-3.5 sm:mx-0 sm:px-0 select-none">
          <Link
            href={`/acompanhar/${project.magicToken}?preview=true`}
            className="btn-tactile flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl shadow-xs shrink-0 whitespace-nowrap"
            title="Visualizar portal como o cliente enxerga"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Ver como Cliente</span>
          </Link>
          <button
            onClick={onOpenWhatsApp}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-bold text-white shadow-xs transition shrink-0 whitespace-nowrap"
            title="Compartilhar no WhatsApp"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>
          <button
            onClick={onDownloadPdf}
            disabled={generatingPdf}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl disabled:opacity-50 shrink-0 whitespace-nowrap"
            title="Exportar Relatório Executivo em PDF com fotos e etapas"
          >
            <FileDown className="h-3.5 w-3.5 text-zinc-700" />
            <span>{generatingPdf ? "Gerando..." : "Relatório PDF"}</span>
          </button>
          <button
            onClick={onCopyClientLink}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl shrink-0 whitespace-nowrap"
            title="Copiar link do portal do cliente"
          >
            <Share2 className="h-3.5 w-3.5 text-zinc-700" />
            <span>Copiar Link</span>
          </button>
          <button
            onClick={onOpenRegenerateModal}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl shrink-0 whitespace-nowrap"
            title="Regenerar link de acesso do cliente caso tenha vazado"
          >
            <RefreshCw className="h-3.5 w-3.5 text-zinc-700" />
            <span>Regenerar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
