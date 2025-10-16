describe('Desativar Fornecedor', () => {
  beforeEach(() => {
    cy.visit('/fornecedores');
  });

  it('deve desativar o último fornecedor da lista', () => {
    // Aguarda a tabela carregar e pega a última linha
    cy.get('tbody tr').last().within(() => {
      // Clica no botão de engrenagem (ações)
      cy.get('.gear-btn').click();
    });

    // Clica na opção "Desativar" no menu
    cy.contains('Desativar').click();

    // Verifica que o dialog de confirmação apareceu
    cy.contains('Desativar Fornecedor').should('be.visible');
    cy.contains('Tem certeza que deseja desativar o Fornecedor selecionado?').should('be.visible');

    // Clica no botão DESATIVAR
    cy.contains('button', 'DESATIVAR').click();

    // Verifica a mensagem de sucesso
    cy.contains('Fornecedor desativado com sucesso!').should('be.visible');
  });

  it('deve cancelar a desativação do fornecedor', () => {
    // Aguarda a tabela carregar e pega a última linha
    cy.get('tbody tr').last().within(() => {
      // Clica no botão de engrenagem (ações)
      cy.get('.gear-btn').click();
    });

    // Clica na opção "Desativar" no menu
    cy.contains('Desativar').click();

    // Verifica que o dialog de confirmação apareceu
    cy.contains('Desativar Fornecedor').should('be.visible');

    // Clica no botão CANCELAR
    cy.contains('button', 'CANCELAR').click();

    // Verifica que o dialog foi fechado
    cy.contains('Desativar Fornecedor').should('not.exist');
  });

  it('deve exibir o ícone de arquivo (archive) no menu de ações', () => {
    // Aguarda a tabela carregar e pega a primeira linha
    cy.get('tbody tr').first().within(() => {
      // Clica no botão de engrenagem (ações)
      cy.get('.gear-btn').click();
    });

    // Verifica que o ícone de arquivo está presente
    cy.get('.mdi-archive').should('be.visible');
    cy.contains('Desativar').should('be.visible');
  });
});