"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Layers,
  Sparkles,
  CheckCircle2,
  Lock,
  Building,
  Activity,
  Image as ImageIcon,
  Check,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Form states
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

      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message);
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
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 selection:bg-teal-500 selection:text-white antialiased">
      {/* Background Decorative Gradients */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] bg-gradient-to-b from-teal-500/10 via-emerald-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-bold shadow-lg shadow-teal-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading text-lg font-black tracking-tight text-white">
                Obra<span className="text-teal-400">Sync</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                SaaS de Arquitetura
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/acompanhar/jardins-340-token-demo"
              className="hidden text-xs font-semibold text-slate-300 transition hover:text-teal-400 md:block bg-slate-900/80 px-3.5 py-2 rounded-lg border border-slate-800"
            >
              👁️ Ver Portal do Cliente (Demo)
            </Link>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsLoginModalOpen(true);
              }}
              className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-bold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsRegisterModalOpen(true);
              }}
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 px-4 py-2 text-xs font-black text-slate-950 shadow-md shadow-teal-500/20 transition hover:opacity-95"
            >
              Começar Grátis
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-5xl px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-950/50 px-4 py-1.5 text-xs font-semibold text-teal-300 shadow-sm backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-teal-400" />
          <span>Experiência premium para clientes de arquitetura</span>
        </div>

        <h1 className="font-heading mt-6 text-3xl font-black tracking-tight text-white sm:text-5xl md:text-6xl leading-[1.15]">
          Acompanhamento de obras com a{" "}
          <span className="bg-gradient-to-r from-teal-300 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
            elegância do seu escritório
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-slate-400 leading-relaxed">
          Substitua mensagens perdidas no WhatsApp por um portal exclusivo, limpo e transparente.
          Fotos diárias, cronograma com progresso ponderado e documentos centralizados.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-xl shadow-teal-500/20 transition hover:scale-[1.02] hover:opacity-95"
          >
            Cadastrar meu escritório
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/acompanhar/jardins-340-token-demo"
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-6 py-3.5 text-sm font-semibold text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
          >
            Explorar demonstração ao vivo
          </Link>
        </div>

        {/* Mockup / Dashboard Preview */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900/95 to-[#080d1a] shadow-2xl text-left">
          {/* Top Mockup Bar */}
          <div className="flex items-center justify-between border-b border-slate-850 bg-slate-950/80 px-6 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="ml-3 font-mono text-xs text-slate-400">
                obrasync.com/acompanhar/jardins-340
              </span>
            </div>
            <span className="rounded-full bg-teal-500/10 border border-teal-500/30 px-3 py-1 text-xs font-bold text-teal-400">
              58% Concluído
            </span>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-6">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-teal-400">Obra em Destaque</span>
                <h3 className="font-heading text-xl font-bold text-white mt-1">Reforma Completa - Apto Jardins 340m²</h3>
                <p className="text-xs text-slate-400">Al. Lorena, 1420 - Jardins, São Paulo • Cliente: Carolina & Lucas Ferraz</p>
              </div>
              <div className="w-full md:w-64">
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                  <span>Progresso Ponderado</span>
                  <span className="text-teal-400 font-bold">58%</span>
                </div>
                <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full w-[58%]" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-slate-400">Fase Atual</span>
                  <span className="rounded-full bg-teal-950 text-teal-300 text-[10px] px-2 py-0.5 border border-teal-800">Em Andamento</span>
                </div>
                <p className="font-heading font-bold text-white text-sm mt-2">Instalações Elétricas & Ar-Condicionado</p>
                <p className="text-xs text-slate-400 mt-1">Peso da Fase: 4 • Previsão: 30/08</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <span className="text-[11px] font-bold uppercase text-slate-400">Último Relato no Diário</span>
                <p className="font-heading font-bold text-slate-200 text-sm mt-2 line-clamp-1">"Passagem das tubulações VRF concluída"</p>
                <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                  <ImageIcon className="h-3 w-3" /> 2 fotos anexadas • Visível pro cliente
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <span className="text-[11px] font-bold uppercase text-slate-400">Acesso do Cliente</span>
                <p className="font-mono text-xs text-teal-300 mt-2 truncate">/acompanhar/jardins-340-token-demo</p>
                <p className="text-xs text-slate-400 mt-1">Zero senhas, direto pelo celular</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="border-t border-slate-850 bg-[#04060d] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Projetado sob medida para o fluxo da arquitetura
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-400">Tudo o que você precisa sem burocracia nem softwares pesados.</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 transition hover:border-slate-700">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-950 text-teal-400 border border-teal-800/50">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-white">Progresso Ponderado Real</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Cada fase tem um peso customizado (Demolição, Alvenaria, Acabamento). O cliente vê a porcentagem real
                sem ilusões.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 transition hover:border-slate-700">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/50">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-white">Zero Fricção pro Cliente</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Seus clientes não precisam criar contas nem lembrar senhas. Um link seguro dá acesso direto pelo
                celular em formato feed.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 transition hover:border-slate-700">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/50">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-white">Isolamento Multi-tenant</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Dados e notas internas 100% isolados. Só publique para o cliente o que for aprovado com 1 clique.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modal: Login */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-heading text-base font-bold text-white">Acessar Escritório</h3>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="mariana@studiorios.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-teal-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                >
                  {loading ? "Entrando..." : "Entrar no Painel"}
                </button>
              </div>

              <div className="mt-3 text-center text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
                <span>Acesso de teste: </span>
                <span className="font-mono text-teal-300">mariana@studiorios.com.br / senha123</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro / Onboarding */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-heading text-base font-bold text-white">Criar Conta no ObraSync</h3>
                <p className="text-[11px] text-slate-400">Plano Gratuito com 1 obra ativa inclusa</p>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Nome do Escritório / Arquiteta</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Studio Rios Arquitetura"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mariana Rios"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Senha de Acesso</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-teal-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                >
                  {loading ? "Criando espaço..." : "Criar Meu Escritório"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
