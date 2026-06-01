# 🤖 Guia de Estrutura — Comanda Digital
> Leia este arquivo antes de gerar ou modificar qualquer código do projeto.

---

## 🎯 O que é este projeto

Sistema web interno para gestão de comandas em bares e restaurantes com mesas numeradas.
Sem app para o cliente — apenas painel interno operado por garçons, caixa e admin.

**Stack:**
- **Backend:** NestJS + TypeORM + MySQL
- **Frontend:** React + Vite + TypeScript + TailwindCSS
- **Deploy alvo:** Railway (backend + MySQL) + Railway ou Vercel (frontend)

---

## 📁 Estrutura de Pastas

```
comanda-digital/
├── README.md
├── ESTRUTURA.md                  ← este arquivo
│
├── backend/                      ← NestJS API
│   ├── .env.example
│   ├── nest-cli.json
│   ├── tsconfig.json
│   ├── package.json
│   └── src/
│       ├── main.ts               ← entrada, CORS, ValidationPipe, prefixo /api
│       ├── app.module.ts         ← registra todos os módulos + TypeORM
│       │
│       ├── seed/
│       │   └── seed.module.ts    ← popula banco na inicialização (usuários, categorias, mesas)
│       │
│       ├── users/
│       │   ├── user.entity.ts    ← entidade User (id, name, role, isActive)
│       │   ├── users.service.ts
│       │   ├── users.controller.ts
│       │   ├── users.module.ts
│       │   └── dto/user.dto.ts
│       │
│       ├── categories/
│       │   ├── category.entity.ts  ← entidade Category (id, name)
│       │   ├── categories.service.ts
│       │   ├── categories.controller.ts
│       │   ├── categories.module.ts
│       │   └── dto/category.dto.ts
│       │
│       ├── products/
│       │   ├── product.entity.ts   ← entidade Product (id, name, price, isActive, categoryId)
│       │   ├── products.service.ts
│       │   ├── products.controller.ts
│       │   ├── products.module.ts
│       │   └── dto/product.dto.ts
│       │
│       ├── tables/
│       │   ├── table.entity.ts     ← entidade Table (id, number, status)
│       │   ├── tables.service.ts
│       │   ├── tables.controller.ts
│       │   ├── tables.module.ts
│       │   └── dto/table.dto.ts
│       │
│       ├── orders/
│       │   ├── order.entity.ts     ← entidades Order + OrderItem
│       │   ├── orders.service.ts   ← toda a lógica de negócio da comanda
│       │   ├── orders.controller.ts
│       │   ├── orders.module.ts
│       │   └── dto/order.dto.ts
│       │
│       └── dashboard/
│           ├── dashboard.service.ts   ← queries agregadas do dia
│           ├── dashboard.controller.ts
│           └── dashboard.module.ts
│
└── frontend/                     ← React + Vite
    ├── .env.example
    ├── index.html                ← carrega fontes DM Sans + Syne do Google Fonts
    ├── vite.config.ts
    ├── tailwind.config.js        ← tema dark, cor brand = laranja (brand-500 = #f97316)
    ├── postcss.config.js
    ├── package.json
    └── src/
        ├── main.tsx              ← BrowserRouter + UserProvider + Toaster
        ├── App.tsx               ← rotas protegidas por role
        ├── index.css             ← @tailwind, body dark (#0f0f0f), fontes
        │
        ├── types/
        │   └── index.ts          ← interfaces: User, Category, Product, Table, Order, OrderItem, DashboardSummary
        │
        ├── services/
        │   └── api.ts            ← todas as chamadas Axios organizadas por módulo
        │
        ├── contexts/
        │   └── UserContext.tsx   ← currentUser (User | null) + setCurrentUser
        │
        ├── components/
        │   └── Layout.tsx        ← sidebar com nav filtrada por role + badge do usuário logado
        │
        └── pages/
            ├── SelectUserPage.tsx    ← tela inicial: lista usuários ativos para escolher quem opera
            ├── DashboardPage.tsx     ← cards de resumo + gráfico de barras (apenas ADMIN)
            ├── TablesPage.tsx        ← grid de mesas com status colorido
            ├── TableDetailPage.tsx   ← comanda da mesa + cardápio inline para adicionar itens
            ├── OrdersPage.tsx        ← tabela de todas as comandas com filtros de status
            ├── MenuPage.tsx          ← gerenciamento de categorias e produtos (apenas ADMIN)
            └── UsersPage.tsx         ← gerenciamento de usuários (apenas ADMIN)
```

