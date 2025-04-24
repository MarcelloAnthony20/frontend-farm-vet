describe('Testes de Formulário', () => {
    it('Preenche e submete o formulário com sucesso', () => {
      cy.visit('/inventario/adicionar');
    
      // Preenchendo o formulário
      
      //cy.contains('label', 'Nome do item').parent().find('input').invoke('show').should('be.visible').type('Medicamento X');
      cy.contains('label', 'Nome do item').parent().find('input').type('Medicamento X', { force: true });
      cy.contains('label', 'Definir Estoque Mínimo').parent().find('input').type('10');
      // Clica no campo de unidade (pode ser autocomplete ou select)
      cy.contains('label', 'Unidade').parent().find('input').click({ force: true }); // força o clique para abrir o dropdown

      // Aguarda a lista e seleciona a opção correta
      cy.get('.v-list-item').contains('CX 3.00 UN').click();
      cy.contains('label', 'Código CATMAT').parent().find('input').type('932199');
      
      // seleciona o grupo
      cy.contains('label', 'Grupo').parent().find('div').eq(0).click();
  
      cy.contains('Medicamento veterinário').click();
  
      // marca o switch
      cy.contains('label', 'Remédio Controlado').parent().find('input').check(); 
  
      cy.contains('label', 'Descrição Completa').parent().find('textarea').type('Descrição completa do Medicamento X');
      cy.contains('label', 'Descrição Complementar').parent().find('textarea').type('Descrição complementar do Medicamento X');
      cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea').type('Legislação específica para Medicamento X');
      cy.contains('label', 'Observação').parent().find('textarea').type('Observação sobre o Medicamento X');
  
      // sumbmissao
      cy.get('button[type="submit"]').click();
    
      // verifica se foi adicionado com sucesso
      cy.contains('Item adicionado com sucesso!').should('be.visible');

      cy.url().should('include', '/inventario');

      // Aguarda a lista carregar e verifica se o item está presente
      cy.get('table').should('be.visible');
      cy.contains('td', 'Medicamento X').should('exist');
    });
  });