# lincelog-web

Frontend do Sistema de Gestão Logística — SPA construída com Vite + React + Tailwind CSS.

## Stack

| Componente | Tecnologia |
|---|---|
| Framework | React 18 + Vite 5 |
| Estilização | Tailwind CSS 3 |
| Roteamento | React Router v6 |
| HTTP Client | Axios (interceptors JWT) |
| Ícones | Lucide React |
| Notificações | React Hot Toast |
| Deploy | Vercel |

## Pré-requisitos

- Node.js 18+
- npm 9+

## Configuração local

```bash
# 1. Instale as dependências
npm install

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com a URL da sua API Flask

# 3. Inicie o servidor de desenvolvimento
npm run dev
# → http://localhost:5173
```

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL base da API Flask (ex: `https://lincelog-api.onrender.com`) |

## Estrutura do projeto

```
src/
├── api/              # Axios instance + módulos por recurso
│   ├── axios.js      # Interceptors JWT + auto-refresh
│   ├── auth.js
│   ├── orders.js
│   └── ...
├── contexts/
│   └── AuthContext.jsx   # Usuário logado, login, logout
├── hooks/
│   ├── useAuth.js
│   ├── usePermission.js  # hasRole, canAccess(module)
│   └── useApi.js         # loading/error/toast automáticos
├── components/
│   ├── layout/           # Sidebar, Header, AppLayout, ProtectedRoute
│   ├── ui/               # Button, Badge, Modal, Table, Input...
│   └── print/            # OrderPrint, RomaneioPrint (@media print)
└── pages/                # Uma página por módulo
```

## Perfis de acesso (roles)

| Role | Módulos visíveis na Sidebar |
|---|---|
| `comprador` | Ordem de Compra, Recebimento, Produtos |
| `vendedor` | Pedidos, Clientes, Produtos |
| `operador` | Pedidos (separação) |
| `faturamento` | Faturamento, Expedição, Pedidos, Produtos |
| `adm` | Tudo + Cadastros |

## Impressão

Os componentes `OrderPrint` e `RomaneioPrint` sobrepõem a UI e disparam `window.print()` automaticamente. Após o diálogo de impressão, o componente se desmonta via evento `afterprint`. Ambos usam CSS inline para garantir fidelidade independente do Tailwind.

## Deploy na Vercel

1. Conecte o repositório na Vercel.
2. Framework: **Vite** (detectado automaticamente).
3. Adicione a variável de ambiente `VITE_API_URL` com a URL do Render.
4. O `vercel.json` já configura o rewrite para SPA e cache de assets.

## Build de produção

```bash
npm run build
# Output em dist/
```
