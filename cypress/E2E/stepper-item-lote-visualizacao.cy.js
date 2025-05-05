describe('Visualização de Lotes de um Item', () => {
    beforeEach(() => {
      cy.visit('/inventario');
    });
  
    it('Deve carregar a lista de itens e permitir visualizar os lotes de um item', () => {
      cy.get('table').should('exist');
      cy.get('table tbody tr').should('have.length.at.least', 1);
  
      // 👉 Clicar no botão de olho do primeiro item (baseado na ordem dos botões)
      cy.get('tbody tr').first().within(() => {
        cy.get('button').first().click({ force: true }); // primeiro botão é o olho
      });
  
      // Etapa 1: Verifica se modal abriu
      cy.get('.v-dialog').should('be.visible');
      cy.get('.mdi-numeric-1-circle').should('be.visible');
  
      // Vai para próxima etapa
      cy.get('button').contains('Próximo').click();
      cy.get('.mdi-numeric-2-circle').should('be.visible');
  
      // Espera carregamento
      cy.get('.v-progress-circular', { timeout: 10000 }).should('not.exist');
  
      cy.get('table thead').then($thead => {
        if ($thead.length) {
          cy.get('table tbody tr').should('exist');
  
          cy.get('tbody tr').first().within(() => {
            cy.get('button').first().click({ force: true });
          });
  
          cy.get('.v-dialog').should('be.visible');
  
          cy.get('.v-card-text').within(() => {
            cy.contains('Data de vencimento:', { timeout: 5000 }).should('exist');
            cy.contains('Data de recebimento:').should('exist');
            cy.contains('Quantidade:').should('exist');
            cy.contains('Valor unitário:').should('exist');
            cy.contains('Valor total:').should('exist');
            cy.contains('Fornecedor:').should('exist');
            cy.contains('Descrição Completa').should('exist');
            cy.contains('Via de compra:').should('exist');
            cy.contains('Documento de origem:').should('exist');
            cy.contains('Observação').should('exist');
          });
  
          cy.get('.mdi-close').click();
          cy.get('.v-dialog').should('not.exist');
        } else {
          cy.contains('Não há lotes cadastrados para este item.').should('exist');
        }
      });
    });
  });
  