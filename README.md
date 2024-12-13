<h1 align="center">FarmVet - Sistema de Gerenciamento Farmacêutico Veterinário</h1>

A Farmácia do Hospital Veterinário realiza a gestão dos produtos farmacêuticos e hospitalares necessários para as atividades clínicas e acadêmicas do Hospital Veterinário, Fazenda Escola e laboratórios da Faculdade de Medicina Veterinária e Zootecnia da UFMS. Essa gestão inclui as atividades de: planejamento e previsão de consumo, solicitações de compra, pareceres técnicos, recebimento, armazenamento, controle de estoque, distribuição e dispensação.

## Estrutura do Documento

- [Funcionalidades](#funcionalidades)
- [Requisitos](#requisitos)
- [Instalação](#instalação--implantação)
- [Autores](#autores)
  
## Estrutura do Código
``` bash
+---cypress : Contém os testes funcionais E2E 
ª   +---downloads
ª   +---E2E
ª   +---fixtures
ª   +---support
+---public
+---src
    +---assets : Contém logos e imagens
    +---components : Contém os componentes reutilizáveis da aplicação, como dialogs, formulários, botões e menus.
    ª   +---dialogs
    ª   +---forms
    +---pages : Contém cada página acessível pelo menu lateral 
    ª   +---fornecedores
    ª   +---inventario
    ª   ª   +---adicionar
    ª   ª   +---editar
    ª   ª       +---[id]
    ª   +---movimentacao
    ª   ª   +---adicionar
    ª   +---relatorios
    ª   +---setores
    +---plugins
    +---router : Configuração para rotas automáticas
    +---services : Contém APIs de serviço
    +---styles
```
## Funcionalidades

As seguintes funcionalodades estão implementadas no sistema. As marcadas foram implementadas na última versão (e.g. branch [`release/1.2.1`](https://github.com/FarmVet-2024-2/FarmVet-Front/tree/release/1.2.1)).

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

## Requisitos

Esse sistema foi desenvolvido e amplamente testado am ambiente Windows. É necessário que o seguinte programa esteja instalado para o sistema funcionar.

* [Node.js](https://nodejs.org/pt) (versão 20.17 ou superior)

## Instalação / Implantação

Faça os comandos nessa sequência em um terminal na raiz do repositório.

```
npm i
npm run dev
```

O sistema estará funcionando na url http://localhost:3000/.

## Autores

Esse sistema foi desenvolvido pela seguinte equipe:

- [Alice Strassburger Araújo Filippi](https://github.com/alice-strass) (alice.s@ufms.br)
- [Enzo Haruo França Okita](https://github.com/enzookita) (enzo.okita@ufms.br)
- [Felipe Corrêa Rocha](https://github.com/FelipeRochaTI) (felipe_rocha@ufms.br)
- [Jorge Luis Freitas Costa](https://github.com/myrdiaclonix) (freitas.costa@ufms.br)
- [Kelvisck Aureliano Cabral](https://github.com/Kelvisck) (kelvisck.cabral@ufms.br)

Orientado pela professora [Maria Istela Cagnin Machado](https://github.com/istela) e proposto por Elza Domingues e Mayara Rodrigues.
