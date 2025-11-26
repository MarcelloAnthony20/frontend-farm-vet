# <p align="center">FarmVet Frontend<br/>Vue 3 + Vuetify</p>

<p align="center">
  <img src="src/assets/logos/Logo1-NES.png" height="175px" />
  <img src="src/assets/logos/farmevet-logo.png" height="175px" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue.js-3.4-4FC08D?logo=vue.js" />
  <img src="https://img.shields.io/badge/Vuetify-3.6-1867C0?logo=vuetify" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite" />
  <img src="https://img.shields.io/badge/Docker-ready-2496ED?logo=docker" />
  <img src="https://img.shields.io/badge/license-BSD--3--Clause-green" />
</p>

Frontend do **FarmVet**, sistema de gerenciamento farmacêutico veterinário desenvolvido para o Hospital Veterinário da UFMS (Universidade Federal de Mato Grosso do Sul).

A Farmácia do Hospital Veterinário realiza a gestão dos produtos farmacêuticos e hospitalares necessários para as atividades clínicas e acadêmicas do Hospital Veterinário, Fazenda Escola e laboratórios da Faculdade de Medicina Veterinária e Zootecnia. Essa gestão inclui planejamento e previsão de consumo, solicitações de compra, pareceres técnicos, recebimento, armazenamento, controle de estoque, distribuição e dispensação.

## Estrutura do documento

