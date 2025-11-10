# <p align="center">FarmVet - Sistema de Gerenciamento Farmacêutico Veterinário </p>

<p align="center">
  <img src="src/assets/README/Logo1-NES.png" height="175px" />
  <img src="src/assets/README/farmevet-logo.png" height="175px" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/frontend-Vue.js%203-4FC08D" />
  <img src="https://img.shields.io/badge/backend-CakePHP%205-red" />
  <img src="https://img.shields.io/badge/database-PostgreSQL-blue" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
</p>

A Farmácia do Hospital Veterinário realiza a gestão dos produtos farmacêuticos e hospitalares necessários para as atividades clínicas e acadêmicas do Hospital Veterinário, Fazenda Escola e laboratórios da Faculdade de Medicina Veterinária e Zootecnia da UFMS. Essa gestão inclui as atividades de: planejamento e previsão de consumo, solicitações de compra, pareceres técnicos, recebimento, armazenamento, controle de estoque, distribuição e dispensação.

## Estrutura do Documento

- [Funcionalidades](#funcionalidades)
- [Requisitos](#requisitos)
- [Instalação](#instalação--implantação)
- [🐳 Docker](#-docker)
- [Git Hooks](#git-hooks)
- [Autores](#autores)

## Estrutura do Código

```bash
.
├── .browserslistrc
├── .editorconfig
├── .eslintrc.js
├── .gitignore
├── components.d.ts
├── cypress.config.ts
├── estrutura.txt
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.cypress.json
├── typed-router.d.ts
├── vite.config.mts
│
├── cypress
│   ├── downloads
│   │   └── downloads.htm
│   ├── E2E
│   │   ├── fornecedores
│   │   │   ├── cadastro-dadosJaCadastradosF010.cy.ts
│   │   │   ├── cadastro-fornecedor-campos-ausentesF005.cy.ts
│   │   │   ├── cadastro-fornecedorF001.cy.ts
│   │   │   ├── editar-fornecedor.cy.ts
│   │   │   ├── excluir-fornecedor.cy.ts
│   │   │   ├── fornecedo-dados-invalido.cy.ts
│   │   │   ├── fornecedor-dados-invalidosF008.cy.ts
│   │   │   ├── fornecedor-metodo-invalidoF006.cy.ts
│   │   │   ├── fornecedor-sem-campos-obrF002.cy.ts
│   │   │   ├── fornecedor-submissao-sem-campos-obrigatoriosF007.cy.ts
│   │   │   └── pesquisa-fornecedorF009.cy.ts
│   │   ├── inventario
│   │   │   ├── cadastro-catmat-existenteI005.cy.ts
│   │   │   ├── cadastro-item-campos-obrI001.cy.ts
│   │   │   ├── cadastro-item-corretamenteI003.cy.ts
│   │   │   ├── cadastro-item-limite-charI004.cy.ts
│   │   │   ├── catmat_nuloI002.cy.ts
│   │   │   ├── dashbord-total-itens-valor.cy.ts
│   │   │   ├── editar-itemI007.cy.ts
│   │   │   ├── paginacao-correta-itens.cy.ts
│   │   │   ├── requisicao-paginacao.cy.ts
│   │   │   ├── soft-delete-item.cy.ts
│   │   │   └── validacao-catmat-9digI009.cy.ts
│   │   ├── movimentacao
│   │   │   ├── movimentacoes.cy.ts
│   │   │   └── stepper-movimentacao-visualizacao.cy.ts
│   │   ├── relatorios
│   │   │   ├── posicao-estoque.cy.ts
│   │   │   └── Relatorio-de-saida.cy.ts
│   │   └── setor
│   │       ├── setor.cy.ts
│   │       └── testando.ts
│   ├── fixtures
│   │   └── example.json
│   └── support
│       ├── commands.ts
│       └── e2e.ts
│
├── public
│   └── favicon.ico
│
├── src
│   ├── App.vue
│   ├── main.ts
│   ├── vite-env.d.ts
│   ├── assets
│   │   ├── icons/              # Ícones SVG e PNG
│   │   │   ├── engrenagem.svg
│   │   │   ├── filter.svg
│   │   │   ├── icon_pdf.png
│   │   │   ├── icon_planilha.png
│   │   │   ├── reativar.svg
│   │   │   └── setores.svg
│   │   ├── images/             # Imagens gerais
│   │   │   ├── backgroundLeftBar.png
│   │   │   └── rodape.png
│   │   └── logos/              # Logos e branding
│   │       ├── farmevet-logo.png
│   │       ├── Logo1-NES.png
│   │       ├── logo-agetic.png
│   │       ├── logo-ufms.png
│   │       ├── logo.png
│   │       ├── logo.svg
│   │       └── ufms_logo_negativo_rgb.png
│   ├── components
│   │   ├── dialogs
│   │   │   ├── MovementDetails.vue
│   │   │   └── MovementHelper.vue
│   │   └── forms
│   │       ├── ItemForm.vue
│   │       ├── ItemLoteViewer.vue
│   │       ├── ItemStepper.vue
│   │       ├── ItemViewer.vue
│   │       ├── MovimentacaoLoteViewer.vue
│   │       ├── RegisterMovDue.vue
│   │       ├── RegisterMovIn.vue
│   │       ├── RegisterMovLoss.vue
│   │       ├── RegisterMovOut.vue
│   │       ├── SectorForm.vue
│   │       ├── SupplierForm.vue
│   │       ├── CancelBtn.vue
│   │       ├── Dashboard.vue
│   │       ├── HelloWorld.vue
│   │       ├── LeftBar.vue
│   │       └── LowStock.vue
│   ├── pages
│   │   ├── fornecedores
│   │   │   └── index.vue
│   │   ├── inventario
│   │   │   ├── adicionar
│   │   │   │   └── index.vue
│   │   │   └── editar
│   │   │       └── [id]
│   │   │           └── index.vue
│   │   ├── movimentacao
│   │   │   ├── adicionar
│   │   │   │   └── index.vue
│   │   │   └── index.vue
│   │   ├── relatorios
│   │   │   ├── entrada
│   │   │   │   └── index.vue
│   │   │   ├── estoque
│   │   │   │   └── index.vue
│   │   │   └── saida
│   │   │       └── index.vue
│   │   └── setores
│   │       └── index.vue
│   ├── plugins
│   │   ├── index.ts
│   │   ├── README.md
│   │   └── vuetify.ts
│   ├── router
│   │   └── index.ts
│   ├── services
│   │   ├── apiItem.ts
│   │   ├── apiLote.ts
│   │   ├── apiMov.ts
│   │   ├── apiMovement.ts
│   │   ├── apiRelatorio.ts
│   │   ├── apiSector.ts
│   │   └── apiSupplier.ts
│   └── styles
│       ├── README.md
│       └── settings.scss

```

## Funcionalidades

As seguintes funcionalodades foram implementadas na primeira iteração do sistema. As marcadas foram implementadas na última versão (e.g. branch [`release/1.2.1`](https://github.com/FarmVet-2024-2/FarmVet-Front/tree/release/1.2.1)).

- [ ] Cadastro de item de inventário
- [ ] Listagem de itens
- [x] Edição de itens
- [x] Alerta de estoque baixo
- [ ] Cadastro de fornecedor
- [x] Listagem de fornecedores
- [ ] Menu lateral
- [ ] Cadastro de lotes
- [ ] Cadastro de saída de itens
- [x] Listagem de movimentações
- [x] Listagem de setores

As seguintes funcionalodades estão implementadas no sistema ao final da segunda iteração. As marcadas foram implementadas na última versão (e.g. branch [`release/2.0.0`](https://github.com/FarmVet-UFMS/FarmVet-Front/tree/release/v2.0.0)).

- [x] Cadastro de item de inventário
- [x] Listagem de itens
- [x] Edição de itens
- [ ] Alerta de estoque baixo
- [x] Cadastro de fornecedor
- [x] Listagem de fornecedores
- [x] Menu lateral
- [x] Cadastro de lotes
- [x] Cadastro de saída de itens
- [x] Listagem de movimentações
- [x] Cadastro de Setores
- [x] Listagem de setores

## Requisitos

Esse sistema foi desenvolvido e amplamente testado am ambiente Windows. É necessário que o seguinte programa esteja instalado para o sistema funcionar.

- [Node.js](https://nodejs.org/pt) (versão 20.17 ou superior)

## Instalação / Implantação

Faça os comandos nessa sequência em um terminal na raiz do repositório.

```
npm i
npm run dev
```

O sistema estará funcionando na url http://localhost:3000/.

## 🐳 Docker

**Ambiente de desenvolvimento dockerizado** com hot-reload e comunicação automática com o backend.

### Quick Start

```bash
# 1. Primeiro, suba o backend (cria a rede farmvet)
cd ../backend && docker compose -f .docker/docker-compose.yml up -d

# 2. Depois, suba o frontend
docker compose -f .docker/docker-compose.yml up

# 3. Acessar
# Frontend: http://localhost:3000
# Backend: http://localhost:8000

# 4. Ver portas ativas
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

### Funcionalidades

- ✅ **Hot-reload**: Mudanças no código recompilam automaticamente
- ✅ **Rede interna**: Conecta automaticamente no backend via `http://backend:8000`
- ✅ **Desenvolvimento**: Vite dev server otimizado para performance
- ✅ **Isolado**: Dependências e ambiente completamente isolados

### Documentação completa

📖 **[Ver guia completo em .docker/DOCKER.md](.docker/DOCKER.md)**

Inclui: comandos úteis, troubleshooting, comunicação com backend e Windows.

## Git Hooks

Este projeto utiliza [Lefthook](https://github.com/evilmartians/lefthook) para validação automática de commits e branches. Os hooks são instalados automaticamente durante `npm install`.

**Comandos úteis:**

```bash
npm run hooks:reinstall  # Reinstalar após mudanças no lefthook.yml
npm run hooks:install    # Instalar hooks
npm run hooks:uninstall  # Remover hooks
```

## Autores

Esse sistema foi proposto por Elza Domingues e Mayara Rodrigues.

E foi orientado durante a primeira iteração pela professora [Maria Istela Cagnin Machado](https://github.com/istela) e contou com a seguinte equipe:

- [Alice Strassburger Araújo Filippi](https://github.com/alice-strass) (alice.s@ufms.br)
- [Enzo Haruo França Okita](https://github.com/enzookita) (enzo.okita@ufms.br)
- [Felipe Corrêa Rocha](https://github.com/FelipeRochaTI) (felipe_rocha@ufms.br)
- [Jorge Luis Freitas Costa](https://github.com/myrdiaclonix) (freitas.costa@ufms.br)
- [Kelvisck Aureliano Cabral](https://github.com/Kelvisck) (kelvisck.cabral@ufms.br)

E foi orientado durante a segunda iteração pelo professor [Hudson Silva Borges](https://github.com/hsborges) e contou com a seguinte equipe:

- [Pedro Henrique Weber Carvalhaes](https://github.com/PedroWC) (henrique.carvalhaes@ufms.br)
- [Wagner Rodrigues da Silva](https://github.com/WagnerRdeV) (wagner_r@ufms.br)
- [Lucas Ulbrecht Patrizi](https://github.com/LucasUlbrecht) (l_ulbrecht@ufms.br)
- [Felipe Franco Pellissari](https://github.com/FeliPellissari) (felipe.pellissari@ufms.br)
- [Lucas César Ken Hakoma](https://github.com/Lucashokama) (lucas.hokama@ufms.br)
- [Vinicius Feitosa Gonçalves](https://github.com/viniEng) (goncalves.feitosa@ufms.br)