---

## 🗃️ Entidades e Relacionamentos

```
Category (1) ──── (N) Product
                         │
User (1) ──────── (N) Order ──── (N) OrderItem ──── (1) Product
                         │
Table (1) ─────── (N) Order
```

### User
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| name | VARCHAR(100) | obrigatório |
| role | ENUM | `ADMIN`, `GARCOM`, `CAIXA` |
| isActive | BOOLEAN | default true — desativado não aparece na seleção |

### Category
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| name | VARCHAR(100) | único |

### Product
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| name | VARCHAR(150) | obrigatório |
| price | DECIMAL(10,2) | obrigatório |
| isActive | BOOLEAN | inativo não aparece no cardápio da comanda |
| categoryId | INT FK | → Category |

### Table
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| number | INT UNIQUE | número da mesa |
| status | ENUM | `DISPONIVEL`, `OCUPADA`, `AGUARDANDO_PAGAMENTO` |

### Order
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| status | ENUM | `ABERTA`, `AGUARDANDO_PAGAMENTO`, `PAGA` |
| total | DECIMAL(10,2) | recalculado automaticamente ao alterar itens |
| tableId | INT FK | → Table |
| openedById | INT FK | → User (quem abriu) |
| createdAt / updatedAt | DATETIME | auto |

### OrderItem
| Campo | Tipo | Notas |
|-------|------|-------|
| id | INT PK | auto increment |
| productId | INT FK | → Product |
| productName | VARCHAR(150) | snapshot do nome no momento da adição |
| quantity | DECIMAL(10,2) | pode ser decimal (ex: 0.5 porção) |
| unitPrice | DECIMAL(10,2) | snapshot do preço no momento da adição |

---

## 🔗 Endpoints da API

Base URL local: `http://localhost:3000/api`

### Users
```
GET    /api/users
POST   /api/users           { name, role }
PATCH  /api/users/:id       { name?, role?, isActive? }
DELETE /api/users/:id       → isActive = false (soft delete)
```

### Categories
```
GET    /api/categories
POST   /api/categories      { name }
PATCH  /api/categories/:id  { name }
DELETE /api/categories/:id
```

### Products
```
GET    /api/products             → todos
GET    /api/products?active=true → apenas ativos
POST   /api/products        { name, price, categoryId }
PATCH  /api/products/:id    { name?, price?, categoryId?, isActive? }
DELETE /api/products/:id    → isActive = false (soft delete)
```

### Tables
```
GET    /api/tables
POST   /api/tables          { number }
DELETE /api/tables/:id      → bloqueia se mesa não estiver DISPONIVEL
```

### Orders
```
GET    /api/orders
GET    /api/orders/:id
GET    /api/orders/table/:tableId/active   → comanda ativa da mesa (ABERTA ou AGUARDANDO)

POST   /api/orders                         { tableId, openedById? }
       → cria comanda, muda mesa para OCUPADA

POST   /api/orders/:id/items               { productId, quantity }
       → adiciona item, recalcula total

DELETE /api/orders/:id/items/:itemId
       → remove item, recalcula total — bloqueado se status != ABERTA

POST   /api/orders/:id/request-payment
       → status ABERTA → AGUARDANDO_PAGAMENTO, mesa → AGUARDANDO_PAGAMENTO

POST   /api/orders/:id/confirm-payment
       → status AGUARDANDO_PAGAMENTO → PAGA, mesa → DISPONIVEL
```

### Dashboard
```
GET    /api/dashboard/summary
       → { openTables, revenueToday, tablesServedToday, topItems[5], recentOrders[5] }
```