- [Funcionalidades](#funcionalidades)
- [Stack Tecnológica](#stack-tecnológica)
- [Arquitetura](#arquitetura)
- [Início Rápido (Docker)](#início-rápido-docker)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Testes E2E](#testes-e2e)
- [Setup Manual (Opcional)](#setup-manual-opcional)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Equipe](#equipe)
- [Licença](#licença)

---

## Funcionalidades (v4.0.0-beta)

### Interface e Navegação

- [x] Navegação pela barra lateral
- [x] Navegação pela barra superior
- [x] Interface responsiva (desktop, tablet, mobile)
- [x] Material Design (Vuetify 3)
- [x] Dark mode support

### Dashboard

- [x] Visão geral do sistema
- [x] Alerta de estoque baixo em tempo real
- [x] Alerta de vencimento próximo
- [x] Navegação por abas (Geral, Baixo Estoque, Vencimento)

### Gestão de Inventário

- [x] Cadastrar item
- [x] Listar itens em ordem alfabética
- [x] Buscar item (nome, código CATMAT, tipo)
- [x] Visualizar item
- [x] Editar item
- [x] Desativar item
- [x] Reativar item

### Fornecedores

- [x] Cadastrar fornecedor (validação CNPJ)
- [x] Editar fornecedor
- [x] Desativar fornecedor
- [x] Reativar fornecedor
- [x] Listar fornecedores em ordem alfabética
- [x] Buscar fornecedores

### Setores

- [x] Cadastrar setor
- [x] Editar setor
- [x] Desativar setor
- [x] Reativar setor
- [x] Listar setores em ordem alfabética
- [x] Buscar setores

### Movimentações de Estoque

- [x] Registrar movimentação de entrada
- [x] Registrar movimentação de saída
- [x] Registrar movimentação de perda
- [x] Registrar movimentação de vencimento
- [x] Listar movimentações por tipo
- [x] Visualizar movimentação
- [x] Apagar registro de movimentação

### Kits

- [x] Listar templates de kits
- [x] Registrar template de kit
- [x] Visualizar template de kit
- [x] Apagar template de kit
- [x] Registrar movimentação com kit
- [x] Listar movimentações de kits
- [x] Visualizar movimentação de kit
- [x] Retornar movimentação com kit
- [x] Cancelar movimentação com kit

### Relatórios

- [x] Posição de estoque
- [x] Relatório de movimentação de entrada
- [x] Relatório de movimentação de saída
- [x] Estatísticas de consumo
- [x] Exportar relatórios em PDF
- [x] Exportar relatórios em XLSX

### Autenticação e Usuários

- [x] Realizar login
- [x] Realizar logout
- [x] Criar novo usuário
- [x] Editar perfil
- [x] Exclusão de própria conta

### Gestão de Desativados

- [x] Listar desativados (itens, fornecedores, setores)
- [x] Reativar itens
- [x] Reativar fornecedores
- [x] Reativar setores

---

## Stack Tecnológica

| Componente | Versão | Descrição |
|------------|--------|-----------|
| **Vue.js** | 3.4+ | Framework JavaScript progressivo |
| **Vuetify** | 3.6+ | Framework UI Material Design |
| **TypeScript** | 5.x | Linguagem com tipagem estática |
| **Vite** | 5.3+ | Build tool e dev server ultrarrápido |
| **Vue Router** | 4.x | Roteamento SPA |
| **Pinia** | 2.x | State management (substituto do Vuex) |
| **Axios** | 1.x | Cliente HTTP |
| **Cypress** | 13.x | Framework de testes E2E |
| **jsPDF** | 2.x | Geração de PDF |
| **XLSX** | 0.18+ | Exportação/importação de planilhas |
| **Docker** | 20.10+ | Containerização |

---

## Arquitetura

### Visão Geral da Arquitetura

O frontend segue uma arquitetura baseada no **Modelo C4 (Context, Containers, Components)**, integrado ao backend CakePHP que utiliza **padrão MVC**:

```mermaid
graph LR
    subgraph Presentation["📱 Camada de Apresentação"]
        Pages["Pages<br/>(Vue Components)"]
        Forms["Forms<br/>(Formulários)"]
    end

    subgraph State["🗄️ Gerenciamento de Estado"]
        Pinia["Pinia Stores<br/>(State Management)"]
    end

    subgraph Services["🔌 Camada de Serviços"]
        API["Services<br/>(Axios - API Clients)"]
    end

    subgraph Backend["☁️ Backend (MVC)"]
        CakePHP["CakePHP API<br/>(Controllers + Models)"]
    end

    Pages --> Pinia
    Forms --> Pinia
    Pages --> API
    Forms --> API
    Pinia --> API
    API -->|"HTTP/REST"| CakePHP

    style Presentation fill:#e3f2fd,stroke:#2196f3
    style State fill:#fff3e0,stroke:#ff9800
    style Services fill:#f3e5f5,stroke:#9c27b0
    style Backend fill:#e8f5e9,stroke:#4caf50
```

**Referência**: Arquitetura detalhada no [Documento C4](../docs/arquitetura/Documento%20de%20arquitetura_c4.docx.md)

### Vue 3 Composition API

O projeto utiliza **Composition API** do Vue 3, que oferece:

- Melhor organização e reutilização de código
- TypeScript nativo e tipagem aprimorada
- Performance superior ao Options API
- Lógica reativa mais explícita e flexível

### Auto Routing

Utiliza **unplugin-vue-router** para roteamento automático baseado em estrutura de arquivos:

```
src/pages/
├── inventario/
│   ├── index.vue           → /inventario
│   ├── adicionar/
│   │   └── index.vue       → /inventario/adicionar
│   └── editar/
│       └── [id]/
│           └── index.vue   → /inventario/editar/:id
```

**Fluxo de Roteamento File-Based:**

```mermaid
flowchart LR
    File["📁 Arquivo<br/>pages/inventario/adicionar/index.vue"] --> Plugin["⚙️ unplugin-vue-router<br/>(Build Time)"]
    Plugin --> Route["🛣️ Rota Gerada<br/>/inventario/adicionar"]
    Route --> VueRouter["📍 Vue Router<br/>(Runtime)"]
    VueRouter --> Component["🎨 Componente<br/>Renderizado"]

    style File fill:#e3f2fd,stroke:#2196f3
    style Plugin fill:#fff3e0,stroke:#ff9800
    style Route fill:#f3e5f5,stroke:#9c27b0
    style VueRouter fill:#e8f5e9,stroke:#4caf50
    style Component fill:#fce4ec,stroke:#e91e63
```

### State Management com Pinia

State management moderno e tipado:

```typescript
// stores/auth.ts
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null
  }),
  actions: {
    async login(credentials) { /* ... */ }
  }
})
```

### Material Design com Vuetify

Interface consistente e acessível usando componentes Vuetify 3:

- Sistema de grid responsivo
- Componentes prontos (v-data-table, v-dialog, v-stepper)
- Tema customizável
- Suporte a dark mode

---

## Início Rápido (Docker)

### Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- Backend rodando (cria a rede compartilhada)

> Nada mais é necessário! Node.js 20 e todas as dependências já vêm incluídas no container.

### 1. Subir o backend primeiro

```bash
# O backend cria a rede 'farmvet' que o frontend usa
cd ../backend
docker compose -f .docker/docker-compose.yml up -d
```

### 2. Subir o frontend

```bash
# Volta para o diretório do frontend
cd ../frontend
docker compose -f .docker/docker-compose.yml up

# Ou em background (modo daemon)
docker compose -f .docker/docker-compose.yml up -d
```

### 3. Acessar a aplicação

- **Frontend**: <http://localhost:3000>
- **Backend API**: <http://localhost:8000>
- **Swagger Docs**: <http://localhost:8000/docs>

### 4. Verificar status

```bash
# Ver logs em tempo real
docker compose -f .docker/docker-compose.yml logs -f

# Ver containers rodando
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

**Documentação completa do Docker**: [.docker/DOCKER.md](.docker/DOCKER.md)

### Workflow de Desenvolvimento

```mermaid
flowchart LR
    Start([Início]) --> Clone[Clone Repositório]
    Clone --> Env[Configurar .env]
    Env --> Docker[Docker Compose Up]
    Docker --> Dev{Tipo de<br/>Trabalho?}

    Dev -->|Nova Feature| Code[Desenvolver<br/>Código]
    Dev -->|Bug Fix| Code

    Code --> Test[Executar Testes<br/>Cypress E2E]
    Test --> Pass{Passou?}
    Pass -->|Não| Code
    Pass -->|Sim| Build[Build<br/>Produção]
    Build --> Deploy[Deploy]
    Deploy --> End([Fim])

    style Start fill:#e8f5e9,stroke:#4caf50
    style Clone fill:#e3f2fd,stroke:#2196f3
    style Env fill:#fff3e0,stroke:#ff9800
    style Docker fill:#f3e5f5,stroke:#9c27b0
    style Code fill:#fce4ec,stroke:#e91e63
    style Test fill:#e1f5fe,stroke:#03a9f4
    style Build fill:#fff9c4,stroke:#fbc02d
    style Deploy fill:#e8f5e9,stroke:#4caf50
    style End fill:#e8f5e9,stroke:#4caf50
```

---

## Variáveis de Ambiente

### Configuração

O projeto utiliza arquivo `.env` para configuração. Um template está disponível em `.env.example`.

```bash
# Copiar template
cp .env.example .env
```

### Variáveis disponíveis

| Variável | Descrição | Valor padrão (Docker) | Obrigatório |
|----------|-----------|----------------------|-------------|
| `VITE_API_URL` | URL base da API backend | `http://backend:8000` | Sim |
| `VITE_APP_TITLE` | Título da aplicação | `FarmVet` | Não |
| `VITE_APP_ENV` | Ambiente (development/production) | `development` | Não |

### Comunicação Backend

**No Docker**:

- Container → Container: `VITE_API_URL=http://backend:8000` (rede interna)
- Browser → API: `http://localhost:8000` (porta mapeada)

**Local (sem Docker)**:

- `VITE_API_URL=http://localhost:8000`

---

## Testes E2E

O projeto possui 24 testes E2E automatizados com Cypress, cobrindo:

- Cadastro e edição de itens
- Gestão de fornecedores
- Movimentações (entradas, saídas, perdas)
- Relatórios
- Setores

### Executar testes

```bash
# Via Docker (headless)
docker compose -f .docker/docker-compose.yml exec frontend npm test

# Via Docker (interativo - Cypress UI)
docker compose -f .docker/docker-compose.yml exec frontend npm run test:open

# Local (se tiver Node.js instalado)
npm test                # Headless
npm run test:open       # Interativo
```

### Estrutura dos testes

```
cypress/E2E/
├── fornecedores/         # 10 testes
├── inventario/           # 11 testes
├── movimentacao/         # 2 testes
├── relatorios/           # 2 testes
└── setor/                # 2 testes
```

---

## Setup Manual (Opcional)

Para desenvolvedores que preferem rodar sem Docker.

### Requisitos

- Node.js 20.17+
- npm 10+

### Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Configurar ambiente
cp .env.example .env
# Editar .env: VITE_API_URL=http://localhost:8000

# 3. Iniciar dev server
npm run dev
```

A aplicação estará disponível em: <http://localhost:3000>

### Comandos disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia Vite dev server (porta 3000)

# Build
npm run build            # Build para produção
npm run preview          # Preview do build de produção

# Testes
npm test                 # Cypress headless
npm run test:open        # Cypress UI interativa

# Qualidade de código
npm run lint             # ESLint
npm run type-check       # TypeScript validation
```

---

## Estrutura do Projeto

```
frontend/
├── .docker/                    # Configurações Docker
│   ├── Dockerfile              # Multi-stage: dev + production
│   ├── docker-compose.yml      # Orquestração
│   └── DOCKER.md               # Documentação Docker completa
│
├── cypress/                    # Testes E2E
│   ├── E2E/                    # 24 testes organizados por feature
│   │   ├── fornecedores/
│   │   ├── inventario/
│   │   ├── movimentacao/
│   │   ├── relatorios/
│   │   └── setor/
│   ├── fixtures/               # Dados de teste
│   └── support/                # Comandos customizados
│
├── public/                     # Arquivos estáticos
│   └── favicon.ico
│
├── src/
│   ├── App.vue                 # Componente raiz
│   ├── main.ts                 # Entry point
│   │
│   ├── assets/                 # Assets estáticos
│   │   ├── icons/              # Ícones SVG e PNG
│   │   ├── images/             # Imagens gerais
│   │   └── logos/              # Logos e branding
│   │
│   ├── components/             # Componentes Vue
│   │   ├── dialogs/            # Diálogos modais
│   │   │   ├── MovementDetails.vue
│   │   │   └── MovementHelper.vue
│   │   └── forms/              # Formulários
│   │       ├── ItemForm.vue
│   │       ├── SupplierForm.vue
│   │       ├── SectorForm.vue
│   │       ├── RegisterMovIn.vue
│   │       ├── RegisterMovOut.vue
│   │       ├── RegisterMovLoss.vue
│   │       ├── RegisterMovDue.vue
│   │       ├── Dashboard.vue
│   │       ├── LeftBar.vue
│   │       └── LowStock.vue
│   │
│   ├── pages/                  # Rotas automáticas (file-based routing)
│   │   ├── fornecedores/
│   │   │   └── index.vue       # /fornecedores
│   │   ├── inventario/
│   │   │   ├── adicionar/
│   │   │   │   └── index.vue   # /inventario/adicionar
│   │   │   └── editar/
│   │   │       └── [id]/
│   │   │           └── index.vue  # /inventario/editar/:id
│   │   ├── movimentacao/
│   │   │   ├── index.vue       # /movimentacao
│   │   │   └── adicionar/
│   │   │       └── index.vue   # /movimentacao/adicionar
│   │   ├── relatorios/
│   │   │   ├── entrada/
│   │   │   │   └── index.vue   # /relatorios/entrada
│   │   │   ├── estoque/
│   │   │   │   └── index.vue   # /relatorios/estoque
│   │   │   └── saida/
│   │   │       └── index.vue   # /relatorios/saida
│   │   └── setores/
│   │       └── index.vue       # /setores
│   │
│   ├── plugins/                # Plugins Vue
│   │   ├── index.ts            # Registro de plugins
│   │   └── vuetify.ts          # Configuração Vuetify
│   │
│   ├── router/                 # Configuração de rotas
│   │   └── index.ts            # Router + guards
│   │
│   ├── services/               # Serviços de API (Axios)
│   │   ├── apiItem.ts          # Itens
│   │   ├── apiLote.ts          # Lotes
│   │   ├── apiMov.ts           # Movimentações
│   │   ├── apiRelatorio.ts     # Relatórios
│   │   ├── apiSector.ts        # Setores
│   │   └── apiSupplier.ts      # Fornecedores
│   │
│   └── stores/                 # Pinia stores
│       └── auth.ts             # Autenticação
│
├── package.json                # Dependências e scripts
├── vite.config.mts             # Configuração Vite
├── tsconfig.json               # Configuração TypeScript
├── cypress.config.ts           # Configuração Cypress
├── .env.example                # Template de variáveis
└── README.md                   # Este arquivo
```

---

## Equipe

### Proposta

**Elza Domingues** e **Mayara Rodrigues**

### Primeira Iteração

Orientadora: [Maria Istela Cagnin Machado](https://github.com/istela)

- [Alice Strassburger Araújo Filippi](https://github.com/alice-strass) - <alice.s@ufms.br>
- [Enzo Haruo França Okita](https://github.com/enzookita) - <enzo.okita@ufms.br>
- [Felipe Corrêa Rocha](https://github.com/FelipeRochaTI) - <felipe_rocha@ufms.br>
- [Jorge Luis Freitas Costa](https://github.com/myrdiaclonix) - <freitas.costa@ufms.br>
- [Kelvisck Aureliano Cabral](https://github.com/Kelvisck) - <kelvisck.cabral@ufms.br>

### Segunda Iteração

Orientador: [Hudson Silva Borges](https://github.com/hsborges)

- [Pedro Henrique Weber Carvalhaes](https://github.com/PedroWC) - <henrique.carvalhaes@ufms.br>
- [Wagner Rodrigues da Silva](https://github.com/WagnerRdeV) - <wagner_r@ufms.br>
- [Lucas Ulbrecht Patrizi](https://github.com/LucasUlbrecht) - <l_ulbrecht@ufms.br>
- [Felipe Franco Pellissari](https://github.com/FeliPellissari) - <felipe.pellissari@ufms.br>
- [Lucas César Ken Hakoma](https://github.com/Lucashokama) - <lucas.hokama@ufms.br>
- [Vinicius Feitosa Gonçalves](https://github.com/viniEng) - <goncalves.feitosa@ufms.br>

### Terceira Iteração

Orientadora: [Patrícia Gomes Fernandes Matsubara](https://github.com/patriciagfm)

- [Jecelen Adriane Campos](https://github.com/jecelen) - <jecelen.campos@ufms.br>
- [Marcello Anthony Bezerra Martins](https://github.com/marcelloAnth) - <marcello.anthony@ufms.br>
- [Gilvan Ferreira Alves Junior](https://github.com/GilvanFe) - <gilvan.f@ufms.br>
- [Eos Xavier](https://github.com/theycelz) - <eos.xavier@ufms.br>
- [Guilherme Bispo Cupertino](https://github.com/GuilhermeCupertino) - <guilherme.cupertino@ufms.br>
- [Lucas de Freitas Santos Pinheiro](https://github.com/Lucasmstr) - <lucas.pinheiro@ufms.br>

---

## Licença

Este projeto está licenciado sob a **BSD 3-Clause License**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.
