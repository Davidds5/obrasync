  # Changelog — ObraSync (Roadmap de Produção Concluído)

---

## ⚡ [2026-11-23] — Resolução de Indisponibilidade do /admin, Mitigação de Respostas Vazias & Refinamentos Mobile

### 1. 🔍 Integridade de Dados & Provisionamento do Upstash Redis
- **Integridade Confirmada no Neon PostgreSQL:** 100% dos dados intactos (4 escritórios, 5 usuários e 3 obras preservados).
- **Ativação do Redis em Produção:** Credenciais cadastradas na Vercel e rate limiting distribuído restabelecido.
- **Painel /admin Totalmente Operacional:** Rotas `/api/admin/tenants` e `/api/admin/metrics` respondendo com HTTP 200 OK.

### 2. 🛡️ Mitigação de Robustez contra Respostas Vazias
- **Desacoplamento de Validação de Ambiente:** Removido throw síncrono fatal no topo do módulo `src/lib/env.ts`.
- **Blindagem de Handlers de API:** 100% das rotas de API protegidas com `try/catch` + `handleApiError`, garantindo que toda resposta contenha JSON válido.
- **Leitura Segura no Frontend (`src/lib/safe-fetch.ts`):** Sanitização de respostas vazias ou HTML de erro no front, eliminando o erro técnico `SyntaxError: Unexpected end of JSON input`.

### 3. 📱 Refinamentos de UI Mobile & Alinhamento Visual
- **Restauração do Scroll Nativo no Mobile (`src/app/globals.css`):** Removidos `overflow-x: clip`, `html { overflow-y: auto }` e `body { touch-action: pan-y }` que travavam o gesto de swipe no iOS Safari / WebKit. A rolagem no portal do cliente agora é 100% fluida.
- **Suporte a Safe Areas no iOS (`src/app/layout.tsx`):** Adicionado `viewportFit: "cover"` para respeito a `env(safe-area-inset-bottom)` em iPhones com Face ID/Dynamic Island.
- **Padronização Visual de Status de Etapas (`src/components/dashboard/obra/StageStatusMenu.tsx`):** Largura uniforme padronizada em `w-[124px] sm:w-[128px]` e altura mínima de 44px para todos os estados (*"Concluída"*, *"Em andamento"*, *"Não iniciada"*), mantendo alinhamento consistente em coluna.
- **Prevenção de Quebra em Rodapé de Cards (`src/components/dashboard/ProjectCard.tsx`):** `whitespace-nowrap` explícito no `<span>Ver Portal</span>` e balanceamento de espaçamentos para linha única em qualquer largura.
- **Respiro no FAB Central (`src/components/navigation/BottomNavBar.tsx`):** Ajuste de respiro do botão "+" e label "Nova" contra a barra home do iPhone.

---

## 🛡️ [2026-11-23] — Correção e Mitigação das Vulnerabilidades de Segurança (Auditoria de Pentest)

### 1. 🛑 VULN-02 (ALTA): RBAC Estrito contra Ações Indevidas de STAFF
- **Proteção de Exclusão e Configuração de Obras:** Em `src/app/api/projects/[id]/route.ts` (métodos `PATCH` e `DELETE`), adicionada checagem explícita de papel do usuário (`role`). Usuários com perfil `STAFF` que tentarem alterar metadados estruturais ou realizar soft-delete da obra são bloqueados imediatamente com código `HTTP 403 Forbidden`.
- **Proteção de Criação de Obras:** Em `src/app/api/projects/route.ts` (`POST`), apenas `OWNER` e `SUPER_ADMIN` podem cadastrar novas obras. `STAFF` recebe 403.
- **Proteção de Exclusão de Etapas e Documentos:** Em `src/app/api/projects/[id]/stages/route.ts` (`DELETE`) e `src/app/api/projects/[id]/documents/route.ts` (`DELETE`), a exclusão é restrita a `OWNER` e `SUPER_ADMIN`.
- **Proteção de Checkout e Assinaturas:** Em `src/app/api/billing/checkout/route.ts` (`POST`), apenas `OWNER` e `SUPER_ADMIN` podem iniciar sessões de pagamento do Stripe para o escritório.
- **Permissões Operacionais Preservadas para STAFF:** O perfil `STAFF` mantém acesso completo para atualizar o status e progresso de etapas (`PATCH /api/projects/[id]/stages`) e publicar relatos com fotos no diário de obra (`POST /api/projects/[id]/updates`).

### 2. 🌐 VULN-01 (ALTA): IP Confiável no Runtime Vercel & Teto Global de PIN
- **Extração Segura de IP (`getTrustedClientIp`):** Função utilitária em `src/lib/rate-limit.ts` reescrita com base na documentação oficial do Next.js 16 e Vercel Edge. Identificado que `req.ip` foi removido no Next.js 15+ e que `x-vercel-ip` não existe na Vercel. A extração agora prioriza `x-real-ip` e `x-vercel-forwarded-for`, que são injetados e sobrescritos obrigatoriamente pela borda da Vercel a partir do socket real da conexão TCP. Headers forjados de `x-forwarded-for` e `x-real-ip` são sumariamente descartados pela borda (comprovado empiricamente via rota de diagnóstico em preview na Vercel).
- **Teto Global por Obra (`pin_global_attempt:${token}`):** Adicionada trava de segurança com limite de 15 tentativas em 10 minutos por token de obra. Mesmo que um atacante utilize botnets ou forje cabeçalhos de múltiplos IPs, a 16ª tentativa incorreta bloqueia globalmente o acesso via PIN daquela obra com `HTTP 429 Too Many Requests`.

### 3. 🔑 VULN-03 (MÉDIA): Revogação Compulsória de Sessão no Logout
- **Invalidação Server-Side Imediata:** Em `src/app/api/auth/me/route.ts` (`DELETE`), o logout padrão agora invoca incondicionalmente `revokeAllUserSessions(userId)`, incrementando o `tokenVersion` do usuário no banco de dados. Qualquer token JWT prévio capturado ou copiado por terceiros é imediatamente invalidado com `HTTP 401 Unauthorized`.

### 4. 🔏 VULN-04 (MÉDIA): Sanitização de Erros em Respostas 500 (Zero Leaks)
- **Eliminação de Vazamento de Mensagens de Banco:** Em `src/app/api/admin/tenants/route.ts` e `src/app/api/billing/webhook/route.ts`, os retornos manuais `{ error, details: errMessage }` foram substituídos por `handleApiError(error, "...")`. Mensagens internas do Prisma (códigos de constraint, nomes de colunas e stacks) agora são estritamente ocultadas em produção e testes.

### 5. ⚡ VULN-05 (MÉDIA): Exigência Estrita de Upstash Redis em Produção
- **Validação Antecipada de Ambiente (`src/lib/env.ts`):** As variáveis `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` foram adicionadas a `requiredProductionEnvVars`. Tentativas de iniciar o servidor em produção sem o Redis configurado disparam erro fatal impeditivo, garantindo que o rate limiting distribuído nunca fique inativo silenciosamente.

