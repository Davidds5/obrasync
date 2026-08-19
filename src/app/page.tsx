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
    <div className="min-h-screen bg-[#faf8f5] text-stone-800 selection:bg-amber-800 selection:text-white antialiased">
      {/* Soft Architectural Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] bg-gradient-to-b from-amber-200/30 via-orange-100/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-900 text-amber-50 font-bold shadow-md shadow-amber-950/10">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading text-lg font-bold tracking-tight text-stone-900">
                Obra<span className="text-amber-800">Sync</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-stone-600 font-semibold">
                SaaS de Arquitetura
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/acompanhar/jardins-340-token-demo"
              className="hidden text-xs font-semibold text-stone-800 transition hover:text-amber-800 md:block bg-stone-100/90 px-3.5 py-2 rounded-xl border border-stone-300"
            >
              👁️ Ver Portal do Cliente (Demo)
            </Link>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsLoginModalOpen(true);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-800 shadow-sm transition hover:border-stone-400 hover:bg-stone-50"
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsRegisterModalOpen(true);
              }}
              className="rounded-xl bg-amber-900 px-4 py-2 text-xs font-bold text-white shadow-md shadow-amber-950/15 transition hover:bg-amber-800"
            >
              Começar Grátis
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-5xl px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-800/20 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-900 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" />
          <span>Experiência premium e afetiva para clientes de arquitetura</span>
        </div>

        <h1 className="font-heading mt-6 text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl md:text-6xl leading-[1.15]">
          Acompanhamento de obras com a{" "}
          <span className="bg-gradient-to-r from-amber-800 via-amber-900 to-stone-800 bg-clip-text text-transparent">
            elegância do seu escritório
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-stone-600 leading-relaxed">
          Substitua mensagens perdidas no WhatsApp por um portal exclusivo, limpo e acolhedor.
          Fotos diárias, cronograma com progresso ponderado e documentos centralizados.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-amber-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-950/20 transition hover:bg-amber-800 hover:scale-[1.02]"
          >
            Cadastrar meu escritório
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/acompanhar/jardins-340-token-demo"
            className="flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-stone-400 hover:bg-stone-50"
          >
            Explorar demonstração ao vivo
          </Link>
        </div>

        {/* Mockup / Dashboard Preview */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-xl shadow-stone-200/60 text-left">
          {/* Top Mockup Bar */}
          <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50/80 px-6 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-stone-300" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-stone-400" />
              <span className="ml-3 font-mono text-xs text-stone-500">
                obrasync.com/acompanhar/jardins-340
              </span>
            </div>
            <span className="rounded-full bg-amber-100 border border-amber-300/80 px-3 py-1 text-xs font-bold text-amber-900">
              58% Concluído
            </span>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-6">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-amber-800">Obra em Destaque</span>
                <h3 className="font-heading text-xl font-bold text-stone-900 mt-1">Reforma Completa - Apto Jardins 340m²</h3>
                <p className="text-xs text-stone-500">Al. Lorena, 1420 - Jardins, São Paulo • Cliente: Carolina & Lucas Ferraz</p>
              </div>
              <div className="w-full md:w-64">
                <div className="flex justify-between text-xs font-semibold text-stone-700 mb-1.5">
                  <span>Progresso Ponderado</span>
                  <span className="text-amber-900 font-bold">58%</span>
                </div>
                <div className="h-2.5 w-full bg-stone-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-700 to-amber-900 rounded-full w-[58%]" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-stone-500">Fase Atual</span>
                  <span className="rounded-full bg-amber-100 text-amber-900 text-[10px] px-2 py-0.5 border border-amber-300 font-semibold">Em Andamento</span>
                </div>
                <p className="font-heading font-bold text-stone-900 text-sm mt-2">Instalações Elétricas & Ar-Condicionado</p>
                <p className="text-xs text-stone-500 mt-1">Peso da Fase: 4 • Previsão: 30/08</p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
                <span className="text-[11px] font-bold uppercase text-stone-500">Último Relato no Diário</span>
                <p className="font-heading font-bold text-stone-800 text-sm mt-2 line-clamp-1">"Passagem das tubulações VRF concluída"</p>
                <p className="text-xs text-amber-900 mt-1 flex items-center gap-1 font-semibold">
                  <ImageIcon className="h-3 w-3" /> 2 fotos anexadas • Visível pro cliente
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
                <span className="text-[11px] font-bold uppercase text-stone-500">Acesso do Cliente</span>
                <p className="font-mono text-xs text-amber-900 mt-2 truncate font-medium">/acompanhar/jardins-340-token-demo</p>
                <p className="text-xs text-stone-500 mt-1">Zero senhas, direto pelo celular</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tutorial: Como Funciona em 3 Passos Simples */}
      <section className="border-t border-stone-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-800/20 bg-amber-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
              <span>Tutorial Rápido</span>
            </div>
            <h2 className="font-heading mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Como usar o ObraSync em 3 passos simples
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-xs sm:text-sm text-stone-500">
              Veja como é rápido e intuitivo criar sua conta, cadastrar uma obra e encantar seu cliente final.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Passo 1 */}
            <div className="relative rounded-3xl border border-stone-200/90 bg-[#faf8f5] p-7 shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-900 text-sm font-bold text-white shadow-sm">
                  1
                </span>
                <span className="rounded-full bg-stone-200/80 px-2.5 py-0.5 text-[10px] font-semibold text-stone-700">
                  Cadastro Rápido
                </span>
              </div>
              <h3 className="font-heading mt-6 text-lg font-bold text-stone-900">Cadastre sua Obra</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Clique em <strong>"Nova Obra"</strong> no painel. O sistema já cria automaticamente as 7 etapas padrão
                da arquitetura com pesos equilibrados, que você pode personalizar como quiser.
              </p>
            </div>

            {/* Passo 2 */}
            <div className="relative rounded-3xl border border-stone-200/90 bg-[#faf8f5] p-7 shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-800 text-sm font-bold text-white shadow-sm">
                  2
                </span>
                <span className="rounded-full bg-stone-200/80 px-2.5 py-0.5 text-[10px] font-semibold text-stone-700">
                  Dia a Dia
                </span>
              </div>
              <h3 className="font-heading mt-6 text-lg font-bold text-stone-900">Atualize o Diário e Status</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Marque etapas como <em>"Em Andamento"</em> ou <em>"Concluída"</em> para recalcular o progresso, tire fotos
                pelo celular e anexe plantas em PDF no painel.
              </p>
            </div>

            {/* Passo 3 */}
            <div className="relative rounded-3xl border border-stone-200/90 bg-[#faf8f5] p-7 shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-800 text-sm font-bold text-white shadow-sm">
                  3
                </span>
                <span className="rounded-full bg-stone-200/80 px-2.5 py-0.5 text-[10px] font-semibold text-stone-700">
                  Zero Fricção
                </span>
              </div>
              <h3 className="font-heading mt-6 text-lg font-bold text-stone-900">Envie o Link pro Cliente</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Copie o <strong>Link do Cliente</strong> e envie pelo WhatsApp. O cliente acessa na hora direto pelo
                celular, sem precisar criar conta ou memorizar senhas!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="border-t border-stone-200 bg-[#f5f0eb] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Projetado sob medida para o fluxo da arquitetura
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-stone-600">Tudo o que você precisa sem burocracia nem softwares pesados.</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-stone-900">Progresso Ponderado Real</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Cada fase tem um peso customizado (Demolição, Alvenaria, Acabamento). O cliente vê a porcentagem real
                sem ilusões.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-stone-900">Zero Fricção pro Cliente</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Seus clientes não precisam criar contas nem lembrar senhas. Um link seguro dá acesso direto pelo
                celular em formato feed.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-base font-bold text-stone-900">Privacidade & Controle Total</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                Anotações internas e fotos de bastidores ficam 100% privadas. O cliente só vê aquilo que você aprovar para publicar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modal: Login */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h3 className="font-heading text-base font-bold text-stone-900">Acessar Escritório</h3>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="mariana@studiorios.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-amber-900 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-950/15 transition hover:bg-amber-800 disabled:opacity-50"
                >
                  {loading ? "Entrando..." : "Entrar no Painel"}
                </button>
              </div>

              <div className="mt-3 text-center text-[11px] text-stone-500 border-t border-stone-200 pt-3">
                <span>Acesso de teste: </span>
                <span className="font-mono text-amber-900 font-semibold">mariana@studiorios.com.br / senha123</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro / Onboarding */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h3 className="font-heading text-base font-bold text-stone-900">Criar Conta no ObraSync</h3>
                <p className="text-[11px] text-stone-500">Plano Gratuito com 1 obra ativa inclusa</p>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">Nome do Escritório / Arquiteta</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Studio Rios Arquitetura"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mariana Rios"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@escritorio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">Senha de Acesso</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-amber-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-amber-900 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-950/15 transition hover:bg-amber-800 disabled:opacity-50"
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
