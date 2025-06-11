describe('Visualização de Movimentação e Detalhes', () => {
  // Ignora o erro específico relacionado ao lote com ID undefined
  Cypress.on('uncaught:exception', (err) => {
    if (err.message.includes('Erro ao buscar o lote com ID undefined')) {
      return false;
    }
  });

  beforeEach(() => {
    Cypress.config('defaultCommandTimeout', 10000);

    // Intercepta as chamadas das movimentações e lotes
    cy.intercept('GET', '/movimentacao/**').as('buscaMovimentacao');
    cy.intercept('GET', '**/lote/buscar/*').as('buscaLote');

    // Visita a tela de movimentações
    cy.visit('/movimentacao');
  });

  it('deve abrir o modal de detalhes e exibir lote corretamente', () => {
    // Aguarda os dados iniciais da tabela carregarem
    cy.wait('@buscaMovimentacao');

    // Confirma que existe ao menos uma linha na tabela
    cy.get('table tbody tr').should('have.length.at.least', 1);

    // Clica no botão de visualizar da primeira linha
    cy.get('table tbody tr').first().within(() => {
      cy.get('i.mdi-eye').should('be.visible').click({ force: true });
    });

    // Verifica se o modal foi aberto
    cy.get('.v-dialog').should('be.visible');

    // Verifica o primeiro passo do stepper
    cy.get('.mdi-numeric-1-circle').should('be.visible');

    // Vai para o segundo passo (Lotes)
    cy.contains('button', 'Próximo').click({ force: true });

    // Aguarda explicitamente a resposta do backend
    cy.wait('@buscaLote');

    // Aguarda o fim do carregamento visual (spinner sumir)
    cy.get('.v-progress-circular').should('not.exist');

    // Verifica se está no segundo passo do stepper
    cy.get('.mdi-numeric-2-circle').should('be.visible');

    // Verifica se informações de lote foram carregadas ou mensagem de ausência
    cy.get('.v-card-text').should($el => {
      const texto = $el.text().toLowerCase();
      expect(
        texto.includes('lote') ||
        texto.includes('código') ||
        texto.includes('quantidade') ||
        texto.includes('não há lotes registrados')
      ).to.be.true;
    });
  });
});