### 6. 🛡️ VULN-06, VULN-07 e VULN-08: Hardening Adicional
- **Ocultação de Fingerprinting (VULN-06):** Adicionado `poweredByHeader: false` no `next.config.ts`, removendo o cabeçalho `X-Powered-By: Next.js`.
- **Política de Senhas Fortes (VULN-08):** `authRegisterSchema` em `src/lib/validations.ts` atualizado para exigir senha com no mínimo 10 caracteres (anteriormente 6).
- **Prevenção de Quebra de Linha em Cards (`ProjectCard.tsx`):** Adicionado `shrink-0 whitespace-nowrap` e balanceamento de espaçamentos no rodapé dos cards do painel, impedindo que o link "Ver Portal" quebre para uma segunda linha em larguras compactas.
- **Suíte de Testes Automatizados TDD (`tests/security-fixes-audit.test.js`):** Implementados 15 testes automatizados cobrindo todas as vulnerabilidades (fase Red comprovada antes das correções e Green após as correções). Suíte global expandida de 158 para 173 testes com 100% de sucesso.

---

## 📱 [2026-11-23] — Desbloqueio do Scroll Touch no Portal do Cliente & Padronização de Largura dos Botões de Status

### 1. 📜 Desbloqueio de Scroll Touch no iOS Safari (`globals.css` & Portal do Cliente)
- **Substituição de `overflow-x: hidden` por `overflow-x: clip`:** No iOS Safari, `overflow-x: hidden` no `html` e `body` cria um container interno de rolagem e bloqueia o gesto de rolagem vertical da janela (`touch scroll lock`). A adoção de `overflow-x: clip` elimina o overflow horizontal sem interferir no eixo Y.
- **Ativação de Rolagem Tátil com Momentum:** Adicionado `-webkit-overflow-scrolling: touch`, `touch-action: pan-y` e `overflow-y: auto` no `html`/`body`.
- **Safe Area Padding no Portal do Cliente (`/acompanhar/[token]`):** Adicionado `min-h-[100dvh]` e `pb-[calc(140px+env(safe-area-inset-bottom))]` (além de `pb-10` nas abas de Diário, Etapas e Plantas), garantindo que o último card de documento ou etapa nunca fique preso atrás da barra inferior do Safari e tenha rolagem fluida e confortável para cima e para baixo.

### 2. 📏 Largura Padronizada Uniforme dos Botões de Status (`StageStatusMenu.tsx`)
- **Fim do Visual Desalinhado / Jagged:** O botão do seletor de status agora possui largura fixa padronizada (`w-[124px] sm:w-[128px] shrink-0`) com `justify-between` e `px-2.5`.
- **Alinhamento em Coluna Perfeita:** Todos os três estados ("Concluída", "Em andamento" e "Não iniciada") agora ocupam rigorosamente a mesma largura, alinhando as bordas esquerdas, direitas e os chevrons em uma linha vertical limpa e simétrica na lista de etapas.

---

## 📱 [2026-11-22] — Correção Definitiva de Stacking Context, Portal Fixed & Títulos sem Corte

### 1. 🌐 Renderização via Portal (`createPortal` no `document.body`)
- **Imunidade a Stacking Contexts e Overflow:** `StageStatusMenu.tsx` e `StageActionsMenu.tsx` agora são renderizados diretamente no `document.body` com `position: fixed` e token unificado `MENU_PORTAL_Z_INDEX = 9999`, extinguindo o bug em que o menu ficava preso atrás da linha seguinte da lista.
- **Remoção de Transform Ocioso (`globals.css`):** Removido `transform: translateZ(0)` de `.stage-row` e `.interactive-item` quando em repouso, prevenindo a criação de contextos de empilhamento indesejados no CSS.
- **Alinhamento à Direita com Clamping:** Posição calculada via `getBoundingClientRect()`, alinhando a borda direita do menu exatamente com a borda direita do botão trigger e com margem segura de 8px em relação aos limites da viewport.
- **Flip Vertical Automático:** Abertura para cima quando a etapa estiver próxima ao rodapé ou à barra inferior de navegação (`window.innerHeight - rect.bottom < menuHeight`).

### 2. 📜 Fechamento Inteligente & Proteção Touch
- **Fechamento ao Rolar e Redimensionar:** Menus fecham automaticamente ao rolar a página ou redimensionar a janela, com proteção de 100ms contra micro-scrolls acidentais de toque no iPhone.
- **Menu Único:** Disparo do evento customizado `obrasync:close-menus` garantindo que apenas um menu (seja de status ou de ações) fique aberto por vez na tela.
- **Devolução de Foco:** Foco acessível é retornado imediatamente ao botão trigger ao fechar com Esc, clique fora ou seleção.

### 3. ✍️ Títulos de Etapas Completos sem Reticências
- **Sem Truncamento Indesejado (`ObraStagesTab.tsx`):** Substituído o corte por reticências por layout flexível com `break-words` alinhado ao topo (`items-start`), permitindo até 3 linhas completas sem truncar palavras ou ocultar nomes complexos de etapas.
- **Proporção Tátil Aprimorada:** Otimizado o tamanho visual dos botões e o espaçamento do indicador numérico, liberando mais largura útil para o texto do título em telas de 375px e 390px.

### 4. 📶 Resiliência Offline & Fila de Sincronização
- **Manutenção de Status Otimista sem Rollback:** Ao alterar o status sem conexão à internet (`navigator.onLine === false` ou falha de rede), a alteração permanece visível na tela e é registrada na fila `obrasync_pending_stage_status_queue`.
- **Sincronização Automática:** Listener de evento `online` que processa e descarrega a fila pendente assim que a conectividade for restabelecida.

### 5. 🧪 Teste Automatizado de Navegador Playwright (`tests/visual-menu-check.js`)
- Criado script de verificação visual automatizada inspecionando as coordenadas reais de cada opção do menu com `document.elementFromPoint`, provando que o elemento no topo é a própria opção e que nenhuma linha ou botão se sobrepõe ao menu.

---

## 📱 [2026-11-22] — Nova Lista de Etapas Mobile & Seletor de Status Customizado (ObraSync)

### 1. 🎛️ Seletor de Status Customizado (`StageStatusMenu.tsx`)
- **Menu Flutuante Acessível (Opção A):** Substituição do `<select>` nativo por menu customizado com botão indicador compacto e dropdown flutuante com z-index seguro, eliminando a quebra de linha no mobile.
- **Opções em Sentence Case:** "Não iniciada", "Em andamento" e "Concluída".
- **Acessibilidade Completa (WAI-ARIA):** Padrão Listbox com `role="listbox"`, `role="option"`, `aria-selected`, `aria-haspopup="listbox"`, `aria-expanded` e navegação total por teclado (setas `ArrowDown`/`ArrowUp` com ciclo wrap, `Enter`, `Espaço`, `Esc` e `Tab`).
- **Atualização Otimista com Rollback Automático:** Feedback visual imediato na seleção do novo status. Caso a API retorne erro ou falhe na persistência, o estado reverte automaticamente ao valor anterior e exibe toast explicativo.

