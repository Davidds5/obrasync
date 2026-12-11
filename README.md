# ObraSync — Gestão de Obras e Portal do Cliente para Arquitetos

> **Problema:** escritórios de arquitetura e engenharia perdem horas toda semana enviando fotos e atualizações de obra por WhatsApp, sem histórico centralizado, sem cálculo claro de avanço físico e com clientes sem visibilidade do cronograma.
>
> **Solução:** aplicação web Full Stack multi-tenant onde o escritório gerencia etapas, pesos e fotos da obra, e compartilha um **Portal do Cliente via Magic Link** (mobile-first, sem necessidade de cadastro) com progresso ponderado em tempo real e relatórios em PDF.

- **Demo em produção (Vercel):** https://obrasync-delta.vercel.app *(inclui link público "Ver portal de exemplo" sem login)*

---

## Stack & Arquitetura

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js (Next.js Route Handlers), Prisma ORM, PostgreSQL (Neon), Zod
- **Segurança & Infra:** JWT + bcryptjs, isolamento multi-tenant com `runWithTenant`, rate limit com Upstash Redis, anonimização de IP (LGPD)
- **Integrações:** Stripe (assinaturas e webhooks), Cloudinary (galeria de fotos), Resend (e-mails transacionais), `@react-pdf/renderer` (relatórios)
- **Testes & CI:** 178 testes automatizados em 32 suítes (`node:test`) + GitHub Actions CI

---

## Qualidade e Testes Automatizados

A suíte oficial cobre isolamento multi-tenant/IDOR, validação Zod, webhooks Stripe, cálculo de progresso ponderado, segurança JWT/Cron (timing-safe) e anonimização de IP (LGPD):

```bash
npm test
# 178 testes | 32 suítes | 0 falhas (~2.2s)
```

---

## Decisões Técnicas

1. **Isolamento Multi-Tenant na camada de dados:** uso de contexto por tenant (`runWithTenant`) com testes automatizados que verificam que um `OWNER`/`STAFF` do Tenant A recebe `403`/`404` ao tentar acessar recursos do Tenant B.
2. **Portal do Cliente sem atrito:** acesso via Magic Link com validação opcional de PIN e expiração configurável, evitando abandono por cadastro obrigatório.
3. **Webhooks Stripe resilientes:** tratamento explícito de `checkout.session.completed`, `invoice.payment_failed` (com registro de `pastDueSince` e carência) e `invoice.payment_succeeded`.

---

## Como Rodar Localmente

```bash
# 1. Clone o repositório e instale as dependências
git clone https://github.com/Davidds5/obrasync.git
cd obrasync
npm install

# 2. Configure as variáveis de ambiente
cp .env.example .env

# 3. Gere o Prisma Client e rode as migrações
npx prisma generate
npx prisma migrate deploy

# 4. Execute os testes e inicie o servidor
npm test
npm run dev
```

Acesse `http://localhost:3000`.
