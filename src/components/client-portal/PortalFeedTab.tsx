"use client";

import { Download, Maximize2 } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface PortalUpdate {
  id: string;
  title: string;
  description?: string | null;
  createdAt: string | Date;
  stage?: { id: string; name: string } | null;
  photos?: (string | { id?: string; photoUrl?: string })[];
  images?: string[];
}

interface PortalFeedTabProps {
  updates: PortalUpdate[];
  pagination?: {
    total: number;
    hasMore: boolean;
  };
  loadingMore: boolean;
  onLoadMore: () => void;
  onSelectPhoto: (url: string) => void;
}

export function PortalFeedTab({
  updates,
  pagination,
  loadingMore,
  onLoadMore,
  onSelectPhoto,
}: PortalFeedTabProps) {
  if (updates.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-xs text-stone-500 shadow-sm tab-content-fade">
        Nenhum relato publicado pela arquiteta ainda. Em breve novas atualizações aparecerão aqui!
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-6 tab-content-fade pb-10">
      {updates.map((update, index) => (
        <ScrollReveal key={update.id} delay={index * 60}>
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm interactive-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-heading text-base font-bold text-stone-900">{update.title}</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {new Date(update.createdAt).toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                  • {new Date(update.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>

              {update.stage && (
                <span className="self-start sm:self-auto rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900 border border-amber-200">
                  {update.stage.name}
                </span>
              )}
            </div>

            {update.description && (
              <p className="mt-4 text-xs text-stone-700 leading-relaxed">{update.description}</p>
            )}

            {/* Fotos em Grade Agradável com Zoom e Download */}
            {((update.photos && update.photos.length > 0) || (update.images && update.images.length > 0)) && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(update.photos || update.images || []).map((photo, pIdx) => {
                  const url = typeof photo === "string" ? photo : photo.photoUrl;
                  if (!url) return null;
                  return (
                    <div
                      key={typeof photo !== "string" && photo.id ? photo.id : pIdx}
                      onClick={() => onSelectPhoto(url)}
                      className="group relative overflow-hidden rounded-2xl bg-stone-100 border border-stone-200 cursor-pointer"
                    >
                      <img
                        src={url}
                        alt="Foto da obra"
                        className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/20 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition duration-200 rounded-full bg-stone-900/80 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-white shadow-lg flex items-center gap-1.5">
                          <Maximize2 className="h-3.5 w-3.5" />
                          <span>Ver em Alta Resolução</span>
                        </span>
                      </div>
                      <a
                        href={url}
                        download
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-md text-stone-900 hover:bg-amber-900 hover:text-white transition opacity-0 group-hover:opacity-100"
                        title="Baixar foto"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollReveal>
      ))}

      {/* Botão de Paginação Incremental */}
      {pagination?.hasMore && (
        <div className="pt-2 text-center">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-6 py-3 text-xs font-bold text-stone-800 shadow-sm transition hover:bg-stone-50 hover:border-amber-800 hover:text-amber-900 disabled:opacity-60"
          >
            {loadingMore ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-amber-900 border-t-transparent" />
                <span>Buscando relatos anteriores...</span>
              </>
            ) : (
              <span>Carregar relatos anteriores ({pagination.total - updates.length} restantes)</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
