describe('Testando a Paginação', () => {
    beforeEach(() => {
      cy.visit('/item'); 
    });
  
    it('Deve navegar até a 7ª página da tabela', () => {
      cy.get('.v-data-table', { timeout: 10000 }).should('exist');
  
      cy.get('button[aria-label="Next page"]', { timeout: 10000 })
        .should('exist')
        .and('be.visible');
  
      for (let i = 0; i < 6; i++) {
        cy.get('button[aria-label="Next page"]').click();
        cy.wait(2000); 
      }
  
      cy.get('.v-data-table').should('exist'); 
      
    });
  });
  