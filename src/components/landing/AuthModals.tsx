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
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Falha ao realizar login.");
      }

      if (data.user?.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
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
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Falha ao criar conta.");
      }

      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Modal: Login */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-md rounded-2xl p-6 shadow-2xl modal-card-slide bg-white border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-zinc-900">
                  Acessar Escritório
                </h3>
                <p className="text-[11px] text-zinc-500">Entre com seu e-mail cadastrado</p>
              </div>
              <button
                onClick={onCloseLogin}
                className="text-zinc-400 hover:text-zinc-900 p-1"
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

            <form onSubmit={handleLogin} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-900">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {loading ? "Entrando..." : "Acessar Meu Painel"}
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    onSwitchToRegister();
                  }}
                  className="text-xs text-zinc-600 hover:text-zinc-900 font-medium"
                >
                  Novo por aqui? <span className="font-bold underline">Criar conta gratuita</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-md rounded-2xl p-6 shadow-2xl modal-card-slide bg-white border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-zinc-900">
                  Criar Conta no ObraSync
                </h3>
                <p className="text-[11px] text-zinc-500">1 obra ativa inclusa no plano gratuito</p>
              </div>
              <button
                onClick={onCloseRegister}
                className="text-zinc-400 hover:text-zinc-900 p-1"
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
                <label className="block text-xs font-bold text-zinc-900">
                  Nome do Escritório / Arquiteto
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Studio Rios Arquitetura"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mariana Rios"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900">Senha de Acesso</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-900 focus:outline-none"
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
                  className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-[#18181B] focus:ring-[#18181B] cursor-pointer"
                />
                <label
                  htmlFor="acceptTermsModal"
                  className="text-[11px] text-zinc-600 leading-snug cursor-pointer select-none"
                >
                  Li e concordo com os{" "}
                  <Link
                    href="/termos"
                    target="_blank"
                    className="font-bold underline text-zinc-900 hover:text-zinc-600"
                  >
                    Termos de Uso
                  </Link>{" "}
                  e a{" "}
                  <Link
                    href="/privacidade"
                    target="_blank"
                    className="font-bold underline text-zinc-900 hover:text-zinc-600"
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
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {loading ? "Criando espaço de trabalho..." : "Criar Meu Escritório Grátis"}
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    onSwitchToLogin();
                  }}
                  className="text-xs text-zinc-600 hover:text-zinc-900 font-medium"
                >
                  Já tem conta criada? <span className="font-bold underline">Entrar no painel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
