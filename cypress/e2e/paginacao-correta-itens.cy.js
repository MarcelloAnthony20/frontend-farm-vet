describe('Exibir a primeira pagina com 10 itens', () => {
    beforeEach(() => {
      cy.visit('/item');
    });
  
    it('uma vez tendo pelo menos mais de 10 itens, deve retornar os primeiros 10 na primeira pagina', () => {
      
      cy.get('.v-data-table').should('exist');
      cy.get('.v-data-table tbody tr').should('have.length', 10); // confirma se há 10 itens exibidos por página
    });
  });
  