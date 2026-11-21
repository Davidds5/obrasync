"use client";

import { Download } from "lucide-react";

interface PortalPhotoModalProps {
  photoUrl: string | null;
  onClose: () => void;
}

export function PortalPhotoModal({ photoUrl, onClose }: PortalPhotoModalProps) {
  if (!photoUrl) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md modal-overlay-fade"
    >
      <div
        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-3xl bg-stone-950 p-2 shadow-2xl modal-card-slide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <a
            href={photoUrl}
            download
            className="flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white hover:text-stone-900 transition shadow-lg"
          >
            <Download className="h-4 w-4" />
            <span>Baixar Foto</span>
          </a>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white hover:text-stone-900 transition shadow-lg"
          >
            ✕
          </button>
        </div>
        <img
          src={photoUrl}
          alt="Foto em alta resolução da obra"
          className="max-h-[80vh] w-full rounded-2xl object-contain"
        />
      </div>
    </div>
  );
}
