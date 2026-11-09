"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("obrasync_cookie_consent");
      if (!consent) {
        setShow(true);
      }
    } catch {
      // LocalStorage desativado ou SSR
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem("obrasync_cookie_consent", "accepted");
    } catch {
      // ignore
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <aside
      role="region"
      aria-label="Aviso sobre cookies essenciais"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl bg-[#1F140E] text-[#EDE4D8] p-4 sm:p-5 shadow-2xl border border-[rgba(200,90,23,0.3)] animate-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C85A17]/20 text-[#C85A17]">
          <Cookie className="h-5 w-5" />
        </div>
        <div className="flex-1 space-y-2">
          <p className="text-xs leading-relaxed text-[#EDE4D8]/90">
            Utilizamos apenas cookies essenciais e estritamente necessários para autenticação segura e navegação na sua sessão. Não usamos cookies de terceiros para publicidade ou rastreamento.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleAccept}
              className="rounded-xl bg-[#C85A17] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#A3430B] focus:outline-none focus:ring-2 focus:ring-[#C85A17] focus:ring-offset-2 focus:ring-offset-[#1F140E] transition-colors"
            >
              Entendi
            </button>
            <Link
              href="/privacidade"
              className="text-xs font-medium text-[#EDE4D8]/80 hover:text-white underline underline-offset-2 transition-colors"
            >
              Política de Privacidade
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}

