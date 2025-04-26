
//Obs: Para esse teste funcionar, os parametros dos dados devem ser compativeis com o teste
describe('Testa valores do inventário', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Verifica a quantidade total de itens', () => {
    cy.get('#all-items-count')
      .should('not.have.text', '1') // espera sair do valor inicial
      .should('have.text', '2');
  });

  it('Verifica o valor total do inventário', () => {
    cy.get('#total-inventory-value')
      .should('not.contain.text', 'Carregando') // espera sair do "Carregando..."
      .should('contain.text', 'R$ 1');
  });
});
