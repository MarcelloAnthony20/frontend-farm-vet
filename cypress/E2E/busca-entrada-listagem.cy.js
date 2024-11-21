describe('Teste de Pesquisa com conteúdo', () => {
    it('Deve pesquisar "empresa490" e mostrar os resultados esperados', () => {
      cy.visit('/movimentacao');
      
      
      cy.get('[data-testid="select-type"]').click();
      cy.contains('.v-list-item-title', 'Entrada').click();
      cy.get('[data-testid="input-search"]').type('empresa38');
      cy.get('table tbody tr').should('have.length.greaterThan', 0);

      
      
      cy.wait(1000); 
      
      
      
    });
  });
  