describe('Validação de criação de item', () => {
    beforeEach(() => {
      // Visita a página de criação de itens
      cy.visit('/inventario/adicionar');
    });
  
    it('Não deve permitir criar um item com o campo "descrição" vazio', () => {
      // Intercepta a requisição de criação de item
      cy.intercept('POST', '**/item/add').as('addItem');
  
      cy.get('[data-cy=nome]').type('Item de Teste');
      cy.get('[data-cy=estoque-minimo]').type('10');
      cy.get('[data-cy=unidade]').click().get('.v-list-item-title').contains('EMB 100.00 UN').click();
      cy.get('[data-cy=catmat]').type('123456');
      cy.get('[data-cy=grupo]').click().get('.v-list-item-title').contains('Material').click();
      cy.get('[data-cy=controlado]').click();
      cy.get('[data-cy=descricao-complementar]').type('Informações adicionais');
      cy.get('[data-cy=legislacao]').type('Nenhuma legislação específica');
      cy.get('[data-cy=observacao]').type('Observações do item');
      cy.get('[data-cy=salvar]').click();

      Cypress.on('uncaught:exception', (err, runnable) => {
        if (err.message.includes('O campo "descrição" não pode estar vazio')) {
          // Ignora esse erro específico
          return false;
        }
      });
      

      cy.wait(500); // espera só um pouco
      cy.get('@addItem.all').should('have.length', 0);

    });
  });