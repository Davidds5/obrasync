"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", officeName, name, email, password }),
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
          <div className="w-full max-w-md card-surface rounded-2xl p-6 shadow-2xl modal-card-slide bg-white">
            <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-3">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
                  Acessar Escritório
                </h3>
                <p className="text-[11px] text-[#856E64]">Entre no seu painel de gestão de obras</p>
              </div>
              <button
                onClick={onCloseLogin}
                className="text-[#856E64] hover:text-[#1F140E] p-1"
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
                <label className="block text-xs font-bold text-[#1F140E]">E-mail Profissional</label>
                <div className="relative mt-1">
                  <input
                    type="email"
                    required
                    placeholder="mariana@studiorios.com.br"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Senha</label>
                <div className="relative mt-1">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {loading ? "Entrando no painel..." : "Entrar no Painel"}
                </button>
              </div>

              {/* Botão de alternância para Registro */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    onSwitchToRegister();
                  }}
                  className="text-xs text-[#5C453B] hover:text-[#C85A17] font-medium"
                >
                  Ainda não tem conta? <span className="font-bold underline">Cadastre seu escritório</span>
                </button>
              </div>

              {/* Credenciais de Teste para Recrutadores */}
              <div className="mt-3 text-center text-[11px] text-[#856E64] border-t border-[rgba(45,25,15,0.08)] pt-3 bg-[#FAF7F2] -mx-6 -mb-6 p-4 rounded-b-2xl">
                <span className="block font-medium">Acesso rápido para demonstração / testes:</span>
                <span className="font-mono text-[#C85A17] font-bold block mt-0.5">
                  mariana@studiorios.com.br / senha123
                </span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-md card-surface rounded-2xl p-6 shadow-2xl modal-card-slide bg-white">
            <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-3">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
                  Criar Conta no ObraSync
                </h3>
                <p className="text-[11px] text-[#856E64]">1 obra ativa inclusa no plano gratuito</p>
              </div>
              <button
                onClick={onCloseRegister}
                className="text-[#856E64] hover:text-[#1F140E] p-1"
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
                <label className="block text-xs font-bold text-[#1F140E]">
                  Nome do Escritório / Arquiteto
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Studio Rios Arquitetura"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mariana Rios"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Senha de Acesso</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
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
                  className="text-xs text-[#5C453B] hover:text-[#C85A17] font-medium"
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