### 2. 🟢 Remoção de Duplicidade & Indicador de Estado Limpo
- **Indicador Circular à Esquerda:**
  - *Concluída:* Círculo verde discreto (`bg-emerald-50 text-emerald-700 border-emerald-300`) com checkmark.
  - *Em andamento:* Círculo carbono `#18181B` com ponto branco interno.
  - *Não iniciada:* Círculo cinza suave (`bg-zinc-100 text-zinc-400 border-zinc-300`) com índice numérico da etapa.
- **Controle Compacto:** Removida a repetição do ícone circular dentro do botão de status, deixando apenas o texto legível e chevron discreto.

### 3. 📐 Layout Compacto & Tipografia
- **Título e Status na Mesma Linha:** Título da etapa posicionado à esquerda com `line-clamp-2` sem empurrar o controle de status para outra linha no mobile (375px/390px).
- **Subtítulo com Contraste AA:** Peso e datas de início/fim exibidos em linha abaixo com contraste acessível (`text-zinc-600`/`text-zinc-700`).
- **Indicador Textual de Atraso:** Etapas atrasadas sinalizadas com badge textual "Atrasada" acompanhado de ícone de alerta, não dependendo apenas de cor.
- **Espaçamento Vertical Otimizado:** Densidade de tela reduzida (`py-2.5 px-3.5 sm:py-3.5 sm:px-5`), permitindo a visualização de mais etapas simultâneas sem rolagem excessiva.

### 4. 🔒 Exclusão Segura & Menu de Ações ("⋯") (`StageActionsMenu.tsx`)
- **Remoção da Lixeira Solta:** Extinta a lixeira exposta ao lado do status para prevenir exclusões acidentais no toque.
- **Menu de Ações por Etapa:** Ações de "Editar" e "Excluir" agrupadas em dropdown "⋯". A opção "Excluir" aciona a modal de confirmação com salvaguarda.
- **Área de Toque Mínima de 44x44px:** Em conformidade estrita com o critério WCAG 2.5.5 (Target Size).

### 5. 👆 Blindagem Touch vs Hover (`globals.css`)
- **Isolamento de Efeitos Hover:** Efeitos de elevação, alteração de fundo e deslocamento isolados estritamente em `@media (hover: hover) and (pointer: fine)`.
- **Efeito de Pressão Físico no Touch:** Dispositivos móveis utilizam apenas o efeito `:active` (`transform: scale(0.99)`), extinguindo o bug de cards deslocados ou com fundo preso após o toque no iPhone.

### 6. 🧪 Suíte de Testes Automatizados (`tests/stage-status-selector.test.js`)
- Criados 12 novos testes cobrindo opções em Sentence Case, navegação por teclado (ArrowUp, ArrowDown, Enter, Space, Escape, Tab), atualização otimista imediata, rollback automático em caso de rejeição de API e alvos de toque WCAG (total de 158 testes passando, 0 falhas).

---

## 📱 [2026-11-22] — Refinamento Mobile Clovin Tátil & Blindagem Safari iOS

### 1. 🖼️ Cards de Obras (`ProjectCard.tsx` e `PortalCoverCard.tsx`)
- **Blindagem contra Falha de Imagem Externa:** Substituído o fallback remoto frágil do Unsplash por imagem local segura (`/demo/bancada.jpg`), impedindo bloqueios de CDN ou falhas de carregamento em redes móveis.
- **Tratamento de `onError` com Placeholder Arquitetônico:** Implementado estado resiliente com ícone minimalista e gradiente escuro caso a imagem quebre, eliminando 100% o vazamento do texto alternativo `alt={project.name}` e o ícone nativo de imagem quebrada do Safari.
- **Camadas e Pointer Events:** Adicionado `pointer-events-none` e z-indexes protegidos para evitar que badges de status colidam com textos do cabeçalho da imagem.

### 2. 🧭 Barra Inferior Mobile (`BottomNavBar.tsx` e `globals.css`)
- **Eliminação de Glitches Visuais no Safari iOS:** Adicionado `-webkit-tap-highlight-color: transparent !important` e remoção de outlines nativos do WebKit, extinguindo a caixa preta quadrada que o Safari desenhava ao tocar nos links.
- **Alinhamento do Indicador Deslizante (`.nav-indicator-pill`):** Pílula deslizante reposicionada para `top: 0` (grudada na linha superior da barra), deslizando suavemente como um acento ativo rente à borda superior da navbar.
- **Badge de Status de Obras em Andamento:** Atualizado de preto (`bg-zinc-900`) para ponto sutil em tom de alerta (`bg-amber-500`), garantindo contraste e eliminando confusão visual com o ícone do relógio.
- **Resolução do Botão "Exemplo" (`/acompanhar/demo`):** Adicionado suporte nativo na rota `/api/client/portal/[token]` para resolver o alias `"demo"` apontando para a obra de demonstração oficial (`a12aa6c6-0292-42c9-8af6-8f737f59ea6e` / `jardins-340-token-demo`) com isenção de PIN e bloqueio de trial, garantindo que o clique no botão "Exemplo" abra o portal demonstrativo instantaneamente.

### 3. 📐 Header do Painel & Timeline do Portal
- **Responsividade no `DashboardHeader.tsx` & `PortalHeader.tsx`:** Otimização para telas estreitas de iPhone (< 390px) com alinhamento vertical rigoroso na mesma linha (`h-8`), pílula de progresso com `whitespace-nowrap` sem quebra em duas linhas e botão "Tela Cheia" proporcional.
- **Barra de Pré-visualização da Arquiteta (`page.tsx`):** Ocultação de textos excessivos no mobile com botão tátil `[← Voltar]` protegido com `shrink-0` e `whitespace-nowrap`, eliminando a quebra em 3 linhas ("Voltar", "← ao", "Painel").
- **Timeline de Etapas (`PortalStagesTab.tsx`):** Aumento do respiro lateral para 24px entre o marcador de checkmark e a margem externa do card, centralizando o círculo na linha da timeline sem encostar ou cortar na borda da tela.
- **Navbar da Landing Page (`Navbar.tsx`):** Ocultação inteligente do botão superior "Cadastrar" enquanto o menu mobile está aberto, evitando duplicidade com a ação do dropdown.

### 4. 🏗️ Gestão de Obra da Arquiteta (`/dashboard/obras/[id]` & Modais Mobile)
- **Barra de Ações Rápidas (`ObraHeaderNav.tsx`):** Substituição do anti-pattern `justify-end` por scroll horizontal natural `justify-start sm:justify-end`, com botões em `whitespace-nowrap` e padronização tátil, garantindo visibilidade imediata de *Ver como Cliente* e *WhatsApp* sem sumir com os botões.
- **Integração da Barra Inferior Global (`page.tsx`):** Inclusão da `BottomNavBar` e `MobileAccountDrawer` na tela de detalhes da obra, garantindo navegação contínua e safe area padding (`pb-[calc(96px+env(safe-area-inset-bottom))]`).
- **Card de Resumo (`ObraSummaryCard.tsx`):** Tipografia fluida com `text-lg sm:text-2xl`, metadados organizados em chips e padding balanceado para telas estreitas.
- **Controle de Etapas (`ObraStagesTab.tsx`):** Linha de controle responsiva com o seletor de status e botão de exclusão alinhados em largura completa no mobile.
- **Diário da Arquiteta (`ObraUpdatesTab.tsx`):** Adicionado `flex-wrap` no cabeçalho do relato para que títulos longos não colidam com os botões de editar e excluir.
- **Blindagem de Modais no iOS:** Aplicado `max-h-[90vh] overflow-y-auto` em todos os modais do sistema (`CreateProjectModal`, `DeleteAccountModal`, `ObraStageModal`, `ObraEditUpdateModal`, `ObraDeleteStageModal`, `ObraDeleteUpdateModal`, `ObraRegenerateTokenModal`), impedindo que o teclado virtual do iPhone esconda os botões de ação.

