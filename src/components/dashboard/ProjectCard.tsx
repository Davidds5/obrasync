"use client";

import Link from "next/link";
import { ArrowUpRight, AlertTriangle, MessageCircle } from "lucide-react";

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    address?: string | null;
    clientName?: string | null;
    coverImageUrl?: string | null;
    magicToken: string;
    progress?: {
      percentage: number;
      delayedStages: number;
    };
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const percentage = project.progress?.percentage || 0;
  const delayedStages = project.progress?.delayedStages || 0;

  const handleWhatsAppShare = () => {
    const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
    const clientGreeting = project.clientName ? `Olá, ${project.clientName}!` : "Olá!";
    const message = `${clientGreeting} Aqui está o link exclusivo do seu Diário de Obra para acompanhar o progresso em tempo real:\n\n${url}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="interactive-card card-surface group flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200/80">
      <div>
        {/* Imagem de Capa */}
        <div className="relative h-44 w-full overflow-hidden bg-stone-100">
          <img
            src={
              project.coverImageUrl ||
              "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
            }
            alt={project.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          <div className="absolute top-3 right-3">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#141416] shadow-xs border border-stone-200/70">
              {percentage}% Concluído
            </span>
          </div>

          {delayedStages > 0 && (
            <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 shadow-xs border border-rose-200">
              <AlertTriangle className="h-3 w-3" />
              <span>{delayedStages} etapa(s) em atraso</span>
            </div>
          )}
        </div>

        {/* Informações da Obra */}
        <div className="p-5">
          <h3 className="font-serif-editorial text-base font-bold text-[#141416] transition group-hover:text-stone-700">
            {project.name}
          </h3>
          <p className="mt-1 text-xs text-stone-500 line-clamp-1">
            {project.address || "Endereço não informado"}
          </p>

          <div className="mt-4 border-t border-stone-100 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-400 font-medium">Cliente:</span>
              <span className="font-bold text-[#141416]">{project.clientName || "Não vinculado"}</span>
            </div>
          </div>

          {/* Barra de Progresso Ponderado */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5 font-medium">
              <span className="text-stone-600">Progresso Ponderado</span>
              <span className="font-bold text-[#141416] font-mono">{percentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100 border border-stone-200/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#18181B] to-[#786452] transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé do Card com Ações Táteis */}
      <div className="border-t border-stone-100 bg-[#FBFBFA] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleWhatsAppShare}
              className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
              title="Enviar pelo WhatsApp"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
            <span className="text-stone-300">•</span>
            <Link
              href={`/acompanhar/${project.magicToken}?preview=true`}
              className="text-xs text-stone-600 hover:text-[#141416] transition flex items-center gap-1 font-semibold"
            >
              <span>Ver Portal</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <Link
            href={`/dashboard/obras/${project.id}`}
            className="btn-tactile flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold shadow-xs"
          >
            <span>Gerenciar</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
