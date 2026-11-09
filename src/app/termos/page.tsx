import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileCheck, Scale, AlertTriangle } from "lucide-react";
import { TERMS_VERSION, DPO_CONTACT_EMAIL, LEGAL_COMPANY_NAME, LEGAL_JURISDICTION } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Termos de Uso — ObraSync",
  description: "Termos e condições gerais de contratação e uso da plataforma SaaS ObraSync.",
};

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#292524] selection:bg-[#FDBA74] selection:text-[#7C2D12]">
      {/* Topo / Header */}
      <header className="border-b border-[rgba(45,25,15,0.08)] bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#5C453B] hover:text-[#C85A17] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao Início</span>
          </Link>
          <span className="text-[11px] font-mono text-[#856E64] bg-[#F7F3EE] px-2.5 py-1 rounded-full border border-[rgba(45,25,15,0.08)]">
            Versão Vigente: {TERMS_VERSION}
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-2xl border border-[rgba(45,25,15,0.12)] bg-white p-8 sm:p-12 shadow-sm space-y-8">
          
          {/* Título & Introdução */}
          <div className="border-b border-[rgba(45,25,15,0.08)] pb-6">
            <div className="flex items-center gap-2.5 text-[#C85A17] mb-2">
              <Scale className="h-6 w-6" />
              <span className="text-xs font-bold uppercase tracking-wider">Contrato de Adesão & Licença de Software</span>
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#1F140E]">
              Termos de Uso
            </h1>
            <p className="mt-2 text-xs text-[#856E64]">
              Última atualização: 01 de novembro de 2026 • Contrato de Licenciamento de Software como Serviço (SaaS).
            </p>
          </div>

          {/* Alerta de Revisão */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <span>⚠️</span>
              <span>Nota de Validação Jurídica:</span>
            </p>
            <p className="text-amber-800">
              Estes Termos de Uso regulam a relação entre o ObraSync e o Usuário Contratante. Trechos com a marcação <strong>[REVISAR COM ADVOGADO]</strong> exigem definição jurídica final da entidade prestadora.
            </p>
          </div>

          {/* Seção 1 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              1. Objeto e Aceitação
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O presente instrumento estabelece os termos e condições aplicáveis ao acesso e utilização do software como serviço denominado <strong>ObraSync</strong>, de propriedade de <strong>{LEGAL_COMPANY_NAME}</strong>.
            </p>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              Ao assinalar a caixa &quot;Li e concordo com os Termos de Uso e a Política de Privacidade&quot; no ato de cadastro, o usuário declara ter capacidade civil plena, ter lido, compreendido e aceitado integralmente todas as cláusulas aqui estipuladas.
            </p>
          </section>

          {/* Seção 2 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              2. Modalidade de Serviço & Planos
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O ObraSync opera em modelo de computação em nuvem multi-inquilino (multi-tenant), ofertando as seguintes modalidades de uso:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#5C453B]">
              <li>
                <strong>Plano Gratuito / Avaliação (Trial):</strong> Permite o cadastro e gerenciamento de até 1 (uma) obra ativa simultânea para avaliação das funcionalidades da plataforma.
              </li>
              <li>
                <strong>Plano PRO (Assinatura Recorrente):</strong> Disponibiliza gestão ilimitada de obras, upload de imagens em alta resolução, portal interativo para clientes finais via Magic Link, exportação de relatórios em PDF com identidade visual e rate limiting dedicado. O valor da assinatura é cobrado mensalmente via cartão de crédito processado pelo Stripe.
              </li>
            </ul>
          </section>

          {/* Seção 3 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              3. Cobrança, Inadimplência e Período de Graça
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              Em caso de recusa ou insucesso na cobrança periódica da assinatura (Stripe status: <em>past_due</em>):
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#5C453B]">
              <li>O ObraSync concede um <strong>período de tolerância de 7 (sete) dias corridos</strong> para a regularização dos dados de pagamento sem qualquer corte imediato nos serviços;</li>
              <li>Decorrido o prazo de tolerância sem quitação, o acesso ao painel do escritório e aos links públicos dos clientes será automaticamente bloqueado sob o status <em>EXPIRED</em>;</li>
              <li>Os dados cadastrados permanecerão preservados pelo período de 90 (noventa) dias após a expiração, permitindo a reativação da conta a qualquer momento mediante regularização.</li>
            </ul>
          </section>

          {/* Seção 4 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              4. Responsabilidades do Usuário e Uso Ético
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O usuário é o único responsável pela veracidade dos dados inseridos na plataforma, bem como pela obtenção do consentimento ou autorização legal necessária de seus clientes para inclusão de nomes e fotografias das obras no sistema. É terminantemente proibido:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#5C453B]">
              <li>Inserir materiais de teor ilícito, discriminatório, pornográfico ou ofensivo;</li>
              <li>Realizar engenharia reversa, descompilação, scraping abusivo ou tentativas de contorno dos limites de taxa (rate limits);</li>
              <li>Compartilhar credenciais de acesso individuais entre terceiros não autorizados.</li>
            </ul>
          </section>

          {/* Seção 5 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              5. Rescisão e Exclusão Definitiva de Conta (LGPD)
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O usuário proprietário (OWNER) pode solicitar o encerramento contratual e a exclusão completa de seus dados a qualquer momento diretamente pela área de configurações ou via requisição à API <code>DELETE /api/account</code>.
            </p>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O processo de exclusão cancela a assinatura no gateway de pagamento e remove em cascata e de maneira irrevogável todas as obras, relatos, fotos e anexos vinculados ao escritório.
            </p>
          </section>

          {/* Seção 6 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              6. Limitação de Responsabilidade e SLA
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              O ObraSync emprega os melhores esforços técnicos para garantir disponibilidade e estabilidade na nuvem. Contudo, a plataforma não se responsabiliza por:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#5C453B]">
              <li>Interrupções provocadas por falhas de conectividade de internet no canteiro de obras (disponibilizado modo offline com sincronização posterior via Service Worker);</li>
              <li>Instabilidades de infraestrutura de terceiros (como falhas globais da AWS, Cloudinary ou Stripe);</li>
              <li>Prejuízos indiretos, lucros cessantes ou danos morais decorrentes do uso da plataforma [REVISAR COM ADVOGADO: teto de responsabilidade limitado ao valor pago nos últimos 3 meses].</li>
            </ul>
          </section>

          {/* Seção 7 */}
          <section className="space-y-3 border-t border-[rgba(45,25,15,0.08)] pt-6">
            <h2 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
              7. Legislação Aplicável e Foro de Eleição
            </h2>
            <p className="text-xs leading-relaxed text-[#5C453B]">
              Este contrato é regido e executado de acordo com a legislação brasileira. Para dirimir qualquer controvérsia decorrente destes Termos, as partes elegem a Comarca de <strong>{LEGAL_JURISDICTION}</strong>, com exclusão de qualquer outro foro.
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}