---

## 🛡️ [2026-11-21] — Complemento da Fase 6: Testes de Rotas Reais, Regressão de Schemas & Isolamento IDOR

### 1. 🚀 Testes de Handlers Reais de API (`tests/route-handlers.test.js` — 21 testes)
- **Registro & Autenticação (`/api/auth`):**
  - Rejeição com 400 quando `acceptTerms` for ausente ou false.
  - Gravação correta e persistente de `termsAcceptedAt` e `termsVersion` (LGPD).
  - Bloqueio com 409 quando o e-mail já estiver cadastrado na plataforma.
  - Rejeição com 401 para credenciais com senha incorreta.
  - Rate limiting ativo retornando 429 após 15 requisições por minuto por IP.
- **Obras (`/api/projects` e `/api/projects/[id]`):**
  - Criação de obra gravando obrigatoriamente o PIN do portal como hash bcrypt seguro (nunca texto plano).
  - Edição de obra com validação rigorosa de datas válidas (ISO / formato data) e rejeição 400 para tipos incorretos.
  - Exclusão com sucesso de etapa e relato com garantia de escopo de obra.
- **Exclusão Definitiva de Conta (`DELETE /api/account`):**
  - Rejeição 400 sem confirmação com senha válida ou texto estrito `"EXCLUIR"`.
  - Cancelamento mandatório da assinatura Stripe ANTES de iniciar a transação no banco.
  - Aborto atômico com 500 sem tocar no banco se a chamada ao Stripe falhar.
  - Tolerância a falha do Cloudinary: exclusão no banco prossegue e registra asset em `PendingAssetCleanup` para expurgo assíncrono.
  - Usuários não-OWNER (STAFF) excluem apenas o próprio perfil mantendo o escritório e obras intactos.
  - Limpeza imediata do cookie `obrasync_session`.
- **Rotas de Cron (`/api/cron/*`):**
  - Proteção timing-safe com 401 sem header ou com secret inválido em `/api/cron/check-trials` e `/api/cron/purge-logs`.
  - Expurgo LGPD em `/api/cron/purge-logs` removendo exclusivamente registros `AccessLog` com mais de 90 dias e preservando logs recentes.
- **Webhook Stripe (`/api/billing/webhook`):**
  - Rejeição 400 para assinaturas criptográficas inválidas.
  - Gravação automática de `pastDueSince` e status `PAST_DUE` em falha de fatura (`invoice.payment_failed`).
  - Restauração para `ACTIVE` e limpeza de `pastDueSince` na confirmação de pagamento (`invoice.payment_succeeded`).
- **Portal do Cliente (`/api/client/portal/[token]`):**
  - Rejeição 401 e retenção total de dados confidenciais quando o PIN informado for incorreto.
  - Bloqueio por força bruta (Rate Limit 429) na 6ª tentativa em menos de 10 minutos por IP/token.
  - Bloqueio 403 após período de graça de 7 dias de tolerância de inadimplência (`PAST_DUE`).

### 2. 📅 Regressão Exaustiva de Tipos de Data (`tests/date-union-regression.test.js` — 70 testes)
- **Mapeamento e Prova dos 10 Campos de Data:**
  - Teste exaustivo dos 10 campos convertidos de `z.any()` para `z.union([z.string(), z.date()]).optional().nullable()`.
  - Cobertura de 7 cenários por campo: String ISO, formato data `"YYYY-MM-DD"`, objeto `Date`, `null`, `undefined` (omitido), número (timestamp bruto rejeitado) e objeto arbitrário (rejeitado).
  - 100% de compatibilidade com os inputs HTML (`<input type="date">`) e componentes da UI.

### 3. 🏢 Isolamento Estrito Multi-Tenant & Prova IDOR (`tests/tenant-idor-isolation.test.js` — 9 testes)
- **Isolamento de Recursos:**
  - Tenant A autenticado tentando acessar recursos reais de Tenant B recebe 403/404 em todas as operações: `GET/PATCH/DELETE /api/projects/[id]`, `POST/DELETE /api/projects/[id]/stages`, `GET/POST/DELETE /api/projects/[id]/updates`, `POST/DELETE /api/projects/[id]/documents`, `GET /api/projects/[id]/pdf`.
  - Garantia de que nenhuma rota vaza metadados ou conteúdo do Tenant B no corpo da resposta.
- **Injeção de `tenantId` no Payload:**
  - Tentativa maliciosa de injetar `tenantId` no body é ignorada pelo schema Zod; o recurso é sempre associado ao tenant autenticado em sessão.
- **Controle de Acesso RBAC:**
  - STAFF de Tenant A não tem acesso a Tenant B.
  - Perfil CLIENT é rejeitado em rotas do painel.
  - Rotas `/api/admin/*` restritas a `SUPER_ADMIN` (403 para donos de tenant normal).
  - Sessão com `tokenVersion` antigo revogada imediatamente com 401.
  - Exclusão de conta de Tenant A não afeta nenhum registro de Tenant B.
- **Prova do Teste:**
  - Desativação temporária da extensão multi-tenant confirma que consultas vulneráveis a IDOR seriam detectadas, comprovando a eficácia dos testes antes da reversão e restauração do filtro estrito.

### 4. 📊 Ampliação da Suíte e Cobertura
- Suíte expandida de **45 testes para 145 testes automatizados (0 falhas)** em ~2,1s.
- Cobertura de código (`--experimental-test-coverage`) atingindo **71.56% de linhas** no core da aplicação.
- Auditoria de segurança aprovada: 0 segredos no repositório, CSP Report-Only documentada e 0 erros no Linter ESLint.

---

## 🧭 [2026-11-21] — Padrão Oficial de Navegação Clovin (Variação 1: Mobile Inferior + Desktop Sidebar)

### 1. 📱 Barra Inferior Mobile (< 1024px — `BottomNavBar.tsx`)
- **Ergonomia do Polegar (Thumb Zone):** Implementação de barra inferior fixa (`h-16 + env(safe-area-inset-bottom)`) ancorada na base da tela com fundo branco translúcido (`backdrop-blur-md`), borda superior fina e sombra sutil.
- **5 Destinos Ergonômicos:**
  1. *Obras* (`/dashboard`): Acesso imediato à lista completa do portfólio.
  2. *Andamento* (`/dashboard?status=IN_PROGRESS`): Filtro direto de obras ativas com badge de contagem em tempo real.
  3. *Nova Obra (FAB Central Tátil):* Botão circular elevado de ação primária rápida (`.btn-tactile` com `scale(0.95)` ao toque).
  4. *Exemplo Demo* (`/acompanhar/demo?preview=true`): Prévia do portal da arquiteta Mariana.
  5. *Conta & Ajustes:* Abertura do gaveteiro tátil `MobileAccountDrawer.tsx` com dados de assinatura, plano e LGPD.
