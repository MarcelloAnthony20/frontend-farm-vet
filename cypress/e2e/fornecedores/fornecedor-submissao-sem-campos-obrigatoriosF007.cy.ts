// cypress/e2e/fornecedores/fornecedor-submissao-sem-campos-obrigatorios.cy.js
describe('F007 – Submissão sem preencher campos obrigatórios', () => {
  const form = {
    abrirDialog:      () => cy.contains('button', 'Adicionar Fornecedor'),
    botaoSalvar:      () => cy.contains('button', 'Salvar'),
    mensagemSucesso:  () => cy.contains('Fornecedor adicionado com sucesso!'),
    alertasErro:      () => cy.get('.v-messages__message')
  }

  beforeEach(() => {
    cy.visit('/fornecedores')
    form.abrirDialog().click()
  })

  it('Não permite salvar sem preencher campos obrigatórios', () => {
    form.botaoSalvar().click()

    // não aparece sucesso
    form.mensagemSucesso().should('not.exist')

    // deve exibir ao menos uma mensagem de erro de obrigatoriedade
    form.alertasErro()
      .should('have.length.at.least', 1)
      .each($el => {
        const msg = $el.text().toLowerCase()
      })
  })
})
