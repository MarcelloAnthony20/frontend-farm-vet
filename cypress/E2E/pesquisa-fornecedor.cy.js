describe('Teste de Pesquisa com conteúdo', () => {
    it('Deve pesquisar "empresa490" e mostrar os resultados esperados', () => {
      cy.visit('/fornecedores');
      
      
      cy.get('#search-input').type('empresa490');
      
      
      cy.wait(1000); 
      
      
      cy.get('#supplier-table').should('exist');
      
      
      cy.get('tbody tr').contains('empresa490').should('exist');
    });
  });
  