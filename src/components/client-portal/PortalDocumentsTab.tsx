"use client";

import { FileText } from "lucide-react";

export interface PortalDocument {
  id: string;
  name: string;
  type?: string | null;
  category?: string | null;
  fileUrl: string;
}

interface PortalDocumentsTabProps {
  documents: PortalDocument[];
}

export function PortalDocumentsTab({ documents }: PortalDocumentsTabProps) {
  return (
    <div className="mt-6 space-y-4 tab-content-fade pb-10">
      <h3 className="font-heading text-base font-bold text-stone-900">Plantas & Documentos Aprovados</h3>

      {documents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-xs text-stone-500 shadow-sm">
          Nenhum arquivo ou planta disponibilizado no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-heading text-xs font-bold text-stone-900 line-clamp-1">{doc.name}</h4>
                  <p className="text-[10px] text-stone-500 uppercase">
                    {String(doc.type || doc.category || "DOCUMENTO").replace("_", " ")}
                  </p>
                </div>
              </div>

              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-stone-100 px-3.5 py-1.5 text-xs font-bold text-stone-800 hover:bg-amber-900 hover:text-white transition"
              >
                Abrir PDF
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
