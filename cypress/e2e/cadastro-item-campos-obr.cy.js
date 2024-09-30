describe('Testes de Formulário', () => {
    it('Preenche e submete o formulário sem preencher os campos obrigatorios', () => {
      cy.visit('/item/adicionar');
    
      // Preenchendo o formulário
      
      //cy.contains('label', 'Nome do item').parent().find('input').invoke('show').should('be.visible').type('Medicamento X');
      //cy.contains('label', 'Nome do item').parent().find('input').type('Medicamento X', { force: true });
      //cy.contains('label', 'Definir Estoque Mínimo').parent().find('input').type('10');
      //cy.contains('label', 'Unidade').parent().find('input').type('caixa');
      //cy.contains('label', 'Código CATMAT').parent().find('input').type('12345');
      
      // seleciona o grupo
      //cy.contains('label', 'Grupo').parent().find('div').eq(0).click();
  
      //cy.contains('Medicamento veterinário').click();
  
      // marca o switch
      cy.contains('label', 'Remédio Controlado').parent().find('input').check(); 
  
      cy.contains('label', 'Descrição Completa').parent().find('textarea').type('Descrição completa do Medicamento X');
      cy.contains('label', 'Descrição Complementar').parent().find('textarea').type('Descrição complementar do Medicamento X');
      cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea').type('Legislação específica para Medicamento X');
      cy.contains('label', 'Observação').parent().find('textarea').type('Observação sobre o Medicamento X');
  
      // sumbmissao
      cy.get('button[type="submit"]').click();
    
      // nao vai ser permitido o envio do formulario

      cy.contains('Item adicionado com sucesso!').should('not.exist');

      
    });
  });
  