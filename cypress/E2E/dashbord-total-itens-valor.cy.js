describe('Testa valores do inventário', () => {
    beforeEach(() => {
      cy.visit('/');
    });
  
    it('Verifica a quantidade total de itens', () => {
      cy.get('#all-items-count') 
        .should('have.text', '210'); 
    });
  
    it('Verifica o valor total do inventário', () => {
      cy.get('#total-inventory-value') 
        .should('contain.text', 'R$ 465150'); 
    });
  });
  