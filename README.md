# 🍺 Comanda Digital

Sistema de gestão de comandas para bares e restaurantes com mesas numeradas.
Desenvolvido com **React + Vite**, **NestJS** e **MySQL**.

---

## 📦 Pré-requisitos

- Node.js 18+
- MySQL 8+ rodando localmente

---

## 🚀 Como rodar localmente

### 1. Clone e configure

```bash
git clone <seu-repositorio>
cd comanda-digital
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

Acesse: `http://localhost:3000/api`

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Acesse: `http://localhost:5173`

---

## ⚙️ Variáveis de Ambiente

### Backend (`backend/.env`)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=admin
DB_NAME=comanda_digital
PORT=3000
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3000/api
```

---

## 🌱 Dados iniciais (Seed automático)

Ao iniciar pela primeira vez, o sistema cria automaticamente:

**Usuários:**
| Nome | Role |
|------|------|
| Administrador | ADMIN |
| João Garçom | GARCOM |
| Maria Caixa | CAIXA |

**Categorias:** Bebidas, Porções, Pratos

**Mesas:** 10 mesas numeradas de 1 a 10

---

## 👥 Papéis e Permissões

| Ação | ADMIN | GARCOM | CAIXA |
|------|-------|--------|-------|
| Ver dashboard | ✅ | ❌ | ❌ |
| Ver/abrir mesas | ✅ | ✅ | ✅ |
| Adicionar itens na comanda | ✅ | ✅ | ❌ |
| Solicitar fechamento | ✅ | ✅ | ❌ |
| Confirmar pagamento | ✅ | ❌ | ✅ |
| Gerenciar cardápio | ✅ | ❌ | ❌ |
| Gerenciar usuários | ✅ | ❌ | ❌ |

---

## 🔄 Fluxo da Comanda

```
Mesa DISPONÍVEL
     ↓  garçom abre
Mesa OCUPADA — itens sendo adicionados
     ↓  garçom solicita fechamento
Mesa AGUARDANDO PAGAMENTO
     ↓  caixa/admin confirma
Mesa DISPONÍVEL — comanda arquivada
```

---

## 🌐 Deploy no Railway

### Banco MySQL
1. Crie um projeto no [Railway](https://railway.app)
2. Adicione serviço **MySQL**
3. Anote as credenciais geradas

### Backend
1. Adicione serviço **Node.js** apontando para `/backend`
2. Configure as variáveis de ambiente com os dados do MySQL do Railway
3. Build: `npm run build` | Start: `npm run start:prod`

### Frontend
1. Adicione serviço **Static Site** apontando para `/frontend`
2. Configure `VITE_API_URL` com a URL pública do backend
3. Build: `npm run build` | Output: `dist`

---

## 📁 Estrutura do Projeto

```
comanda-digital/
├── backend/
│   └── src/
│       ├── users/          ← CRUD de usuários
│       ├── categories/     ← CRUD de categorias
│       ├── products/       ← CRUD de produtos
│       ├── tables/         ← CRUD e status das mesas
│       ├── orders/         ← lógica completa da comanda
│       ├── dashboard/      ← resumo do dia
│       └── seed/           ← dados iniciais automáticos
└── frontend/
    └── src/
        ├── pages/          ← SelectUser, Dashboard, Tables, TableDetail, Menu, Orders, Users
        ├── components/     ← Layout, sidebar
        ├── services/       ← chamadas à API (axios)
        ├── contexts/       ← UserContext
        └── types/          ← interfaces TypeScript
```
