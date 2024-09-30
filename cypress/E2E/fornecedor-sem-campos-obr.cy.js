describe('Testes de Formulário', () => {
    it('Preenche e submete o formulário sem os campos obrigatorios', () => {
      cy.visit('/fornecedor');
    
      cy.get('button') 
      .contains('Adicionar Fornecedor')
      .click()

   
      //cy.get('v-dialog').should('be.visible')          //verificação se visivel o dialogo

   
      //cy.get('input[label="Nome do Fornecedor"]').type('Fornecedor Teste')
      //cy.contains('label', 'Nome do Fornecedor').parent().find('input').type('teste fornecedror');
      cy.contains('label', 'Telefone').parent().find('input').type('6587843243');
      //cy.get('input[label="Telefone"]').type('(11) 98765-4321')

   
      //cy.get('input[label="E-mail"]').type('fornecedor@teste.com')
      //cy.contains('label', 'E-mail').parent().find('input').type('teste@gmail.com');
   
      //cy.get('input[label="CNPJ"]').type('12.345.678/0001-90')
      //cy.contains('label', 'CNPJ').parent().find('input').type('12.345.678/0001-95');     
  
      cy.get('button').contains('Salvar').click()

    
      cy.contains('Fornecedor adicionado com sucesso!').should('not.exist');
      
    });
  });