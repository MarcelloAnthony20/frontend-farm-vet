// cypress/e2e/inventario/cadastro-catmat-existente.cy.js

describe('F005 – Testar adição de item com código CATMAT já existente', () => {
  const ITEM = {
    nome: 'Medicamento X',
    minEstoque: '10',
    unidade: 'AM 2.50 ML',
    codigo: '9321',
    grupo: 'Material',
    remControlado: true,
    descricaoCompleta: 'Descrição completa do Medicamento X',
    descricaoComplementar: 'Descrição complementar do Medicamento X',
    legislacao: 'Legislação específica para Medicamento X',
    observacao: 'Observação sobre o Medicamento X'
  };

  const form = {
    abrirPagina:    () => cy.visit('/inventario/adicionar'),
    campoInput:    label => cy.contains('label', label).parent().find('input'),
    campoTextarea: label => cy.contains('label', label).parent().find('textarea'),
    marcarCheckbox: label => cy.contains('label', label).parent().find('input[type="checkbox"]'),
    botaoSalvar:   () => cy.get('button[type="submit"]'),
    mensagemErro:  texto => cy.contains(texto)
  };

  beforeEach(() => {
    form.abrirPagina();
  });

  it('Não deve permitir cadastro quando o código CATMAT já existe', () => {
    // Nome e estoque mínimo
    form.campoInput('Nome do item').clear().type(ITEM.nome);
    form.campoInput('Definir Estoque Mínimo').clear().type(ITEM.minEstoque);

    // Unidade via digitação e seleção
    form.campoInput('Unidade').clear().type(ITEM.unidade);
    cy.contains('div[role="option"]', ITEM.unidade)
      .should('be.visible')
      .click({ force: true });

    // Código CATMAT
    form.campoInput('Código CATMAT').clear().type(ITEM.codigo);

    // Seleciona o Grupo clicando no ícone de dropdown
    cy.contains('label', 'Grupo')
      .parent()
      .find('i')
      .click({ force: true });

    // Seleciona opção de Grupo
    cy.contains('div[role="option"]', ITEM.grupo)
      .should('be.visible')
      .click({ force: true });

    // Remédio Controlado
    if (ITEM.remControlado) {
      form.marcarCheckbox('Remédio Controlado').check({ force: true });
    }

    // Textareas
    form.campoTextarea('Descrição Completa').clear().type(ITEM.descricaoCompleta);
    form.campoTextarea('Descrição Complementar').clear().type(ITEM.descricaoComplementar);
    form.campoTextarea('Legislação/Regulamentação').clear().type(ITEM.legislacao);
    form.campoTextarea('Observação').clear().type(ITEM.observacao);

    // Submissão
    form.botaoSalvar().click();

    // Validação de erro de CATMAT existente
    form.mensagemErro('O código catmat já existe.').should('be.visible');
  });
});
