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
  FileDown,
  CheckCircle2,
  X,
  Sparkles,
  WifiOff,
  Clock,
  Eye,
  ChevronRight,
  Lock,
  Building2,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<"diario" | "etapas" | "relatorio">("diario");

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
    <div className="min-h-screen text-[#1F140E] selection:bg-[#C85A17] selection:text-white antialiased">
      {/* Luz ambiente sutil terrosa */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-[#C85A17]/10 via-[#FAF7F2] to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Header / Navbar Tátil */}
      <header className="sticky top-0 z-40 border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17] text-[#FAF6F0] shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-serif-editorial text-lg font-bold tracking-tight text-[#1F140E]">
                Obra<span className="text-[#C85A17]">Sync</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-[#856E64] font-bold font-sans-heading">
                Gestão & Diário de Obras
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
              className="hidden md:flex items-center gap-1.5 btn-secondary-tactile px-3.5 py-1.5 rounded-xl text-xs font-bold"
            >
              <Eye className="h-3.5 w-3.5 text-[#C85A17]" />
              <span>Ver Portal do Cliente</span>
            </Link>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsLoginModalOpen(true);
              }}
              className="btn-secondary-tactile px-4 py-1.5 rounded-xl text-xs font-bold"
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setErrorMsg("");
                setIsRegisterModalOpen(true);
              }}
              className="btn-tactile px-4 py-1.5 rounded-xl text-xs font-bold"
            >
              Começar Grátis
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section Editorial com Filosofia Clovin Tátil */}
      <section className="relative mx-auto max-w-5xl px-4 sm:px-6 pt-16 sm:pt-20 pb-20 text-center">
        {/* Selo Tátil de Certificação */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(200,90,23,0.3)] bg-white px-3.5 py-1 text-xs font-bold text-[#C85A17] shadow-sm mb-6">
          <Sparkles className="h-3.5 w-3.5 text-[#C85A17]" />
          <span>O Padrão Ouro para Escritórios de Arquitetura</span>
        </div>

        {/* Título Imponente com Alto Contraste */}
        <h1 className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#1F140E] leading-[1.14]">
          Acompanhamento de obras com a elegância e o rigor que seu escritório exige.
        </h1>

        {/* Subtítulo Sóbrio e Preciso */}
        <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-[#5C453B] leading-relaxed">
          Elimine a desordem do WhatsApp. Compartilhe com seus clientes uma revista digital exclusiva com fotos em alta definição, cronograma com pesos reais e relatórios em PDF com sua logomarca.
        </p>

        {/* Grupo de Ação Principal Tátil */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold shadow-md"
          >
            <span>Cadastrar Meu Escritório Grátis</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
            className="btn-secondary-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
          >
            <Eye className="h-4 w-4 text-[#C85A17]" />
            <span>Explorar Demonstração ao Vivo</span>
          </Link>
        </div>

        <p className="mt-4 text-[11px] text-[#856E64] font-medium">
          ✓ Sem cartão de crédito • 1 obra ativa inclusa grátis • Configuração em 60 segundos
        </p>

        {/* ==========================================================================
            SHOWCASE INTERATIVO AO VIVO — O PRODUTO REAL EM SUAS MÃOS
            ========================================================================== */}
        <div className="mt-12 text-left">
          <div className="card-surface rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-xl">
            {/* Barra de Controle Superior do Showcase */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-4 mb-6 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1F140E] text-[#FAF6F0] text-xs font-bold">
                  OS
                </div>
                <div>
                  <h3 className="font-heading text-xs sm:text-sm font-bold text-[#1F140E]">
                    Studio Mariana Rios Arquitetura
                  </h3>
                  <p className="text-[10px] text-[#856E64]">Reforma Completa — Apto Jardins 340m²</p>
                </div>
              </div>

              {/* Seletor Segmentado de Abas com Física Tátil */}
              <div className="grid grid-cols-3 gap-1 bg-[#EDE4D8] p-1 rounded-xl">
                <button
                  onClick={() => setActiveShowcaseTab("diario")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    activeShowcaseTab === "diario"
                      ? "bg-white text-[#1F140E] shadow-sm"
                      : "text-[#5C453B] hover:text-[#1F140E]"
                  }`}
                >
                  Diário Fotográfico
                </button>
                <button
                  onClick={() => setActiveShowcaseTab("etapas")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    activeShowcaseTab === "etapas"
                      ? "bg-white text-[#1F140E] shadow-sm"
                      : "text-[#5C453B] hover:text-[#1F140E]"
                  }`}
                >
                  Cronograma
                </button>
                <button
                  onClick={() => setActiveShowcaseTab("relatorio")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    activeShowcaseTab === "relatorio"
                      ? "bg-white text-[#1F140E] shadow-sm"
                      : "text-[#5C453B] hover:text-[#1F140E]"
                  }`}
                >
                  Relatório PDF
                </button>
              </div>
            </div>

            {/* Conteúdo Dinâmico da Demonstração */}
            {activeShowcaseTab === "diario" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#856E64]">
                    Linha do Tempo de Visitas Técnicas
                  </span>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 border border-emerald-300">
                    Acesso Seguro sem Senha
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="interactive-card rounded-2xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#856E64]">
                        <span>Ontem às 14:30</span>
                        <span className="font-bold text-[#C85A17]">Instalações & Climatização</span>
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#1F140E]">
                        Conclusão dos Dutos VRF no Living
                      </h4>
                      <p className="text-xs text-[#5C453B] leading-relaxed">
                        Toda a tubulação de cobre e drenos foram embutidos sem perfuração da alvenaria histórica original.
                      </p>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <img
                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80"
                        alt="Foto da obra"
                        className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                      />
                      <img
                        src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80"
                        alt="Foto de acabamento"
                        className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                      />
                    </div>
                  </div>

                  <div className="interactive-card rounded-2xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#856E64]">
                        <span>Há 3 dias</span>
                        <span className="font-bold text-[#C85A17]">Marcenaria & Marmoraria</span>
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#1F140E]">
                        Instalação da Bancada de Quartzo
                      </h4>
                      <p className="text-xs text-[#5C453B] leading-relaxed">
                        Cortes em 45 graus impecáveis na ilha gourmet. Teste de vedação hidráulica 100% aprovado.
                      </p>
                    </div>
                    <div className="mt-3">
                      <img
                        src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=600&q=80"
                        alt="Bancada instalada"
                        className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeShowcaseTab === "etapas" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-[#1F140E]">
                  <span>Progresso Ponderado Real</span>
                  <span className="text-[#C85A17] font-mono text-sm">74% Concluído</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EDE4D8] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#C85A17] to-[#A25265] w-[74%] rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-3 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#1F140E]">Demolições & Alvenaria</span>
                      <p className="text-[10px] text-[#856E64]">Peso 4 • 100% Concluído</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-3 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#1F140E]">Instalações Hidráulicas</span>
                      <p className="text-[10px] text-[#856E64]">Peso 3 • 100% Concluído</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-white p-3 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#1F140E]">Marcenaria & Móveis Planejados</span>
                      <p className="text-[10px] text-[#C85A17] font-bold">Peso 4 • 45% Concluído</p>
                    </div>
                    <Clock className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-white p-3 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#1F140E]">Pintura & Acabamentos Finos</span>
                      <p className="text-[10px] text-[#856E64]">Peso 2 • Aguardando Marcenaria</p>
                    </div>
                    <span className="text-[10px] font-bold text-[#856E64]">Fase 5/6</span>
                  </div>
                </div>
              </div>
            )}

            {activeShowcaseTab === "relatorio" && (
              <div className="card-surface rounded-2xl border border-[rgba(45,25,15,0.12)] bg-[#FAF7F2] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">
                    Documento Oficial em PDF
                  </span>
                  <h4 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
                    Relatório Executivo de Evolução da Obra
                  </h4>
                  <p className="text-xs text-[#5C453B]">
                    Gere documentos formatados para clientes e construtoras com sua logomarca e fotos em 1 clique.
                  </p>
                </div>
                <button
                  onClick={() => window.open("/api/projects/cmt835t34000687i4gk2jb4i8/pdf", "_blank")}
                  className="btn-tactile shrink-0 flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-sm"
                >
                  <FileDown className="h-4 w-4" />
                  <span>Baixar Exemplo PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Seção 4 Pilares de Engenharia & Diferenciais Táteis */}
      <section className="border-t border-[rgba(45,25,15,0.1)] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#856E64] font-bold font-sans-heading">
              Por que os Melhores Escritórios Escolhem o ObraSync
            </span>
            <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#1F140E]">
              Engenharia robusta por trás de uma experiência elegante.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="interactive-card card-surface rounded-2xl p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17]/10 text-[#C85A17]">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-serif-editorial text-xl font-bold text-[#1F140E]">
                  Cronograma Ponderado
                </h3>
                <p className="text-xs text-[#5C453B] leading-relaxed">
                  Trocar uma fechadura não tem o mesmo peso de erguer a alvenaria. Nosso cálculo ponderado reflete o esforço real do cronograma.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)] text-[11px] font-bold text-[#C85A17]">
                Sem médias mentirosas →
              </div>
            </div>

            {/* Card 2 */}
            <div className="interactive-card card-surface rounded-2xl p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17]/10 text-[#C85A17]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 className="font-serif-editorial text-xl font-bold text-[#1F140E]">
                  Zero Barreiras para o Cliente
                </h3>
                <p className="text-xs text-[#5C453B] leading-relaxed">
                  O cliente final não precisa baixar aplicativos nem lembrar senhas. Ele clica no link do WhatsApp e já está dentro da revista da obra.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)] text-[11px] font-bold text-[#C85A17]">
                Magic Link instantâneo →
              </div>
            </div>

            {/* Card 3 */}
            <div className="interactive-card card-surface rounded-2xl p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17]/10 text-[#C85A17]">
                  <WifiOff className="h-5 w-5" />
                </div>
                <h3 className="font-serif-editorial text-xl font-bold text-[#1F140E]">
                  Modo Canteiro Offline (PWA)
                </h3>
                <p className="text-xs text-[#5C453B] leading-relaxed">
                  Tire fotos e registre anotações mesmo no subsolo ou em áreas sem sinal 4G. Os dados sincronizam sozinhos quando a rede voltar.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)] text-[11px] font-bold text-[#C85A17]">
                IndexedDB & Service Worker →
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabela de Preço Sóbria & Transparente */}
      <section className="border-t border-[rgba(45,25,15,0.1)] bg-[#F7F3EE] py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#856E64] font-bold font-sans-heading">
            Investimento
          </span>
          <h2 className="font-serif-editorial mt-2 text-3xl sm:text-4xl font-normal text-[#1F140E]">
            Planos simples para escritórios de qualquer porte.
          </h2>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {/* Plano Free */}
            <div className="card-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#856E64]">Gratuito</span>
                <h3 className="font-serif-editorial text-2xl font-bold text-[#1F140E] mt-1">Starter</h3>
                <p className="text-xs text-[#5C453B] mt-2">Para arquitetos individuais testando a plataforma.</p>
                <div className="mt-4 text-3xl font-serif-editorial font-bold text-[#1F140E]">R$ 0</div>

                <ul className="mt-6 space-y-2.5 text-xs text-[#5C453B]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>1 Obra Ativa Simultânea</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Diário de Fotos e Etapas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Portal do Cliente sem Senha</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setIsRegisterModalOpen(true)}
                className="btn-secondary-tactile mt-8 w-full py-2.5 rounded-xl text-xs font-bold text-center"
              >
                Criar Conta Gratuita
              </button>
            </div>

            {/* Plano PRO */}
            <div className="card-surface rounded-2xl p-6 flex flex-col justify-between border-2 border-[#C85A17] relative shadow-lg">
              <div className="absolute -top-3 right-6 rounded-full bg-[#C85A17] text-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Mais Escolhido
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C85A17]">Profissional</span>
                <h3 className="font-serif-editorial text-2xl font-bold text-[#1F140E] mt-1">Plano PRO</h3>
                <p className="text-xs text-[#5C453B] mt-2">Para escritórios em crescimento que gerenciam múltiplos clientes.</p>
                <div className="mt-4 text-3xl font-serif-editorial font-bold text-[#1F140E]">
                  R$ 97 <span className="text-xs text-[#856E64] font-normal">/ mês</span>
                </div>

                <ul className="mt-6 space-y-2.5 text-xs text-[#1F140E] font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C85A17]" />
                    <span><strong>Obras Ilimitadas</strong> sem restrição</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C85A17]" />
                    <span><strong>Relatórios em PDF</strong> com sua logomarca</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C85A17]" />
                    <span>Notificações automáticas por e-mail</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C85A17]" />
                    <span>Plantas e documentos de alta resolução</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setIsRegisterModalOpen(true)}
                className="btn-tactile mt-8 w-full py-2.5 rounded-xl text-xs font-bold text-center shadow-md"
              >
                Assinar Plano PRO
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Sóbrio */}
      <footer className="border-t border-[rgba(45,25,15,0.12)] bg-[#F7F3EE] py-10 text-center text-xs text-[#856E64]">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-[#C85A17] text-white flex items-center justify-center text-xs font-bold">
              OS
            </div>
            <span className="font-bold text-[#1F140E]">ObraSync</span>
            <span>— SaaS de Gestão de Obras para Arquitetura</span>
          </div>
          <p>© {new Date().getFullYear()} ObraSync. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* Modal: Login com Animação Tátil */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-md card-surface rounded-2xl p-6 shadow-2xl modal-card-slide">
            <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-3">
              <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">Acessar Escritório</h3>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="text-[#856E64] hover:text-[#1F140E]"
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
                <input
                  type="email"
                  required
                  placeholder="mariana@studiorios.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F140E]">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(45,25,15,0.18)] bg-white px-3.5 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-tactile w-full rounded-xl py-2.5 text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {loading ? "Entrando..." : "Entrar no Painel"}
                </button>
              </div>

              <div className="mt-3 text-center text-[11px] text-[#856E64] border-t border-[rgba(45,25,15,0.08)] pt-3">
                <span>Acesso de teste: </span>
                <span className="font-mono text-[#C85A17] font-bold">mariana@studiorios.com.br / senha123</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registro com Animação Tátil */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="w-full max-w-md card-surface rounded-2xl p-6 shadow-2xl modal-card-slide">
            <div className="flex items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-3">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E]">Criar Conta no ObraSync</h3>
                <p className="text-[11px] text-[#856E64]">1 obra ativa inclusa no plano gratuito</p>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-[#856E64] hover:text-[#1F140E]"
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
                <label className="block text-xs font-bold text-[#1F140E]">Nome do Escritório / Arquiteta</label>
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