- **Microinterações Táteis:** Indicador deslizante superior `.nav-indicator-pill` transladando suavemente (200ms `cubic-bezier(0.22, 1, 0.36, 1)`) e toque com afundamento rápido elástico `.nav-touch-item`.

### 2. 💻 Barra Lateral Desktop Colapsável (≥ 1024px — `DesktopSidebarNav.tsx`)
- **Largura Dinâmica & Persistência:** Barra lateral fixa à esquerda com suporte a colapso (`w-60` expandida / `w-[72px]` colapsada) e preferência salva automaticamente em `localStorage` (`obrasync_sidebar_collapsed`).
- **Navegação & Indicador Lateral:** Indicador vertical `.nav-indicator-side` em carbono `#18181B` marcando a rota ativa.
- **Ações & Perfil:** Botão de ação rápida `+ Nova Obra`, link condicional de super admin para `/admin`, botão de exclusão LGPD e card compacto de perfil da arquiteta com trigger de logout.
- **Ajuste Fluido de Layout:** Conteúdo da página com recuo lateral responsivo (`lg:pl-60` / `lg:pl-[72px]`) com transição de 200ms.

### 3. 🛡️ Blindagem com Modo Foco, Safe Paddings & Testes
- **Atributos DOM Canônicos:** Identificadores `data-navbar-top="true"`, `data-navbar-bottom="true"` e `data-navbar-side="true"`.
- **Modo Foco:** Blindagem CSS universal: ao ativar `.modo-foco-open`, todas as barras são ocultadas instantaneamente.
- **Safe Padding Mobile:** `<main>` configurado com `pb-[calc(96px+env(safe-area-inset-bottom))]` prevenindo sobreposição de elementos na base da tela.
- **Suíte de Testes:** Criação de `tests/nav-padrao.test.js` elevando a suíte para **45 testes automatizados (0 falhas)**.

---

## 💎 [2026-11-21] — Fase 6: Qualidade, Modularização & Ampliação de Testes Automatizados

### 1. 🧩 Decomposição & Modularização dos Dashboards Monolíticos
- **Detalhes da Obra (`/dashboard/obras/[id]`):**
  - Redução drástica do arquivo principal de **1.434 linhas** para **221 linhas** (orquestrador visual limpo).
  - Lógica de estado, sincronização offline e chamadas de API encapsuladas no hook customizado `useProjectDetails.ts` (em `src/hooks/`).
  - Extração em 7 subcomponentes tipados e organizados por feature em `src/components/dashboard/obra/`:
    - `ObraHeaderNav.tsx` (84 linhas): navegação, ações rápidas (PDF executivo, WhatsApp, copiar magic link, regenerar e preview do cliente).
    - `ObraSummaryCard.tsx` (56 linhas): banner de resumo e barra de progresso ponderado em tempo real.
    - `ObraTabsNav.tsx` (53 linhas): controle de navegação táteis entre Etapas, Diário e Plantas.
    - `ObraStagesTab.tsx` (138 linhas): lista de fases com select de status, alertas de atraso e exclusão.
    - `ObraUpdatesTab.tsx` (242 linhas): formulário de publicação com fotos, timeline histórica e ações.
    - `ObraDocumentsTab.tsx` (144 linhas): formulário de upload e catálogo de pranchas/projetos.
    - `ObraModals.tsx` (163 linhas): composição de modais granulares desacoplados (`ObraStageModal`, `ObraDeleteStageModal`, `ObraDeleteUpdateModal`, `ObraEditUpdateModal` e `ObraRegenerateTokenModal`).
- **Portal do Cliente (`/acompanhar/[token]`):**
  - Redução de **491 linhas** para **195 linhas**.
  - Decomposição em subcomponentes em `src/components/client-portal/`:
    - `PortalHeader.tsx` (52 linhas): branding do escritório, fullscreen e status.
    - `PortalCoverCard.tsx` (63 linhas): capa fotográfica e barra de evolução ponderada.
    - `PortalTabsNav.tsx` (45 linhas): abas móveis Diário, Etapas e Plantas.
    - `PortalFeedTab.tsx` (118 linhas): timeline de relatos com ScrollReveal e paginação incremental.
    - `PortalStagesTab.tsx` (83 linhas): cronograma cronológico vertical de etapas.
    - `PortalDocumentsTab.tsx` (53 linhas): visualizador e download de pranchas aprovadas.
    - `PortalPhotoModal.tsx` (38 linhas): modal de visualização e download em alta resolução.
- **Painel Administrativo Master (`/admin`):**
  - Redução de **312 linhas** para **166 linhas**.
  - Lógica de confirmação e mutações desacoplada no hook `useAdminActions.ts` (em `src/hooks/`).

### 2. 🛡️ Eliminação de Código Morto & Dívida Técnica de Tipagem
- **Remoção de Arquivos Mortos:** Excluídos componentes e arquivos órfãos sem nenhum import no projeto:
  - `src/components/landing/HowItWorks.tsx`
  - `src/components/landing/TechStack.tsx`
  - `src/components/landing/Testimonials.tsx`
  - `src/data/testimonials.ts` (e pasta `src/data/`)
- **Limpeza do Wrapper da Landing:** Removida a renderização vazia de depoimentos em `LandingClientWrapper.tsx`.
- **Eliminação de `z.any()` em Validações:** Substituídos 10 usos de `z.any()` para campos de data em `src/lib/validations.ts` por uniões tipadas seguras `z.union([z.string(), z.date()]).optional().nullable()`.
- **Tipagem de Evento em Offline:** Evento `handleOfflineCount` em `src/components/OfflineSyncBadge.tsx` tipado estritamente como `CustomEvent<{ count?: number }>`.

### 3. 🧪 Ampliação da Suíte de Testes Automatizados (de 21 para 41 Testes)
- Expansão de **5 para 9 suítes de teste** nativas com `node:test` e `node:assert`, passando em ~800ms com **0 falhas**:
  1. *Segurança de Autenticação & JWT* (3 testes)
  2. *Segurança do Cron & Proteção Timing-Safe* (5 testes)
  3. *Regra de Negócio: PAST_DUE com Período de Graça de 7 Dias* (5 testes)
  4. *Criptografia de PIN (bcrypt) & Prevenção de Força Bruta* (5 testes)
  5. *Multi-Tenancy & Isolamento Estrito de Dados* (3 testes)
  6. *Cálculo de Progresso Ponderado Físico* (`tests/weighted-progress.test.js` - 8 novos testes): obras vazias, etapas concluídas, pesos reais, fallback de 50% em andamento, peso mínimo 1 e cálculo de atraso.
  7. *Anonimização de IP para LGPD* (`tests/anonymize-ip.test.js` - 5 novos testes): mascaramento de IPv4 (último octeto zerado), IPv6 (/48 truncado), IPv6 localhost loopback (`::1`) e múltiplos IPs em cabeçalhos de proxy.
  8. *Validação de Schemas Zod* (`tests/zod-schemas.test.js` - 4 novos testes): aceite obrigatório de termos na criação de conta, validação restrita de URLs HTTPS Cloudinary e limites de tamanho de PIN.
  9. *Webhooks Stripe & Faturamento* (`tests/stripe-webhook.test.js` - 3 novos testes): transições `invoice.payment_failed` (gravação de `pastDueSince`), `invoice.payment_succeeded` (limpeza de `pastDueSince` e retorno a `ACTIVE`) e `checkout.session.completed` (upgrade para plano PRO).

