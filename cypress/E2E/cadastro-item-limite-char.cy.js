describe('Testes de Formulário', () => {
    it('Preenche e submete o formulário com sucesso', () => {
      cy.visit('/fornecedor');
    
      cy.get('button') 
      .contains('Adicionar Fornecedor')
      .click()
      
      cy.contains('label', 'Nome do Fornecedor').parent().find('input').type('dfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsafdsfsdfsdfdsfdsfdgdsdfsafdsadsfasfgafasfsfsafasfdsfdsfsdagdsfhgfjghjhgjhggjhggd');
      cy.contains('label', 'Telefone').parent().find('input').type('6787843267');
      //cy.get('input[label="Telefone"]').type('(11) 98765-4321')

   
      //cy.get('input[label="E-mail"]').type('fornecedor@teste.com')
      cy.contains('label', 'E-mail').parent().find('input').type('teste2@gmail.com');
   
      //cy.get('input[label="CNPJ"]').type('12.345.678/0001-90')
      cy.contains('label', 'CNPJ').parent().find('input').type('61.338.956/0001-92');     
  
      cy.get('button').contains('Salvar').click()

    
      cy.contains('Erro ao adicionar o fornecedor.').should('be.visible');
      
    });
  });