---

## 🔄 Fluxo da Comanda (regra de negócio central)

```
Mesa DISPONIVEL
     ↓  POST /orders { tableId }
Mesa OCUPADA — comanda ABERTA — garçom adiciona itens
     ↓  POST /orders/:id/request-payment
Mesa AGUARDANDO_PAGAMENTO — nenhum item pode ser adicionado/removido
     ↓  POST /orders/:id/confirm-payment
Mesa DISPONIVEL — comanda PAGA — arquivada no histórico
```

**Regras importantes para a IA respeitar:**
- `total` da Order NUNCA é enviado pelo frontend — sempre calculado no backend
- `productName` e `unitPrice` no OrderItem são snapshots — não mudam se o produto for editado depois
- Itens só podem ser adicionados/removidos com status `ABERTA`
- Produto com `isActive = false` não pode ser adicionado à comanda
- Mesa só pode ser deletada se status for `DISPONIVEL`

---

## 👥 Permissões por Role

| Ação | ADMIN | GARCOM | CAIXA |
|------|:-----:|:------:|:-----:|
| Ver dashboard | ✅ | ❌ | ❌ |
| Ver mesas | ✅ | ✅ | ✅ |
| Abrir mesa (criar comanda) | ✅ | ✅ | ❌ |
| Adicionar/remover itens | ✅ | ✅ | ❌ |
| Solicitar fechamento | ✅ | ✅ | ❌ |
| Confirmar pagamento | ✅ | ❌ | ✅ |
| Gerenciar cardápio | ✅ | ❌ | ❌ |
| Gerenciar usuários | ✅ | ❌ | ❌ |
| Adicionar/remover mesas | ✅ | ❌ | ❌ |

---

## 🎨 Padrões do Frontend

### Tema
- Background base: `#0f0f0f`
- Cards/panels: `#141414` com `border border-white/5`
- Cor primária (brand): laranja — `brand-500 = #f97316`
- Fonte títulos: `font-display` = **Syne** (bold)
- Fonte corpo: **DM Sans**

### Cores de status
| Status | Classe Tailwind |
|--------|----------------|
| Disponível | `bg-green-500/20 text-green-300` |
| Ocupada | `bg-blue-500/20 text-blue-300` |
| Aguardando pagto. | `bg-amber-500/20 text-amber-300` |
| Comanda Aberta | `bg-blue-500/20 text-blue-300` |
| Comanda Paga | `bg-green-500/20 text-green-300` |

### Roles
| Role | Cor |
|------|-----|
| ADMIN | `bg-brand-500` laranja |
| GARCOM | `bg-blue-500` azul |
| CAIXA | `bg-emerald-500` verde |

### Padrão de componente de página
```tsx
export default function NomePagina() {
  // 1. estados
  // 2. useEffect para carregar dados
  // 3. handlers
  // 4. return JSX com estrutura:
  //    <div className="space-y-8">
  //      <div> (header com título + ação principal) </div>
  //      <div> (conteúdo) </div>
  //    </div>
}
```

### Padrão de chamada à API
Todas as chamadas ficam em `src/services/api.ts`.
Nas páginas, use sempre dentro de `try/catch` com `toast.error()` no catch:
```tsx
try {
  const data = await algumaFuncaoDaApi();
  setEstado(data);
} catch (err: any) {
  toast.error(err.response?.data?.message || 'Erro inesperado');
}
```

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

## ⚠️ O que a IA NÃO deve fazer

- Não calcular `total` no frontend — isso é responsabilidade do backend
- Não criar lógica de negócio nos Controllers — vai nos Services
- Não usar `any` no TypeScript sem justificativa
- Não hardcodar URLs — usar `import.meta.env.VITE_API_URL`
- Não criar novos arquivos de estilo — usar apenas classes Tailwind
- Não quebrar o padrão de tema escuro já estabelecido
- Não adicionar autenticação com senha — o sistema usa seleção direta de usuário (rede interna)
