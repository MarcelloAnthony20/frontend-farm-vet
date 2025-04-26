describe('I002 - Testar adição de item com o campo “codigo_catmat” nulo', () => {
  it('Não permite cadastro com campo Código CATMAT em branco', () => {
    cy.visit('/inventario/adicionar');
    // Preenche campos obrigatórios, exceto o CATMAT
    cy.contains('label', 'Nome do item').parent().find('input').type('Item Sem CATMAT', { force: true });
    cy.contains('label', 'Definir Estoque Mínimo').parent().find('input').type('5');
    cy.contains('label', 'Unidade').parent().find('input').click({ force: true });
    cy.get('.v-list-item').contains('CX 3.00 UN').click();
    cy.contains('label', 'Código CATMAT').parent().find('input').type('NULL');
    cy.contains('label', 'Grupo').parent().find('div').eq(0).click();
    cy.contains('Medicamento veterinário').click();
    cy.contains('label', 'Remédio Controlado').parent().find('input').check({ force: true });
    cy.contains('label', 'Descrição Completa').parent().find('textarea').type('Descrição completa teste');
    cy.contains('label', 'Descrição Complementar').parent().find('textarea').type('Complementar');
    cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea').type('Regulamentação X');
    cy.contains('label', 'Observação').parent().find('textarea').type('Observações X');
    // Submete o formulário
    cy.get('button[type="submit"]').click();
    // Verifica que a mensagem de sucesso **NÃO aparece**
    cy.contains('Item adicionado com sucesso!').should('not.exist');
    // Verifica que está ainda na mesma tela (não redirecionou)
    cy.url().should('include', '/inventario/adicionar');
  });
});
