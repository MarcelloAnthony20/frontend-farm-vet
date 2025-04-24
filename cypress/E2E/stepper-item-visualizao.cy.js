describe('Visualização de Lotes de um Item', () => {
    beforeEach(() => {
      cy.visit('/inventario'); 
    });
  
    it('Deve carregar a lista de itens e permitir visualizar os lotes de um item', () => {
      
      cy.get('table').should('exist');
  
      cy.get('table tbody tr').should('have.length.at.least', 1);
  
      cy.get('tbody tr').first().within(() => {
        cy.get('.mdi-eye').should('be.visible').click({ force: true });
      });      
  
      cy.get('.v-dialog').should('be.visible');
      cy.get('.v-card-title').should('contain.text', '');
  
      cy.get('.mdi-numeric-1-circle').should('be.visible');

      cy.get('button').contains('Próximo').click();

      cy.get('.mdi-numeric-2-circle').should('be.visible');

      cy.get('.v-progress-circular', { timeout: 10000 }).should('not.exist');
  
      cy.get('table thead').then($thead => {
        if ($thead.length) {
          cy.get('table tbody tr').should('exist'); 
        } else {
          cy.contains('Não há lotes cadastrados para este item.').should('exist');
        }
      });
    });
  });
  