### 4. 🏷️ Selos de Demonstração & Integridade de Conteúdo
- Identificação explícita do projeto demo (*Studio Mariana Rios*) no Portal do Cliente com selo visual *"Projeto de Exemplo"* e na navbar *"Demonstração"*, garantindo total transparência para visitantes sem qualquer métrica ou depoimento fictício.

---

## 🎬 [2026-11-21] — Sistema de Animações & Física Tátil (Padrão Clovin Finanças)

### 1. 🧬 Tokens Centralizados & Engenharia de Movimento (`src/lib/motion.ts`)
- **Tokens de Movimento:** Definição padronizada de durações (`micro: 120ms`, `card: 180ms`, `modal: 220ms`, `entrance: 320ms`, `counter: 450ms`, `progress: 650ms`) e curva de easing oficial Clovin Tátil (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Zero Bibliotecas Externas:** Implementação 100% nativa sem acréscimo de pacotes pesados como `framer-motion` (0 KB de dependências adicionais).
- **Acessibilidade Universal:** Cobertura estrita com `@media (prefers-reduced-motion: reduce)` no CSS e utilitário `prefersReducedMotion()` para desligar animações e manter apenas opacidade instantânea para usuários sensíveis.

### 2. ⚡ Componentes e Utilitários de Movimento
- **`ScrollReveal.tsx`:** Animação de entrada fluida com `IntersectionObserver` disparado uma única vez, aceleração por GPU via `transform3d` e suporte a atrasos escalonados (`stagger`).
- **`AnimatedNumber.tsx`:** Interpolação cúbica de contagem numérica fluida em 60 FPS via `requestAnimationFrame` (`1 - (1 - t)^3`), com formatação brasileira e `tabular-nums`.
- **`DashboardSkeleton.tsx`:** Esqueleto de carregamento com efeito de varredura `shimmer` em gradiente suave, eliminando Cumulative Layout Shift (CLS) no carregamento do painel.

### 3. 🌐 Aplicação Transversal em Todo o Projeto
- **Landing Page:**
  - *Hero:* Entrada escalonada de título (0ms), subtítulo (80ms), CTAs (160ms) e card de produto (240ms). Barra de progresso preenchendo suavemente com `.progress-animated`.
  - *Navbar:* Efeito de elevação suave com sombra e borda ao rolar a página (`window.scrollY > 10`).
  - *Recursos:* Entrada revelada ao rolar com passos em cascata escalonada (0ms, 80ms, 160ms) e foto de obra animada.
  - *FAQ:* Abertura e fechamento suaves com animação de altura via CSS grid (`grid-template-rows: 0fr -> 1fr`) e rotação suave do Chevron (200ms).
  - *CTA Final:* Aparição fluida com `ScrollReveal`.
- **Painel do Escritório (`/dashboard`):**
  - Substituição do spinner estático pelo esqueleto visual de alta fidelidade `DashboardSkeleton`.
  - Cards de KPIs entrando em cascata, com números animados via `AnimatedNumber` e barra ponderada global fluida.
  - Grid de obras entrando em cascata com atraso progressivo e cards com hover `.interactive-card`.
- **Detalhes da Obra (`/dashboard/obras/[id]`):**
  - Barra de progresso físico preenchendo com `.progress-animated`.
  - Transição de abas (Etapas, Diário, Plantas) com `.tab-content-fade`.
  - Linhas de etapas com deslocamento lateral sutil `.interactive-item`.
  - Notificações toast com animação de entrada e saída elástica `.toast-animated`.
- **Painel Administrativo Master (`/admin`):**
  - Cards de métricas com números animados em tempo real e entrada escalonada.
  - Tabela de escritórios com feedback tátil de seleção e hover.
  - Toasts administrativos com `.toast-animated`.
- **Portal do Cliente (`/acompanhar/[token]`):**
  - Carregamento de fotos com transição de opacidade anti-flicker.
  - Linha do tempo de relatos entrando em cascata suave.
  - Barra de evolução geral com preenchimento contínuo.
  - Modal de zoom de foto com `modal-overlay-fade` e `modal-card-slide`.
- **Formulários e Modais (`AuthModals`, `CreateProjectModal`, `DeleteAccountModal`):**
  - Animação de entrada `modal-overlay-fade` (180ms) e `modal-card-slide` (220ms com escala 0.98 -> 1).
  - Botões de submissão com estado de carregamento e spinner discreto giratório (`animate-spin`).

---

## 🧹 [2026-11-21] — Otimização e Enxugamento da Landing Page

### 1. ⚡ Fusão de "Como funciona" e "Recursos" (`id="recursos"`)
- **Seção Unificada:** Fusão dos fluxos em uma seção única com título editorial *"Do canteiro ao cliente em 3 passos"*.
- **Estrutura Visual:** Grid bicolunar no desktop com lista de 3 passos numerados simples à esquerda e imagem real da obra à direita (`/demo/teto.jpg`) com `next/image` e sem layout shift; coluna única no mobile.
- **Micro-Recursos Discretos:** Linha sutil de rodapé para *"Cronograma com peso real"* e *"Relatório em PDF com a sua marca"*, eliminando cards e rótulos redundantes.

### 2. ❓ FAQ Conciso em Sentence Case
- **Redução e Síntese:** Mantidas 4 perguntas essenciais com respostas de no máximo 3 linhas.
- **Padronização:** Removidos subtítulos e etiquetas; títulos em sentence case sem ponto final (*"Perguntas frequentes"*).

### 3. 🎯 CTA Final Objetivo
- **Fechamento Direto:** Título em 1 linha (*"Comece com a sua próxima obra"*) e botão primário único (*"Criar conta grátis"*).
- **Linha de Apoio Única:** *"Sem cartão de crédito. 1 obra ativa grátis."* concentrada exclusivamente no fechamento.

### 4. 🧭 Rodapé e Metadados Limpos
- **Rodapé Minimalista:** Removidas menções a tecnologias, links de redes e coluna de navegação repetida; preservados logo, link para o portal de exemplo, links legais (Privacidade, Termos e DPO) e copyright simples (*"© 2026 ObraSync"*).
- **Metadados:** `theme-color` alterado para `#18181B` em `layout.tsx`; título e OpenGraph unificados para *"ObraSync — Diário de obras para arquitetos"*, com descrições sem jargões corporativos.

---

## 🎨 [2026-11-20] — Refinamento Editorial do Hero & Cabeçalho da Landing Page

### 1. 📐 Layout em Duas Colunas & Largura Equilibrada
- **Hero Bicolunar:** Reestruturado o Hero de layout centralizado para grid de 2 colunas no desktop (texto à esquerda em 7 colunas e prévia do produto à direita em 5 colunas), alinhados verticalmente ao centro, e coluna única vertical no mobile.
- **Largura e Respiro:** Largura máxima alinhada à da Navbar (`max-w-7xl px-4 sm:px-6`) com espaçamento vertical generoso e limpo (`py-14 sm:py-20 lg:py-24`).

### 2. ✍️ Redação Direta & Ações Objetivas
- **Título & Subtítulo:** Título serifado em até 2 linhas (*"Seu cliente acompanha a obra por um link."*) com subtítulo em contraste legível AA (*"Fotos por ambiente, cronograma com peso real e relatório em PDF com a sua marca. Sem grupo de WhatsApp."*). Removido o selo em pílula do topo.
- **Chamadas de Ação:** Botão primário *"Criar conta grátis"* em carbono `#18181B` e ação secundária em formato de link textual com seta (*"Ver portal de exemplo"* apontando para o portal demo).
- **CTA Final:** Informação de ausência de cartão de crédito e configuração em 60s realocada para a proximidade do botão final da página (`CtaFinal.tsx`).

### 3. 🖼️ Prévia do Produto (Card Realista)
- **Eliminação de Mockups Artificiais:** Removidos a moldura com bolinhas de janela e a barra de URL falsa.
- **Card Minimalista:** Card com borda suave e cantos arredondados contendo foto de vistoria real com `next/image` (`/demo/bancada.jpg`), nome da obra do portal demo (*Reforma Completa - Apto Jardins 340m²*), barra de progresso fina (74% concluído) e listagem de 2 etapas ponderadas (uma concluída com check e uma em andamento com status).

### 4. 🧭 Navbar Simplificada
- **Navegação Enxuta:** Links centrais simplificados para *Recursos* e *FAQ*.
- **Ações:** Botão *Entrar* em link de texto com alto contraste e botão *Começar grátis* em carbono `#18181B`. Remoção do link repetido para o portal demo.

---

## 🔒 [2026-11-10] — Hardening de Segurança, Deploy Vercel & Proteção de Credenciais

### 1. 🛡️ Eliminação de Credenciais Fixas no Seed (`prisma/seed.js`)
- **Super Admin Seguro:** Remoção da senha fixa legada (`admin123`). O seed agora lê a credencial de `process.env.SEED_ADMIN_PASSWORD` (com validação de no mínimo 12 caracteres). Caso a variável não esteja definida, a criação é ignorada com aviso de segurança. Além disso, o seed nunca altera ou sobrescreve a senha de um super admin já existente no banco.
- **Conta Demo da Mariana Blindada em Produção:** A senha de desenvolvimento (`senha123`) foi restrita exclusivamente para ambientes de desenvolvimento/teste (`NODE_ENV !== "production"`). Em produção, o seed gera uma chave aleatória criptograficamente forte (`crypto.randomBytes(32)`), impedindo autenticações indevidas na conta demo, enquanto o portal público (`/acompanhar/...`) e o relatório executivo em PDF (`/api/demo/pdf`) permanecem totalmente abertos e funcionais.

### 2. ⚡ Migrações com Falha Rápida (Fail-Fast) no Build
- **Tolerância Zero no Deploy:** Removido o bypass silencioso `|| true` do script `build` no `package.json` (`prisma migrate deploy`). Se houver qualquer inconsistência ou erro em uma migração do Prisma, o processo de build falha de imediato na Vercel.
- **Conexão Direta Garantida:** Verificado o datasource do `prisma/schema.prisma` utilizando `directUrl = env("DIRECT_URL")` para migrações confiáveis no Neon PostgreSQL sem interferência de pools connection-limited.

### 3. ⏰ Vercel Cron & Validação Rigorosa de Segredos
- **Configuração Declarativa (`vercel.json`):** Adicionado arquivo com os jobs de verificação diária de trials (`/api/cron/check-trials`) às 03:00 UTC e expurgo de logs com mais de 90 dias (`/api/cron/purge-logs`) às 04:00 UTC.
- **Hardening de CRON_SECRET (`src/lib/env.ts`):** Validação em runtime exigindo no mínimo 32 caracteres quando a chave for informada. Documentado no `.env.example` e no `README.md` o comando de geração recomendado (`openssl rand -hex 32`).

### 4. 🌐 Migração de Referências de Hospedagem (Render ➔ Vercel)
- Substituídas todas as menções e URLs legadas do Render nos metadados da aplicação (`layout.tsx`, `page.tsx`), nos templates de envio de e-mails (`email.ts`), rotas de checkout do Stripe, documentação do `README.md` e rodapé.

---

## 🏆 [2026-11-09] — FASE 6: Qualidade, Modularização de Componentes & Suíte de Testes Automatizados

### 1. 🧩 Decomposição e Modularização de Componentes
- **Dashboard do Escritório (`src/app/dashboard/page.tsx`):** Reduzido de 540 linhas para 134 linhas orquestradoras, extraindo:
  - `src/components/dashboard/DashboardHeader.tsx`: Identidade do escritório, plano, saudação e ações rápidas.
  - `src/components/dashboard/DashboardStats.tsx`: Painel de métricas táteis de progresso ponderado e contagem de obras.
  - `src/components/dashboard/ProjectCard.tsx`: Card individual da obra com capa, barra de progresso, alertas de atraso e links de WhatsApp/Portal.
  - `src/components/dashboard/CreateProjectModal.tsx`: Modal desacoplado de cadastro de nova obra com validação e feedback.
- **Painel Super Admin (`src/app/admin/page.tsx`):** Reduzido de 875 linhas para 268 linhas orquestradoras, extraindo:
  - `src/components/admin/AdminMetrics.tsx`: 4 cards de métricas globais consolidadas com atualização sob demanda.
  - `src/components/admin/AdminTenantsTable.tsx`: Tabela responsiva com filtros de status, visualização desktop/mobile e ações rápidas.
  - `src/components/admin/AdminBannerManager.tsx`: Gerenciador de comunicados e alertas em tempo real.
  - `src/components/admin/AdminConfirmModal.tsx`: Modal seguro de dupla confirmação para ações administrativas sensíveis.

### 2. 📢 Desativação de Depoimentos Fictícios
- **Substituição Consciente:** Limpeza dos dados fictícios em `src/data/testimonials.ts`, mantendo a tipagem e desativando a renderização na landing page até a coleta e autorização formal de depoimentos reais de arquitetos em produção.
- **Remoção de Âncoras:** Removidos os links de `#depoimentos` na `Navbar.tsx` (desktop e mobile).

### 3. 🧪 Suíte de Testes Automatizados Nativa (`npm test`)
- Implementada suíte completa em `tests/` executada via test runner nativo do Node.js (`node:test` e `node:assert`), com 21 asserções críticas e 100% de aprovação:
  - `tests/auth-jwt.test.js`: Validação de rejeição de `JWT_SECRET` ausente ou menor que 32 caracteres; assinatura e verificação íntegras com chave forte.
  - `tests/cron-security.test.js`: Bloqueio 401 de chamadas sem token ou inválidas via `crypto.timingSafeEqual` resistente a ataques de timing.
  - `tests/pin-hash.test.js`: Criptografia com salt 10 (bcrypt), comparação segura, compatibilidade reversa com legados e bloqueio de força bruta após 5 tentativas de PIN.
  - `tests/past-due-grace.test.js`: Tolerância de 7 dias para escritórios em `PAST_DUE` e bloqueio automático (`EXPIRED`) após transcorrido o período.
  - `tests/tenant-isolation.test.js`: Isolamento estrito de consultas concorrentes e proibição de vazamento de dados entre diferentes escritórios (`runWithTenant`).

---

## ⚖️ [2026-11-09] — FASE 5: Conformidade LGPD & Privacidade de Dados

### 1. 📜 Políticas Públicas & Termos de Uso
- **Páginas Oficiais:** Criadas as rotas públicas `/privacidade` e `/termos` em pt-BR estruturadas segundo a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), com seções de bases legais, finalidades, retenção, compartilhamento com operadores essenciais (Stripe, Cloudinary, Resend, Upstash) e canal de atendimento com Encarregado de Proteção de Dados (DPO).
- **Controle Central de Versões:** Módulo `src/lib/legal.ts` centralizando `TERMS_VERSION`, `PRIVACY_POLICY_VERSION` e e-mail do DPO.
- **Rastreabilidade no Cadastro:** Checkbox mandatório de aceite adicionado no modal de registro; gravação em banco das colunas `termsAcceptedAt TIMESTAMP(3)` e `termsVersion VARCHAR` (`prisma/migrations/20261109000000_add_lgpd_terms_and_pending_cleanup`).

