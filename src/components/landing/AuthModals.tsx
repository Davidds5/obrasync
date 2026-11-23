"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";

interface AuthModalsProps {
  isLoginOpen: boolean;
  isRegisterOpen: boolean;
  onCloseLogin: () => void;
  onCloseRegister: () => void;
  onSwitchToRegister: () => void;
  onSwitchToLogin: () => void;
}

export function AuthModals({
  isLoginOpen,
  isRegisterOpen,
  onCloseLogin,
  onCloseRegister,
  onSwitchToRegister,
  onSwitchToLogin,
}: AuthModalsProps) {
  const router = useRouter();

  // Estados de formulário
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [officeName, setOfficeName] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      });

      let data: any = null;
      try {
        const text = await res.text();
        data = text && text.trim().length > 0 ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(data?.error || "Erro ao conectar ao servidor. Por favor, tente novamente.");
      }

      if (data?.user?.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      let msg = err instanceof Error ? err.message : "Erro ao conectar ao servidor.";
      if (msg.includes("JSON") || msg.includes("Unexpected end") || msg.includes("SyntaxError")) {
        msg = "Erro ao conectar ao servidor. Por favor, tente novamente em instantes.";
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    if (!acceptTerms) {
      setErrorMsg("Você deve concordar com os Termos de Uso e a Política de Privacidade para prosseguir.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          officeName,
          name,
          email,
          password,
          acceptTerms: true,
        }),
      });

      let data: any = null;
      try {
        const text = await res.text();
        data = text && text.trim().length > 0 ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(data?.error || "Erro ao conectar ao servidor. Por favor, tente novamente.");
      }

      router.push("/dashboard");
    } catch (err: unknown) {
      let msg = err instanceof Error ? err.message : "Erro ao conectar ao servidor.";
      if (msg.includes("JSON") || msg.includes("Unexpected end") || msg.includes("SyntaxError")) {
        msg = "Erro ao conectar ao servidor. Por favor, tente novamente em instantes.";
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Modal: Login */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/40 p-4 backdrop-blur-xs modal-overlay-fade">
          <div className="w-full max-w-md rounded-2xl p-6 sm:p-7 shadow-xl modal-card-slide bg-white border border-[#E5E7EB]">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
              <div>
                <h3 className="font-serif-editorial text-lg font-semibold text-[#171717]">
                  Acessar Escritório
                </h3>
                <p className="text-xs text-[#64748B]">Entre com suas credenciais cadastradas</p>
              </div>
              <button
                onClick={onCloseLogin}
                className="text-[#64748B] hover:text-[#171717] p-1 rounded-lg transition-colors"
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

            <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#171717]">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717]">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-semibold shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                  <span>{loading ? "Entrando..." : "Acessar Meu Painel"}</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    onSwitchToRegister();
                  }}
                  className="text-xs text-[#64748B] hover:text-[#171717] font-medium transition-colors"
                >
                  Novo por aqui? <span className="font-semibold underline text-[#171717]">Criar conta gratuita</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/40 p-4 backdrop-blur-xs modal-overlay-fade">
          <div className="w-full max-w-md rounded-2xl p-6 sm:p-7 shadow-xl modal-card-slide bg-white border border-[#E5E7EB]">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
              <div>
                <h3 className="font-serif-editorial text-lg font-semibold text-[#171717]">
                  Criar Conta no ObraSync
                </h3>
                <p className="text-xs text-[#64748B]">1 obra ativa inclusa no plano gratuito</p>
              </div>
              <button
                onClick={onCloseRegister}
                className="text-[#64748B] hover:text-[#171717] p-1 rounded-lg transition-colors"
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

            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#171717]">
                  Nome do Escritório / Arquiteto
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Studio Arche Arquitetura"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717]">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Lucas Mendes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717]">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717]">Senha de Acesso</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs text-[#171717] placeholder-[#94A3B8] focus:border-[#171717] focus:outline-none transition-colors"
                />
              </div>

              {/* Checkbox LGPD Obrigatório */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  id="acceptTermsModal"
                  type="checkbox"
                  required
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#E5E7EB] text-[#171717] focus:ring-[#171717] cursor-pointer"
                />
                <label
                  htmlFor="acceptTermsModal"
                  className="text-[11px] text-[#64748B] leading-snug cursor-pointer select-none"
                >
                  Li e concordo com os{" "}
                  <Link
                    href="/termos"
                    target="_blank"
                    className="font-semibold underline text-[#171717] hover:text-[#64748B]"
                  >
                    Termos de Uso
                  </Link>{" "}
                  e a{" "}
                  <Link
                    href="/privacidade"
                    target="_blank"
                    className="font-semibold underline text-[#171717] hover:text-[#64748B]"
                  >
                    Política de Privacidade
                  </Link>{" "}
                  da plataforma.
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-semibold shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                  <span>{loading ? "Criando espaço de trabalho..." : "Criar Meu Escritório Grátis"}</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    onSwitchToLogin();
                  }}
                  className="text-xs text-[#64748B] hover:text-[#171717] font-medium transition-colors"
                >
                  Já tem conta criada? <span className="font-semibold underline text-[#171717]">Entrar no painel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
