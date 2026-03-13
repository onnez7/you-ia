# YouTube Prospecting Agent

A fully automated, AI-powered system that searches for YouTube channels, extracts leads, and sends highly personalized outreach emails using the Gmail API, all driven by a conversational AI Agent and a visual Workflow Canvas.

Built entirely with **Next.js 14 App Router, TypeScript, TailwindCSS, shadcn/ui, AI SDK v6, and Drizzle ORM**.

## ✨ Features
1. **ToolLoopAgent AI Chat**: Natural language interface to trigger multi-step workflows.
2. **React Flow Workflow Canvas**: Visual tracking of pipeline steps (search, save, draft, send).
3. **Leads CRM**: A comprehensive shadcn/ui table to manage extracted leads.
4. **YouTube Data API Integration**: Real-time channel search and metadata extraction.
5. **Gmail API OAuth2**: Send personalized drafts using your own Google Account securely.

---

## 🚀 Como rodar localmente

### 1. Requisitos
- Node.js 18.17+
- PostgreSQL rodando localmente (ou banco na nuvem como Supabase/Neon)

### 2. Instalação
Clone o projeto e rode:
```bash
npm install
```

### 3. Como configurar variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto (como o `.env.example` se existir), com o seguinte formato:
```env
# Banco de Dados
DATABASE_URL="postgresql://user:password@localhost:5432/youtube_prospecting"

# Chave do YouTube API v3
YOUTUBE_API_KEY="AIzaSyYourYouTubeKey..."

# Google OAuth2 Credentials para Gmail (veja seção 4)
GOOGLE_CLIENT_ID="sua_client_id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="seu_client_secret"
GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/google/callback"

# Chave do LLM (Ex: OpenAI)
OPENAI_API_KEY="sk-SuaChaveOpenAI..."
```

### 4. Como configurar Gmail API (Google OAuth2)
1. Vá no [Google Cloud Console](https://console.cloud.google.com).
2. Crie um novo projeto.
3. Acesse **APIs & Services > Library** e ative a **Gmail API**.
4. Acesse **OAuth consent screen** e configure como "External" (ou Internal se for Workspace). Adicione os escopos: `/auth/gmail.send`, `/auth/userinfo.profile`, `/auth/userinfo.email`.
5. Acesse **Credentials > Create Credentials > OAuth client ID** (Web application).
6. Adicione `http://localhost:3000/api/auth/google/callback` em **Authorized redirect URIs**.
7. Copie o **Client ID** e **Client Secret** para o seu `.env`.

### 5. Como configurar YouTube API
1. No mesmo Google Cloud Console, vá em **Library** e ative a **YouTube Data API v3**.
2. Vá em **Credentials > Create Credentials > API Key**.
3. Copie a chave para `YOUTUBE_API_KEY` no `.env`.

### 6. Como rodar as migrations (Banco de Dados)
Para gerar as migrations e enviar para o banco:
```bash
npm run db:generate
npm run db:push
```
Isso criará automaticamente todas as tabelas: `users`, `google_accounts`, `leads`, `outreach_emails` e `search_jobs`.

### 7. Inicializando o Servidor
```bash
npm run dev
```
Acesse `http://localhost:3000` e comece a conversar com o Agente!

---

## 🌎 Como deployar na Vercel
1. Faça o push do código para um repositório GitHub.
2. Acesse a [Vercel](https://vercel.com) e importe o projeto.
3. Vá nas **Settings > Environment Variables** e preencha todas as chaves do passo 3.
   - **IMPORTANTE:** Mude o `GOOGLE_REDIRECT_URI` para o seu domínio real na Vercel (ex: `https://meu-app.vercel.app/api/auth/google/callback`).
   - Lembre de atualizar também no Google Cloud Console.
4. Clique em **Deploy**. O Vercel rodará `next build` automaticamente.
5. (Opcional) Adicione `npm run db:push` no seu build script se quiser migrar o DB automaticamente.

## Arquitetura
Este projeto usa Server Actions combinados ao AI SDK v6 (`streamText` com `tools`) para permitir que a LLM decida de forma autônoma quais APIs chamar baseando-se no que o usuário pediu, exibindo resultados imediatamente com suporte multi-step visual via `React Flow` (`@xyflow/react`).