### 2. 🗑️ Direito ao Esquecimento / Exclusão Definitiva de Conta (`DELETE /api/account`)
- **Regras Estritas de Cancelamento:**
  - Se `OWNER`: Cancela a assinatura ativa no Stripe imediatamente (se falhar por outro motivo que não cancelamento prévio, a exclusão é abortada para proteger o cliente contra cobranças indevidas).
  - Transação Prisma Atômica: Exclui em cascata o tenant, obras, diários, etapas, documentos, convites, usuários e logs do escritório.
  - Pós-Commit Cloudinary: Varredura de fotos e plantas no Cloudinary para exclusão de assets; caso a API externa falhe temporariamente, registra pendência na tabela `PendingAssetCleanup` para tentativa posterior sem interromper o encerramento do cliente.
  - Se colaborador (`STAFF`): Remove o usuário individual e desvincula a autoria dos relatos (`authorId = null`), preservando a integridade das obras do escritório.
  - Revogação de Sessão: Limpeza imediata do cookie `token`.
- **Interface Segura:** Componente `DeleteAccountModal.tsx` integrado ao painel do escritório com confirmação dupla (senha de acesso ou digitação de "EXCLUIR").

### 3. 🛡️ Anonimização de IP & Expulgo de Logs (90 Dias)
- **Função de Anonimização:** `anonymizeIp(ip)` em `src/lib/logger.ts` zerando o último octeto em IPv4 e mantendo apenas o prefixo de rede (/48) em IPv6.
- **Armazenamento Seguro:** `logPlatformAccess` grava os IPs já devidamente anonimizados na tabela `AccessLog`.
- **Expurgo Automático:** Rotina diária de expurgo de logs com mais de 90 dias integrada ao cron `/api/cron/check-trials` e disponibilizada no endpoint dedicado `/api/cron/purge-logs` protegido por `CRON_SECRET` com `timingSafeEqual`.
- **Migração Retroativa:** Script executado `scripts/anonymize-existing-logs.js` sanitizando logs de acesso legados existentes no Neon.

