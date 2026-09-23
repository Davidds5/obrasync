# Changelog — ObraSync (Roadmap de Produção Concluído)

Todas as 4 etapas planejadas foram rigorosamente implementadas, validadas e testadas contra o ambiente de produção.

---

## 🚀 [2026-09-22] — Entrega do Ciclo de Recursos Avançados

### 1. 📄 Exportação de Relatório Executivo em PDF
- **Componente Server-Side:** Desenvolvido em `@react-pdf/renderer` (`src/lib/pdf/ExecutiveReportDocument.tsx`) com design editorial arquitetônico refinado (paleta de carvão profundo `#0f172a`, âmbar `#b45309`, superfícies slate `#f8fafc`, tipografia estruturada).
- **Rota Dedicada:** `GET /api/projects/[id]/pdf` gerando stream/buffer binário com cabeçalhos de download direto e isolamento multi-tenant estrito.
- **Interface da Arquiteta:** Botão "Relatório PDF" adicionado na barra de ações rápidas de `src/app/dashboard/obras/[id]/page.tsx`.
- **Validação:** Evidência física gerada e testada via script com dados reais do banco (`test-relatorio-output.pdf`).

### 2. 💳 Webhook de Faturamento e Assinaturas (Stripe)
- **Endpoint:** `POST /api/billing/webhook` com validação criptográfica de assinatura de webhook (`stripe.webhooks.constructEvent`).
- **Ciclo de Vida do Tenant Coberto:**
  - `checkout.session.completed`: Ativação do plano PRO (`status: ACTIVE`).
  - `invoice.payment_succeeded`: Renovação automática de período.
  - `invoice.payment_failed`: Marca o escritório como `PAST_DUE` (alerta de inadimplência sem bloqueio destrutivo imediato).
  - `customer.subscription.updated`: Atualização do status de ciclo de vida.
  - `customer.subscription.deleted`: Cancelamento de assinatura (`status: EXPIRED`, `plan: FREE`).
- **Validação:** Testes de transição de estado executados com sucesso em `test-billing-webhook.js`.

### 3. 📲 Notificação Automática por E-mail ao Cliente Final (Resend)
- **Template com Padrão Visual:** Desenvolvido em `src/lib/email.ts` com design limpo, cabeçalho do escritório, fotos anexadas e CTA seguro direto para o portal da obra.
- **Disparo Automatizado:** Integrado na criação de relatos em `POST /api/projects/[id]/updates` de forma assíncrona, notificando o cliente cadastrado sempre que um relato visível for publicado.
- **Validação:** Script de simulação validado com sucesso (`test-client-notification.js`).

### 4. 📴 PWA & Suporte Offline no Canteiro de Obras
- **Web App Manifest:** `public/manifest.json` com ícones, tema e display standalone configurados.
- **Service Worker:** `public/sw.js` com cache de recursos estáticos e estratégia Network-First com fallback.
- **IndexedDB Sync Engine:** `src/lib/offline-sync.ts` para persistência de relatos e fotos na memória do navegador quando sem sinal de internet.
- **Auto-Sync:** Sincronização automática em background no momento em que a conexão é restabelecida.
- **Componente Visual:** `src/components/OfflineSyncBadge.tsx` informando o status da rede e fila pendente.
