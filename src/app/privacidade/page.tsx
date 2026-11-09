import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Mail, Lock, Server, FileText } from "lucide-react";
import { PRIVACY_POLICY_VERSION, DPO_CONTACT_EMAIL, LEGAL_COMPANY_NAME, LEGAL_JURISDICTION } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de Privacidade — ObraSync",
  description: "Transparência, tratamento e proteção de dados pessoais em conformidade com a LGPD (Lei nº 13.709/2018).",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-zinc-50 to-zinc-100 text-zinc-900 selection:bg-[#18181B] selection:text-white">
      {/* Topo / Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao Início</span>
          </Link>
          <span className="text-[11px] font-mono text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-full border border-zinc-200">
            Versão Vigente: {PRIVACY_POLICY_VERSION}
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 sm:p-12 shadow-sm space-y-8">
          
          {/* Título & Introdução */}
          <div className="border-b border-zinc-200 pb-6">
            <div className="flex items-center gap-2.5 text-zinc-900 mb-2">
              <ShieldCheck className="h-6 w-6" />
              <span className="text-xs font-bold uppercase tracking-wider">Privacidade & Proteção de Dados</span>
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-zinc-900">
              Política de Privacidade
            </h1>
            <p className="mt-2 text-xs text-zinc-500">
              Última atualização: 01 de novembro de 2026 • Em conformidade com a Lei Geral de Proteção de Dados (Lei Federal nº 13.709/2018 — LGPD).
            </p>
          </div>

          {/* Alerta de Revisão */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <span>⚠️</span>
              <span>Nota de Governança e Conformidade Jurídica:</span>
            </p>
            <p className="text-amber-800">
              Este documento estabelece as diretrizes oficiais de tratamento de dados da plataforma ObraSync. Trechos identificados com <strong>[REVISAR COM ADVOGADO]</strong> indicam campos específicos que devem ser customizados de acordo com os atos constitutivos finais da sociedade controladora.
            </p>
          </div>

          {/* Seção 1 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900] flex items-center gap-2">
              <span>1. Identificação do Controlador</span>
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              A plataforma <strong>ObraSync</strong> é operada e disponibilizada por <strong>{LEGAL_COMPANY_NAME}</strong>, inscrita no CNPJ sob o nº <strong>[REVISAR COM ADVOGADO: 00.000.000/0001-00]</strong>, com sede em <strong>[REVISAR COM ADVOGADO: Endereço completo da sede social]</strong>, doravante denominada simplesmente como &quot;Controlador&quot; ou &quot;ObraSync&quot;.
            </p>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              Para assuntos relacionados à privacidade e ao exercício de direitos dos titulares de dados, o Encarregado pelo Tratamento de Dados Pessoais (DPO) pode ser acionado diretamente pelo canal:{" "}
              <a href={`mailto:${DPO_CONTACT_EMAIL}`} className="font-bold text-[#18181B] underline">
                {DPO_CONTACT_EMAIL}
              </a>.
            </p>
          </section>

          {/* Seção 2 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              2. Dados Coletados e Formas de Coleta
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              A coleta de dados restringe-se estritamente ao necessário para a prestação dos serviços contratados (princípio da necessidade e minimização da LGPD, Art. 6º, III):
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[text-zinc-600]">
              <li>
                <strong>Dados Cadastrais da Arquiteta/Equipe:</strong> Nome completo, endereço de e-mail corporativo, nome do escritório, senha criptografada (hash irreversible bcrypt com salt de 10 rounds), data e versão de aceite dos termos.
              </li>
              <li>
                <strong>Dados de Clientes e Proprietários de Obras:</strong> Nome ou identificador do cliente, e-mail para envio de notificações, telefone opcional e endereço da obra (sanitizado e anonimizado em visualizações públicas).
              </li>
              <li>
                <strong>Diários de Obra e Documentos Técnicos:</strong> Fotografias do canteiro de obras, relatórios descritivos, memoriais, cronogramas de etapas e plantas/documentos em PDF anexados pelo escritório.
              </li>
              <li>
                <strong>Metadados Técnicos de Navegação:</strong> Registros de acesso com <em>endereço IP já anonimizado</em> (zeramento do último octeto no IPv4 e dos últimos 80 bits no IPv6 antes de qualquer persistência em banco), identificador de navegador (User-Agent), timestamps e páginas requisitadas.
              </li>
            </ul>
          </section>

          {/* Seção 3 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              3. Finalidades e Bases Legais de Tratamento
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[rgba(45,25,15,0.1)] rounded-lg">
                <thead className="bg-[#F4F4F5] text-[text-zinc-900] font-bold">
                  <tr>
                    <th className="p-2.5 border-b border-[rgba(45,25,15,0.1)]">Finalidade</th>
                    <th className="p-2.5 border-b border-[rgba(45,25,15,0.1)]">Base Legal (LGPD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(45,25,15,0.06)] text-[text-zinc-600]">
                  <tr>
                    <td className="p-2.5">Criação de conta, gestão de login, emissão de sessões autenticadas e suporte</td>
                    <td className="p-2.5 font-medium">Execução de Contrato (Art. 7º, V)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">Processamento de assinaturas e faturamento recorrente do Plano PRO</td>
                    <td className="p-2.5 font-medium">Execução de Contrato (Art. 7º, V)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">Envio de notificações de novas visitas de obra aos clientes cadastrados</td>
                    <td className="p-2.5 font-medium">Execução de Contrato / Legítimo Interesse (Art. 7º, IX)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">Prevenção a fraudes, rate limiting, proteção contra ataques de força bruta e auditoria de segurança</td>
                    <td className="p-2.5 font-medium">Cumprimento de Obrigação Legal e Legítimo Interesse (Art. 7º, II e IX)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Seção 4 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              4. Compartilhamento com Subprocessadores de Dados
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              Para a operacionalização segura da infraestrutura em nuvem, o ObraSync compartilha dados com operadores terceirizados especializados, mantendo contratos com rigorosos padrões de segurança da informação:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-[text-zinc-600]">
              <li>
                <strong>Stripe Inc. (EUA/Global):</strong> Processador de pagamentos, cobrança e checkout seguro. O ObraSync não armazena dados de cartão de crédito em seus servidores.
              </li>
              <li>
                <strong>Cloudinary Ltd. (EUA/Global):</strong> Armazenamento e entrega otimizada em CDN de fotos e plantas técnicas das obras cadastradas.
              </li>
              <li>
                <strong>Resend Inc. (EUA):</strong> Envio de e-mails transacionais (boas-vindas, lembretes de ciclo de vida e notificações de diários atualizados).
              </li>
              <li>
                <strong>Upstash Inc. (EUA/Global):</strong> Infraestrutura Redis serverless para rate limiting distribuído e mitigação de ataques DDoS.
              </li>
              <li>
                <strong>Neon Inc. (AWS us-east-2):</strong> Banco de dados relacional PostgreSQL serverless com isolamento lógico multi-tenant e criptografia em repouso.
              </li>
            </ul>
          </section>

          {/* Seção 5 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              5. Retenção, Descarte e Exclusão de Dados
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              Os dados pessoais são retidos apenas pelo período necessário ao cumprimento das finalidades pactuadas:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[text-zinc-600]">
              <li>
                <strong>Logs de Acesso à Plataforma:</strong> Anonimizados na entrada e excluídos permanentemente por rotina automatizada a cada <strong>90 dias</strong> (retenção máxima).
              </li>
              <li>
                <strong>Exclusão de Conta pelo Titular (Art. 18, VI da LGPD):</strong> O escritório pode a qualquer momento acionar a exclusão definitiva de sua conta no painel (rota <code>DELETE /api/account</code>). A exclusão remove em cascata e de forma irreversível: o tenant, os usuários, as obras, os relatos fotográficos, as etapas, os documentos e os arquivos remotos no Cloudinary, cancelando também qualquer assinatura ativa no Stripe.
              </li>
            </ul>
          </section>

          {/* Seção 6 */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              6. Direitos do Titular de Dados
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              Em estrita conformidade com o Artigo 18 da LGPD, você tem direito a solicitar a qualquer momento:
            </p>
            <ol className="list-decimal pl-5 space-y-1 text-xs text-[text-zinc-600]">
              <li>Confirmação da existência de tratamento e acesso aos dados pessoais;</li>
              <li>Correção de dados incompletos, inexatos ou desatualizados;</li>
              <li>Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;</li>
              <li>Portabilidade dos dados a outro fornecedor de serviço;</li>
              <li>Revogação do consentimento e eliminação completa dos dados pessoais tratados.</li>
            </ol>
            <p className="text-xs text-[text-zinc-600]">
              Para exercer qualquer destes direitos, basta enviar uma mensagem formal para <strong>{DPO_CONTACT_EMAIL}</strong>. As solicitações serão atendidas no prazo legal de até 15 (quinze) dias.
            </p>
          </section>

          {/* Seção 7 */}
          <section className="space-y-3 border-t border-[rgba(45,25,15,0.08)] pt-6">
            <h2 className="font-serif-editorial text-lg font-bold text-[text-zinc-900]">
              7. Foro de Eleição
            </h2>
            <p className="text-xs leading-relaxed text-[text-zinc-600]">
              Esta Política é regida e interpretada exclusivamente segundo as leis da República Federativa do Brasil. Para a resolução de eventuais litígios oriundos deste instrumento, fica eleito o Foro da <strong>{LEGAL_JURISDICTION}</strong>, com renúncia expressa a qualquer outro, por mais privilegiado que seja.
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}

