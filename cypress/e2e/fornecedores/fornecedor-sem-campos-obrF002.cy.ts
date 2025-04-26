
describe('F002 - Validação de obrigatoriedade de campos no cadastro de Fornecedor', () => {
  // 1) Dados parciais: só telefone e e-mail
  const PARTIAL_DATA = {
    telefone: '6587843243',
    email: 'felipop@gmail.com'
  }
  // 2) Page-object simplificado
  const form = {
    abrirDialog: () => cy.contains('button', 'Adicionar Fornecedor'),
    campoTelefone: () => cy.contains('label', 'Telefone').parent().find('input'),
    campoEmail: () => cy.contains('label', 'E-mail').parent().find('input'),
    botaoSalvar: () => cy.contains('button', 'Salvar'),
    feedbackSucesso: () => cy.contains('Fornecedor adicionado com sucesso!')
  }
  // 3) antes de cada cenário: navega e abre o modal
  beforeEach(() => {
    cy.visit('/fornecedores')
    form.abrirDialog().click()
  })
  // 4) helper para preencher apenas telefone e e-mails
  function preencherParcial({ telefone, email }) {
    form.campoTelefone().clear().type(telefone)
    form.campoEmail().clear().type(email)
  }
  it('Não deve submeter o formulário quando faltam campos obrigatórios', () => {
    preencherParcial(PARTIAL_DATA)
    form.botaoSalvar().click()
    // não deve aparecer a mensagem de sucesso
    form.feedbackSucesso().should('not.exist')
  })
})
