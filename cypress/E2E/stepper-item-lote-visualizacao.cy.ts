describe('Visualização de Lotes de um Item', () => {
  beforeEach(() => {
    Cypress.config('defaultCommandTimeout', 10000);

    // Intercepta as chamadas de backend
    cy.intercept('GET', '/item/buscar/**').as('buscaItens');
    cy.intercept('GET', '/lote/item/*').as('buscaLotes');

    // Visita a página e aguarda tabela de itens carregar
    cy.visit('/inventario');
    cy.wait('@buscaItens');
  });

  it('deve carregar lista de itens, abrir stepper e exibir detalhe de lote', () => {
    // Dá um pequeno delay para a UI estabilizar
    cy.wait(500);

    cy.get<HTMLTableRowElement>('table tbody tr')
      .should('have.length.at.least', 1);

    // Clica no ícone “olho” do primeiro item da lista de itens
    cy.get<HTMLTableRowElement>('table tbody tr').first().within(() => {
      cy.get('i.mdi-eye').first()
        .should('be.visible')
        .click({ force: true });
    });

    cy.get('.v-dialog')
      .should('exist')
      .and('be.visible');
    cy.get('.mdi-numeric-1-circle')
      .should('be.visible');

    cy.wait(300);
    cy.get<HTMLButtonElement>('button').contains('Próximo').click({ force: true });
    cy.wait('@buscaLotes');
    cy.get('.v-progress-circular').should('not.exist');
    cy.get('.mdi-numeric-2-circle').should('be.visible');

    // Dentro do modal, seleciona a tabela de lotes e clica no “olho” da primeira linha
    cy.get('.v-dialog').within(() => {
      cy.wait(300);
      // Se só houver uma tabela dentro do diálogo, use eq(0); se houver duas, eq(1)
      cy.get('table').eq(0).within(() => {
        cy.get<HTMLTableRowElement>('tbody tr').first().within(() => {
          cy.get('i.mdi-eye')
            .should('be.visible')
            .click({ force: true });
        });
      });
    });

    // Verifica que o modal de detalhe de lote abriu
    cy.get('.v-dialog')
      .should('exist')
      .and('be.visible');

    // Valida todos os campos dentro de .v-card-text
    cy.get('.v-card-text')
      .should('be.visible')
      .each(() => {
        cy.contains(/data de vencimento/i).should('exist');
        cy.contains(/data de recebimento/i).should('exist');
        cy.contains(/quantidade/i).should('exist');
        cy.contains(/valor unitário/i).should('exist');
        cy.contains(/valor total/i).should('exist');
        cy.contains(/fornecedor/i).should('exist');
        cy.contains(/descrição completa/i).should('exist');
        cy.contains(/via de compra/i).should('exist');
        cy.contains(/documento de origem/i).should('exist');
        cy.contains(/observação/i).should('exist');
      });

  });
});
