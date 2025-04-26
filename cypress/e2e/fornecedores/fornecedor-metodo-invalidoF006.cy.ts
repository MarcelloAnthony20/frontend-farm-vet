// cypress/e2e/fornecedores/fornecedor-metodo-invalido.cy.js
describe('F006 – Testar adição com método de solicitação inválido', () => {
  it('Deve recusar GET em /fornecedores/add com 405 ou 404', () => {
    cy.request({
      method: 'GET',
      url: '/fornecedores/add',
      failOnStatusCode: false
    })
      .its('status')
      .should('be.oneOf', [404, 405])
  })
})
