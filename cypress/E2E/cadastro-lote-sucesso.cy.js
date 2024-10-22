describe('Formulário de Cadastro de Fornecedor', () => {
    beforeEach(() => {
      cy.visit('/movimentacao/adicionar'); // Ajuste para a rota correta
    });
  
    it('Deve enviar o formulário com sucesso', () => {
      cy.get('.v-input__control') 
        .find('.v-field__input') 
        .click(); 
  
      
      cy.get('div.v-list-item').contains('Entrada').click(); 
  
     
      cy.get('.v-autocomplete .v-input__control')
        .first() 
        .find('input')
        .type('benzetacil'); 

  
      
    });
  });
  