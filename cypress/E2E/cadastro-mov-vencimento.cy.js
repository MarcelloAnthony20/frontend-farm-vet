describe('Registrar Movimentação - Cypress Test', () => {
    beforeEach(() => {
        // Navega até a página onde o formulário está localizado
        cy.visit('/movimentacao/adicionar');
    });

    it('Deve selecionar "Vencimento" e preencher o formulário correspondente', () => {
        // Seleciona "Vencimento" no campo de tipo de movimentação
        cy.get('.v-input__control')
        .find('.v-field__input')
        .click();
  
      cy.get('div.v-list-item').contains('Vencimento').should('be.visible').click();

      cy.get('[data-cy="item-name-autocomplete"]').type('remedio de sarna');
  
      cy.wait(2000);
      cy.get('.v-list-item').contains('remedio de sarna', { timeout: 10000 }).should('be.visible').click();


      //cy.intercept('GET', '/lote/item/*').as('getLotes');
      //cy.wait('@getLotes');

      //cy.get('[data-cy="lote-number-autocomplete"]', { timeout: 10000 }).should('be.visible');
      //cy.get('[data-cy="lote-number-autocomplete"]').type('6661');

        // Preencher o campo de data de saída
        cy.get('[data-cy="data-saida-textfield"]').type('2024-11-15');

        // Preencher o campo de observação
        cy.get('[data-cy="observacao-textarea"]').type('Teste de observação');

        // Clicar no botão de salvar
        cy.get('[data-cy="btn-vencimento"]').click();

        // Verificar se o formulário foi enviado (substitua pela verificação que fizer sentido, como um redirecionamento ou mensagem de sucesso)
        cy.contains('Formulário enviado com sucesso').should('exist');
    });

    it('Deve exibir uma mensagem de erro se os campos obrigatórios não forem preenchidos', () => {
        // Clicar diretamente no botão de salvar sem preencher nada
        cy.get('[data-cy="btn-vencimento"]').click();

        // Verificar se a mensagem de erro aparece
        cy.contains('Este campo é obrigatório').should('exist');
    });
});
