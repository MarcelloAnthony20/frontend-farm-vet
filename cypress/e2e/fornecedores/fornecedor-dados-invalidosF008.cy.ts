describe('F008 – Preencher e submeter formulário com dados inválidos', () => {
  const INVALID = {
    nome:     '##@@!!',
    telefone: '123',
    email:    'sem-arroba.com',
    cnpj:     '1234.567/0001-AB'
  }
  const form = {
    abrirDialog:     () => cy.contains('button', 'Adicionar Fornecedor'),
    campoNome:       () => cy.contains('label', 'Nome do Fornecedor').parent().find('input'),
    campoTelefone:   () => cy.contains('label', /Telefone/).parent().find('input'),
    campoEmail:      () => cy.contains('label', /E-mail/).parent().find('input'),
    campoCNPJ:       () => cy.contains('label', 'CNPJ').parent().find('input'),
    botaoSalvar:     () => cy.contains('button', 'Salvar'),
    mensagemSucesso: () => cy.contains('Fornecedor adicionado com sucesso!'),
    alertasErro:     () => cy.get('.v-messages__message')
  }
  beforeEach(() => {
    cy.visit('/fornecedores')
    form.abrirDialog().click()
  })
  it('Não submete com dados inválidos em todos os campos', () => {
    form.campoNome().type(INVALID.nome)
    form.campoTelefone().type(INVALID.telefone)
    form.campoEmail().type(INVALID.email)
    form.campoCNPJ().type(INVALID.cnpj)
    form.botaoSalvar().click()
    // não deve aparecer sucesso
    form.mensagemSucesso().should('not.exist')
    // deve ter pelo menos 3 alertas de erro (telefone, email e CNPJ inválidos)
    // nome com caracteres especiais é permitido
    form.alertasErro().should('have.length.at.least', 3)
      .each(($el) => {
        cy.wrap($el)
          .invoke('text')
          .should('match', /inválido|formato/)
      })
  })
})
