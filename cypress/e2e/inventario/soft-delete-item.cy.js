describe('Soft Delete no Inventário', () => {
    beforeEach(() => {
      cy.visit('/inventario');
      
      cy.get('table, .v-data-table', { timeout: 20000 }).should('be.visible');
      
      cy.get('tbody tr, [role="row"]', { timeout: 20000 }).should('have.length.gt', 0);
    });
  
    it('deve deletar um item com sucesso usando ícone MDI', () => {
      cy.get('tbody tr').first().as('itemToDelete');
      
      cy.get('@itemToDelete').within(() => {
        cy.get('.mdi-delete')
          .should('be.visible')
          .click({ force: true });
      });
      
      
      cy.get('tbody tr').should('not.contain', '@itemToDelete', { timeout: 10000 });
    });
  });