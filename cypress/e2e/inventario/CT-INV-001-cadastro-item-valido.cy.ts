/**
 * CT-INV-001: Cadastro de Item Válido
 * 
 * Requisito: RF-INV-01
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Cadastro de um novo item no inventário com todos os campos 
 * obrigatórios preenchidos com valores válidos
 */

describe('CT-INV-001: Cadastro de Item Válido', () => {
  const ITEM_VALIDO = {
    nome: 'Paracetamol 500mg',
    estoqueMinimo: '10',
    unidade: 'CX 50.00 UN',
    codigoCatmat: '123456',
    grupo: 'Medicamento humano',
    remedioControlado: false,
    descricaoCompleta: 'Caixa de Medicamento paracetamol com 50 unidades, comprimidos revestidos.',
    descricaoComplementar: 'Indicação: analgesia e antipiresia. Contraindicação: hipersensibilidade ao paracetamol.',
    legislacao: 'Portaria MS 344/1998 - Medicamento isento de prescrição.',
    observacao: 'Armazenar em temperatura ambiente (15-30°C), protegido da luz e umidade.'
  };

  beforeEach(() => {
    cy.visit('/inventario/adicionar');
  });

  it('Deve cadastrar um novo item com todos os campos válidos preenchidos', () => {
    // Preencher Nome do item
    cy.contains('label', 'Nome do item')
      .parent()
      .find('input')
      .type(ITEM_VALIDO.nome, { force: true });

    // Preencher Estoque Mínimo
    cy.contains('label', 'Definir Estoque Mínimo')
      .parent()
      .find('input')
      .type(ITEM_VALIDO.estoqueMinimo);

    // Selecionar Unidade
    cy.contains('label', 'Unidade')
      .parent()
      .find('input')
      .click({ force: true });
    cy.get('.v-list-item')
      .contains(ITEM_VALIDO.unidade)
      .click();

    // Preencher Código CATMAT
    cy.contains('label', 'Código CATMAT')
      .parent()
      .find('input')
      .type(ITEM_VALIDO.codigoCatmat);

    // Selecionar Grupo
    cy.contains('label', 'Grupo')
      .parent()
      .find('div')
      .eq(0)
      .click();
    cy.wait(500);
    cy.contains(ITEM_VALIDO.grupo)
      .should('be.visible')
      .click();

    // Verificar toggle Remédio Controlado (deve estar desligado)
    if (ITEM_VALIDO.remedioControlado) {
      cy.contains('label', 'Remédio Controlado')
        .parent()
        .find('input')
        .check({ force: true });
    }

    // Preencher Descrição Completa
    cy.contains('label', 'Descrição Completa')
      .parent()
      .find('textarea')
      .type(ITEM_VALIDO.descricaoCompleta);

    // Preencher Descrição Complementar
    cy.contains('label', 'Descrição Complementar')
      .parent()
      .find('textarea')
      .type(ITEM_VALIDO.descricaoComplementar);

    // Preencher Legislação/Regulamentação
    cy.contains('label', 'Legislação/Regulamentação')
      .parent()
      .find('textarea')
      .type(ITEM_VALIDO.legislacao);

    // Preencher Observação
    cy.contains('label', 'Observação')
      .parent()
      .find('textarea')
      .type(ITEM_VALIDO.observacao);

    // Clicar no botão Salvar
    cy.get('button[type="submit"]').click();

    // Verificar mensagem de sucesso
    cy.contains('Item adicionado com sucesso!')
      .should('be.visible');

    // Verificar redirecionamento para a lista de inventário
    cy.url().should('include', '/inventario');

    // Verificar se o item aparece na listagem
    cy.get('table').should('be.visible');
    cy.contains('td', ITEM_VALIDO.nome).should('exist');
  });
});
