"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, AlertTriangle, MessageCircle, Building2 } from "lucide-react";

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

  const [hasImgError, setHasImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState(
    project.coverImageUrl || "/demo/bancada.jpg"
  );

  const handleImageError = () => {
    if (imgSrc !== "/demo/bancada.jpg") {
      setImgSrc("/demo/bancada.jpg");
    } else {
      setHasImgError(true);
    }
  };

  const handleWhatsAppShare = () => {
    const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
    const clientGreeting = project.clientName ? `Olá, ${project.clientName}!` : "Olá!";
    const message = `${clientGreeting} Aqui está o link exclusivo do seu Diário de Obra para acompanhar o progresso em tempo real:\n\n${url}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="bg-white group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/90 shadow-sm interactive-card">
      <div>
        {/* Imagem de Capa com Fallback Robusto */}
        <div className="relative h-44 w-full overflow-hidden bg-zinc-900 select-none">
          {!hasImgError ? (
            <img
              src={imgSrc}
              alt={project.name}
              onError={handleImageError}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 text-zinc-500">
              <Building2 className="h-10 w-10 opacity-40 text-zinc-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

          <div className="absolute top-3 right-3 z-10 pointer-events-none">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-zinc-900 shadow-xs border border-zinc-200">
              {percentage}% Concluído
            </span>
          </div>

          {delayedStages > 0 && (
            <div className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 shadow-xs border border-rose-200 pointer-events-none">
              <AlertTriangle className="h-3 w-3" />
              <span>{delayedStages} etapa(s) em atraso</span>
            </div>
          )}
        </div>

        {/* Informações da Obra */}
        <div className="p-5">
          <h3 className="font-serif-editorial text-base font-bold text-zinc-900 transition group-hover:text-zinc-700">
            {project.name}
          </h3>
          <p className="mt-1 text-xs text-zinc-500 line-clamp-1">
            {project.address || "Endereço não informado"}
          </p>

          <div className="mt-4 border-t border-zinc-100 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-medium">Cliente:</span>
              <span className="font-bold text-zinc-900">{project.clientName || "Não vinculado"}</span>
            </div>
          </div>

          {/* Barra de Progresso Ponderado */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5 font-medium">
              <span className="text-zinc-600">Progresso Ponderado</span>
              <span className="font-bold text-zinc-900 font-mono">{percentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 border border-zinc-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#18181B] to-zinc-600 progress-animated"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé do Card com Ações Táteis */}
      <div className="border-t border-zinc-100 bg-zinc-50/70 px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={handleWhatsAppShare}
              className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-emerald-700 hover:text-emerald-800 active:scale-95 transition shrink-0 whitespace-nowrap"
              title="Enviar link pelo WhatsApp"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp</span>
            </button>
            <span className="text-zinc-300 select-none text-xs shrink-0">•</span>
            <Link
              href={`/acompanhar/${project.magicToken}?preview=true`}
              className="text-[11px] sm:text-xs text-zinc-600 hover:text-zinc-900 active:scale-95 transition flex items-center gap-0.5 sm:gap-1 font-semibold shrink-0 whitespace-nowrap"
              title="Visualizar portal do cliente"
            >
              <span className="whitespace-nowrap">Ver Portal</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" />
            </Link>
          </div>

          <Link
            href={`/dashboard/obras/${project.id}`}
            className="btn-tactile flex items-center gap-1 rounded-xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold shadow-xs shrink-0 whitespace-nowrap"
          >
            <span className="whitespace-nowrap">Gerenciar</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
