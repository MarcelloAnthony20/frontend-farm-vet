describe('Editar Fornecedor', () => {
  const nomeOriginal = 'Fornecedor Teste';
  const novoNome = 'Fornecedor Teste Editado';

  beforeEach(() => {
    cy.visit('/fornecedores'); // ajuste a URL conforme sua rota real
  });

  it('deve editar um fornecedor existente', () => {
    // Espera a tabela carregar e procura pelo fornecedor desejado
    cy.contains('td', nomeOriginal)
      .parent('tr')
      .within(() => {
        cy.get('.mdi-pencil-box').closest('button').click();
      });

    // Espera o modal abrir com o título correto
    cy.get('.v-card-title').should('contain', 'Editar Fornecedor');

    // Altera o nome do fornecedor
    cy.get('.v-text-field')
      .contains('Nome do Fornecedor')
      .parents('.v-text-field')
      .find('input')
      .clear()
      .type(novoNome);

    // Altera o telefone do fornecedor
    const novoTelefone = '(11) 99999-8888';
    cy.get('.v-text-field')
      .contains('Telefone')
      .parents('.v-text-field')
      .find('input')
      .clear()
      .type(novoTelefone);

    // Altera o e-mail do fornecedor
    const novoEmail = 'editado@email.com';
    cy.get('.v-text-field')
      .contains('E-mail')
      .parents('.v-text-field')
      .find('input')
      .clear()
      .type(novoEmail);

    // Clica em salvar
    cy.get('button').contains(/salvar/i).click();

    // Aguarda o snackbar aparecer e valida a mensagem
    cy.contains('Fornecedor atualizado com sucesso!').should('be.visible');

    // Aguarda recarregamento da lista
    cy.contains('td', novoNome).should('be.visible');
    cy.contains('td', novoTelefone).should('be.visible');
    cy.contains('td', novoEmail).should('be.visible');
  });
});
