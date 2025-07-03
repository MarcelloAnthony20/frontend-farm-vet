describe('F001 - Fluxo de Cadastro de Fornecedor', () => {
  // 1) Dados fixos de teste
  const TEST_DATA = {
    nome: 'Moacir Francisco',
    telefone: '67998435641',
    email: 'moacirff@gmail.com',
    cnpj: '75275713000167'
  };
  // 2) Page-object simplificado com todos os seletores do formulário para organizacao do codigo aplicado
  const form = {
    abrirDialog: () => cy.contains('button', 'Adicionar Fornecedor'),
    campoNome: () => cy.contains('label', 'Nome do Fornecedor').parent().find('input'),
    campoTelefone: () => cy.contains('label', 'Telefone').parent().find('input'),
    campoEmail: () => cy.contains('label', 'E-mail').parent().find('input'),
    campoCNPJ: () => cy.contains('label', 'CNPJ').parent().find('input'),
    botaoSalvar: () => cy.contains('button', 'Salvar'),
    mensagemSucesso: () => cy.contains('Fornecedor adicionado com sucesso!')
  };
  // 3) Antes de cada it: navega e abre o diálogo, assim ele consegue buscarr melhor
  beforeEach(() => {
    cy.visit('/fornecedores');

  });
  // 4) Função helper para preencher o formulário
  function preencherFornecedor({ nome, telefone, email, cnpj }) {
    form.campoNome().clear().type(nome);
    form.campoTelefone().clear().type(telefone);
    form.campoEmail().clear().type(email);
    form.campoCNPJ().clear().type(cnpj);
  }
  it('Deve preencher e submeter o formulário com sucesso', () => {
    form.abrirDialog().click();
    preencherFornecedor(TEST_DATA);

    form.botaoSalvar().click();
    form.mensagemSucesso().should('be.visible');
  });


  it('Deve verificar se o fornecedor foi listado', () => {

    cy.contains(TEST_DATA.nome).should('be.visible');
    cy.contains(TEST_DATA.telefone).should('be.visible');
    cy.contains(TEST_DATA.cnpj).should('be.visible');
    cy.contains(TEST_DATA.email).should('be.visible');


  });
});