### 4. 🍪 Cookie Banner Informativo
- Componente `src/components/CookieBanner.tsx` montado no `layout.tsx`, informando sobre o uso estritamente funcional/essencial de cookies de sessão, com persistência em `localStorage` e link direto para a Política de Privacidade.

---

## 🛡️ [2026-11-08] — FASE 4: Content Security Policy (CSP) & Validação Centralizada (Zod)

### 1. 🌐 Content Security Policy
- Configurado cabeçalho `Content-Security-Policy-Report-Only` em `next.config.ts` liberando origens essenciais: self, Cloudinary (`res.cloudinary.com`), Stripe (`*.stripe.com`), Upstash, Google Fonts e Unsplash.

### 2. 🧩 Validação de Payloads com Zod & Tratamento Centralizado
- Schemas rigorosos em `src/lib/validations.ts` cobrindo todas as rotas da API (`/api/auth`, `/api/projects`, `/api/projects/[id]`, `/updates`, `/stages`, `/documents`, `/billing/checkout`, `/admin/*`).
- Validação estrita de `coverImageUrl` (apenas HTTPS e domínio autorizado `res.cloudinary.com`).
- Tratamento uniforme de erros via `validateBody` e `handleValidationError` em `src/lib/api-response.ts`.

---

## 🔒 [2026-11-05] — Hardening de Segurança, Tolerância PAST_DUE e Criptografia de PINs

### 1. ⏳ Período de Graça de 7 Dias para Inadimplência (PAST_DUE)
- **Schema & Migration:** Adicionada a coluna `pastDueSince TIMESTAMP(3)` no modelo `Tenant` (`prisma/migrations/20261105000000_add_past_due_since`).
- **Lógica de Tolerância:** Em `getTenantContext()` e `getCurrentUser()`, quando um escritório entra em `PAST_DUE`, é concedido um período de tolerância de 7 dias corridos para regularização do pagamento.
- **Bloqueio Automático:** Após 7 dias transcorridos da data `pastDueSince`, o status é promovido automaticamente para `EXPIRED`, bloqueando o acesso ao painel e aos links públicos dos clientes.
- **Webhook Stripe:** Eventos de falha na cobrança (`invoice.payment_failed`) registram a data de início da tolerância; pagamentos quitados (`invoice.payment_succeeded`) reativam o status para `ACTIVE` e limpam o marco temporal.

### 2. 🔐 Criptografia de PIN de Obras (bcrypt) & Proteção Anti-Força Bruta
- **Hash com Salt 10:** O campo `portalPin` é armazenado estritamente como hash `bcryptjs` na criação (`POST /api/projects`) e edição (`PATCH /api/projects/[id]`).
- **Verificação no Portal:** Em `GET /api/client/portal/[token]`, a conferência do PIN utiliza `bcrypt.compare` com auto-upgrade transparente de registros legados.
- **Migration de Dados:** Script `scripts/migrate-pins.js` para migração retroativa em lote de PINs pré-existentes.
- **Rate Limiting Reforçado:** Implementado limitador estrito por Token + IP nas tentativas de PIN (máximo de 5 tentativas a cada 10 minutos com resposta HTTP 429).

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
