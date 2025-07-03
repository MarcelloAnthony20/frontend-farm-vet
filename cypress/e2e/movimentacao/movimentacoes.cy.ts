// cypress/e2e/movimentacao/movimentacao.spec.js

describe('M001 - cadastro completo de movimentação de Entrada', () => {
  const TEST_DATA = {
    itemName: 'wagner',          // nome do item a escolher no autocomplete
    loteNumber: '100',
    loteQuantity: '100'
  };

  beforeEach(() => {
    cy.visit('/movimentacao/adicionar');
  });

  it('deve cadastrar uma movimentação de Entrada com sucesso', () => {
    // 1) Seleciona tipo de movimentação: Entrada
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Entrada').click();

    // 2) Seleciona sub‑tipo de Entrada (Compra)
    cy.contains('label', 'Tipo de Entrada')
      .parent()
      .find('div.v-select__selection')
      .click({ force: true });
    cy.get('.v-list-item').contains('Compra').click();

    // 3) Preenche o autocomplete de Fornecedor
    cy.contains('label', 'Fornecedor')
      .parent()
      .find('input')
      .click({ force: true });
    cy.wait(500);
    cy.get('.v-list-item').contains('Moacir Francisco').click();

    // 4) Preenche os demais campos de Entrada
    cy.contains('label', 'Via de Compra')
      .parent()
      .find('input')
      .type('Online');
    cy.contains('label', 'Documento de Origem')
      .parent()
      .find('input')
      .type('DOC123');

    // 5) Preenche dados do lote
    cy.get('h4').contains('Lote 1').should('be.visible');

    // >> Nome do Item (autocomplete) <<
    cy.contains('label', 'Nome do Item')
      .parent()
      .find('input')
      .click({ force: true });
    cy.wait(500);
    cy.get('.v-list-item').contains(TEST_DATA.itemName).click();

    // Número do Lote
    cy.contains('label', 'Número do Lote')
      .parent()
      .find('input')
      .type(TEST_DATA.loteNumber);

    // Datas
    cy.contains('label', 'Data de Vencimento')
      .parent()
      .find('input')
      .type('2025-12-31');
    cy.contains('label', 'Data de Recebimento')
      .parent()
      .find('input')
      .type('2024-01-01');

    // Quantidade e Valor
    cy.contains('label', 'Quantidade')
      .parent()
      .find('input')
      .type(TEST_DATA.loteQuantity);
    cy.contains('label', 'Valor Total')
      .parent()
      .find('input')
      .type('500');

    // 6) Adiciona o lote e salva movimentação
    //cy.contains('button', 'Adicionar Lote').click();
    cy.contains('button', 'Salvar').click();

    // 7) Verifica mensagem de sucesso
    cy.get('.v-snackbar')                        // ou o seletor exato do seu toast
      .should('contain.text', 'Movimentação salva com sucesso');

  });
});
