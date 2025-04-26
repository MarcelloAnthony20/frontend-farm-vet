// cypress/e2e/fornecedores/fornecedor-dados-invalido.cy.js

describe('Validação de dados inválidos no cadastro de Fornecedor', () => {
  // 1) Dados de teste específicos para este cenário
  const INVALID_DATA = {
    nome: 'Vinicius alencar Rodrigues Cezar Patricio',
    telefone: '653243',
    email: 'emailinvalido.com',
    cnpj: '12/0001-95'
  };
  // 2) Page-object simplificado para os campos e botões
  const form = {
    abrirDialog: () => cy.contains('button', 'Adicionar Fornecedor'),
    campoNome: ()    => cy.contains('label', 'Nome do Fornecedor').parent().find('input'),
    campoTelefone: ()=> cy.contains('label', 'Telefone').parent().find('input'),
    campoEmail: ()   => cy.contains('label', 'E-mail').parent().find('input'),
    campoCNPJ: ()    => cy.contains('label', 'CNPJ').parent().find('input'),
    botaoSalvar: ()  => cy.contains('button', 'Salvar'),
    alertaErro: ()   => cy.get('.v-messages__message') // ou seletor específico do seu framework
  };
  // 3) Antes de cada teste: visitar a página e abrir o modal
  beforeEach(() => {
    cy.visit('/fornecedores');
    form.abrirDialog().click();
  });
  // 4) Helper para preencher o formulário
  function preencherComDados(dados) {
    form.campoNome().clear().type(dados.nome);
    form.campoTelefone().clear().type(dados.telefone);
    form.campoEmail().clear().type(dados.email);
    form.campoCNPJ().clear().type(dados.cnpj);
  }
  it('Deve bloquear submissão com CNPJ, telefone e e-mail inválidos', () => {
    preencherComDados(INVALID_DATA);
    form.botaoSalvar().click();
    // Verifica que não houve mensagem de sucesso
    cy.contains('Fornecedor adicionado com sucesso!').should('not.exist');
    // Opcional: verificar mensagens de erro específicas ao lado de cada campo
    form.alertaErro().should('have.length.at.least', 1);
    form.alertaErro().should('contain.text', 'inválido');
  });
});
