describe('Testes de Formulário', () => {
    it('Preenche e submete o formulário com limite de caracteres nos campos', () => {
      cy.visit('/item/adicionar');
      cy.contains('label', 'Nome do item').parent().find('input').type('medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg', { force: true });
      cy.contains('label', 'Definir Estoque Mínimo').parent().find('input').type('10543635473456754634643534');
      cy.contains('label', 'Unidade').parent().find('input').type('medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg');
      cy.contains('label', 'Código CATMAT').parent().find('input').type('12345765753646343463');
        
        // selecao do grupo
      cy.contains('label', 'Grupo').parent().find('div').eq(0).click();

      cy.contains('Medicamento veterinário').click();

      cy.contains('label', 'Remédio Controlado').parent().find('input').check();

      cy.contains('label', 'Descrição Completa').parent().find('textarea').type('Descrição completa do Medicamento X medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg');
      cy.contains('label', 'Descrição Complementar').parent().find('textarea').type('Descrição complementar do Medicamento X medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg');
      cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea').type('Legislação específica para Medicamento X medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg');
      cy.contains('label', 'Observação').parent().find('textarea').type('Observação sobre o Medicamento X medicamento asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsgffasdghgrthjertyhfdfhergddewfewfewgtrdsfsdfsdfgsgsdgsdgsd asdasdçlsadkasçjsddçasjdaçsdjaspofjsapgshgispghfdgioahfgihgfsdfdsg');

        //submissao
      cy.get('button[type="submit"]').click();
    
      cy.contains('Item adicionado com sucesso!').should('not.exist');




    });
});