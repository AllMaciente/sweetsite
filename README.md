# 🎂 SweetSite — Cardápio Digital & Pedidos via WhatsApp

> 🤖 **Vibe Coded** — Projeto desenvolvido com auxílio de IA (vibe coding).

O **SweetSite** é um sistema completo de cardápio digital interativo e painel administrativo projetado especialmente para confeitarias artesanais. Ele oferece uma experiência de compra premium e responsiva para os clientes, com envio de pedidos diretamente para o WhatsApp da loja através de templates customizáveis, e um painel de gerenciamento completo para o administrador.

---

## 🚀 Stack Técnica

- **Framework:** Next.js 14+ (App Router, Server & Client Components)
- **Banco de Dados:** MongoDB Atlas via Mongoose
- **Autenticação:** NextAuth.js (Provider de Credenciais)
- **Estilização:** Tailwind CSS (v4)
- **Notificações:** React Hot Toast
- **Fontes:** Google Fonts (Playfair Display para títulos e DM Sans para o corpo)
- **Segurança:** Criptografia de senhas com Bcrypt.js

---

## 📁 Estrutura de Pastas Principal

```text
/src
  /app
    /page.tsx                        → Cardápio público (clientes, com ISR)
    /not-found.tsx                   → Página 404 customizada
    /admin
      /page.tsx                      → Painel administrativo (protegido) / Setup inicial
      /login/page.tsx                → Tela de login do administrador
    /api
      /auth/[...nextauth]/route.ts   → NextAuth.js API handler
      /products/route.ts             → GET (público), POST (admin) de produtos
      /products/[id]/route.ts        → PUT (admin), DELETE (admin) de produtos
      /categories/route.ts           → GET (público), POST (admin) de categorias
      /categories/[id]/route.ts      → PUT (admin), DELETE (admin) de categorias
      /settings/route.ts             → GET (público), PUT (admin) de configurações
      /setup/route.ts                → GET (público), POST (cria primeiro admin se vazio)
  /components
    /admin/
      AdminDashboard.tsx             → Layout e tabs do painel administrativo
      ProductForm.tsx                → Modal de formulário para criar/editar produto
      ProductList.tsx                → Tabela interativa com busca, filtros e ordenação
      CategoryManager.tsx            → Controle inline, edição e ordenação de categorias
      SettingsForm.tsx               → Formulário com paleta de cores e uploader base64
      SetupForm.tsx                  → Registro do primeiro admin
    /public/
      MenuHeader.tsx                 → Cabeçalho com logotipo, boas-vindas e busca
      CategoryNav.tsx                → Tabs fixas que rolam suavemente e observam a tela
      ProductCard.tsx                → Card de produto com controle interativo de quantidade
      Cart.tsx                       → Carrinho responsivo (sidebar desktop / drawer mobile)
      CartButton.tsx                 → Botão flutuante do carrinho com badge pulsante
  /context
    /CartContext.tsx                 → Provedor global de estado do carrinho (persistido)
  /lib
    /mongodb.ts                      → Conexão cached com MongoDB Mongoose
    /auth.ts                         → Opções e callbacks do NextAuth.js
  /models
    /User.ts                         → Schema do usuário administrador
    /Category.ts                     → Schema de categoria (slug automático)
    /Product.ts                      → Schema de produto
    /Settings.ts                     → Schema de configurações (singleton com upsert)
/scripts
  /seed.ts                           → Semeador do banco de dados (exemplo inicial)
```

---

## 🛠️ Instalação e Desenvolvimento Local

1. **Clonar o repositório:**
   ```bash
   git clone <url-do-repositorio> sweetsite
   cd sweetsite
   ```

2. **Instalar dependências:**
   ```bash
   npm install --ignore-scripts
   ```

3. **Configurar as Variáveis de Ambiente:**
   Copie o arquivo `.env.example` para `.env.local` e preencha as variáveis de conexão:
   ```bash
   cp .env.example .env.local
   ```
   Abra o arquivo `.env.local` e preencha:
   - `MONGODB_URI` (Sua conexão local ou Atlas do MongoDB)
   - `NEXTAUTH_SECRET` (Uma string aleatória longa para assinar os tokens JWT)
   - `NEXTAUTH_URL` (`http://localhost:3000` em ambiente local)

4. **Semear o banco de dados com dados de teste:**
   Execute o script de seed para criar as configurações iniciais, categorias e 7 produtos modelo:
   ```bash
   npx tsx scripts/seed.ts
   ```

5. **Iniciar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse [http://localhost:3000](http://localhost:3000) no seu navegador. Acesse `/admin` para criar o seu primeiro usuário administrador.

---

## ☁️ Instruções de Deploy na Vercel

Siga o passo a passo abaixo para colocar o **SweetSite** no ar com segurança:

### 1. Banco de Dados no MongoDB Atlas
1. Acesse [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) e crie uma conta gratuita.
2. Crie um novo cluster compartilhado gratuito (Shared Cluster).
3. Na seção **Network Access**, adicione uma regra para permitir acesso de qualquer IP (`0.0.0.0/0`), pois os servidores da Vercel possuem IPs dinâmicos.
4. Na seção **Database Access**, crie um usuário de banco de dados com permissão de leitura e escrita e anote a senha.
5. Clique em **Connect** -> **Drivers** -> Escolha **Node.js** e copie a string de conexão (`MONGODB_URI`). Substitua `<password>` pela senha do usuário criado.

### 2. Importar Repositório e Configurar na Vercel
1. Faça o commit do seu código no seu repositório pessoal no GitHub (certifique-se de que o arquivo `.env.local` não seja enviado!).
2. Crie uma conta ou faça login no painel da [Vercel](https://vercel.com).
3. Clique em **Add New...** -> **Project** -> Importe o repositório do **SweetSite**.
4. Na seção **Environment Variables**, adicione as seguintes variáveis idênticas ao seu `.env.local`:
   - `MONGODB_URI` = `mongodb+srv://...` (Sua conexão do MongoDB Atlas copiada no passo anterior)
   - `NEXTAUTH_SECRET` = `sua-chave-secreta-longa-e-segura` (Você pode gerar rodando `openssl rand -base64 32` no terminal)
   - `NEXTAUTH_URL` = `https://seu-projeto-vercel.vercel.app` (A URL de produção do seu deploy na Vercel)
5. Clique em **Deploy**. A Vercel construirá e publicará a sua aplicação em instantes.

### 3. Configuração Inicial e Carga de Dados no Deploy
1. Após a conclusão do deploy, acesse a URL fornecida pela Vercel e vá até o caminho `/admin` (ou `/api/setup`) para cadastrar o seu primeiro e-mail e senha de administrador através da tela de setup inicial segura.
2. **Executar o Seed Remoto (Opcional):** Para popular o banco de dados remoto da Vercel com os mesmos dados de exemplo do desenvolvimento local:
   - Abra o terminal local da sua máquina.
   - Atualize temporariamente a variável `MONGODB_URI` no seu arquivo `.env.local` local para apontar para a string do seu MongoDB Atlas de produção.
   - Execute o comando localmente:
     ```bash
     npx tsx scripts/seed.ts
     ```
   - O script de seed carregará as configurações e produtos modelo diretamente no seu banco de dados de produção do Atlas.
   - Lembre-se de retornar a variável no `.env.local` para o seu banco local após a execução, se necessário.
