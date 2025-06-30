describe('Excluir Fornecedor', () => {
  beforeEach(() => {
    cy.visit('/fornecedores');
  });

  it('deve excluir o último fornecedor da lista', () => {
    // Aguarda a tabela carregar e pega a última linha
    cy.get('tbody tr').last().within(() => {
      // Clica no botão de excluir (lixinho vermelho)
      cy.get('.mdi-delete').closest('button').click();
    });

    // Confirma o diálogo de confirmação do navegador
    cy.on('window:confirm', () => true);

    cy.contains('Fornecedor excluído com sucesso!').should('be.visible');
  });
});