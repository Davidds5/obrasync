# 🏗️ ObraSync (SaaS Multi-Tenant de Gestão de Obras)

> **Plataforma SaaS Multi-Tenant** desenvolvida com **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS** e **Prisma ORM**.
> 
> Criada para escritórios de arquitetura, engenheiros e construtoras gerenciarem cronogramas de obras, diário de obra com fotos, plantas/documentos e fornecerem um **Portal com Magic Link exclusivo** para o cliente final acompanhar o progresso em tempo real sem necessidade de login.

---

## 🌐 Ambiente de Produção (Live)

| Recurso | Link |
| :--- | :--- |
| 🚀 **Aplicação em Produção** | [obrasync-bf1t.onrender.com](https://obrasync-bf1t.onrender.com) |
| 📱 **Portal do Cliente (Demo)** | [Acompanhar Obra](https://obrasync-bf1t.onrender.com/acompanhar/demo) |
| 💻 **Repositório GitHub** | [github.com/Davidds5/obrasync](https://github.com/Davidds5/obrasync) |

---

## ✨ Principais Funcionalidades

- **🏢 Arquitetura Multi-Tenant:** Cada escritório/construtora possui seu próprio workspace (`tenantId`) com isolamento estrito de dados e customização de marca.
- **📊 Cálculo de Progresso Ponderado Real:** O percentual de avanço da obra é calculado automaticamente com base no peso e complexidade de cada etapa.
- **📸 Diário de Obra Visual:** Linha do tempo de atualizações com fotos, eventos automáticos do sistema e controle de visibilidade (privado do escritório vs. visível para o cliente).
- **📁 Gestão de Documentos e Plantas:** Upload e visualização de pranchas executivas, contratos, memoriais descritivos e arquivos em PDF/imagens.
- **🪄 Magic Link / Portal do Cliente:** Acesso direto para o proprietário da obra acompanhar a evolução sem fricção de cadastros ou senhas.
- **🔐 Autenticação & Permissões:** Autenticação stateless via JWT + senhas com hash BCrypt e controle de papéis (Owner, Staff, Client).

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
| :--- | :--- |
| **Framework Fullstack** | [Next.js 16](https://nextjs.org/) (App Router, Server Components & Route Handlers) |
| **Frontend & UI** | [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/) |
| **Linguagem** | [TypeScript 5](https://www.typescriptlang.org/) |
| **ORM & Banco de Dados** | [Prisma ORM](https://www.prisma.io/) + SQLite (Dev) / PostgreSQL (Prod) |
| **Segurança & Auth** | JWT (`jsonwebtoken`) + BCrypt (`bcryptjs`) |
| **Deploy & Hosting** | [Render](https://render.com/) |

---

## 📁 Estrutura de Pastas

```
src/
├── app/
│   ├── (auth)/             # Rotas de Login e Cadastro de Escritório
│   ├── acompanhar/[token]/ # Portal Público do Cliente via Magic Token
│   ├── dashboard/          # Painel Administrativo do Arquiteto/Construtor
│   │   └── obras/[id]/     # Gestão detalhada da obra (Fases, Diário, Documentos)
│   └── api/                # Route Handlers (REST Endpoints)
│       ├── auth/           # Login, Registro e Sessão
│       ├── client/portal/  # Consumo público de dados do Magic Link
│       ├── projects/       # CRUD de Obras, Etapas, Updates e Documentos
│       └── upload/         # Upload de fotos e arquivos
├── lib/
│   ├── auth.ts             # Extração e validação do contexto de Tenant
│   ├── prisma.ts           # Cliente Singleton do Prisma
│   └── progress.ts         # Motor de cálculo de progresso ponderado
└── prisma/
    └── schema.prisma       # Modelagem relacional do banco de dados
```

---

## ⚙️ Como Executar Localmente

### 1. Pré-requisitos
- [Node.js](https://nodejs.org/) (v18.18+ ou v20+)
- npm / yarn / pnpm

### 2. Clonar o Repositório
```bash
git clone https://github.com/Davidds5/obrasync.git
cd obrasync
```

### 3. Instalar Dependências
```bash
npm install
```

### 4. Configurar Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto com:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua-chave-secreta-jwt"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 5. Inicializar o Banco de Dados (Prisma)
```bash
npx prisma db push
```

### 6. Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador para acessar a aplicação!

---

## 👨‍💻 Desenvolvedor

**David Silva** — Desenvolvedor Fullstack (Java / TypeScript / Next.js)  
- GitHub: [@Davidds5](https://github.com/Davidds5)  
- LinkedIn: [David Silva](https://www.linkedin.com/in/david-silva-17b2882bb)
