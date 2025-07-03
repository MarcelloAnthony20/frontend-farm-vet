describe('F005 – Adição de Fornecedor com dados ausentes', () => {
  // 1) Apenas os campos obrigatórios: nome e CNPJ
  const PARTIAL_DATA = {
    nome: 'Coraline silva',
    cnpj: '23.010.942/0001-56'
  };
  // 2) Page-object simplificado
  const form = {
    abrirDialog: () => cy.contains('button', 'Adicionar Fornecedor'),
    campoNome: ()    => cy.contains('label', 'Nome do Fornecedor').parent().find('input'),
    campoCNPJ: ()    => cy.contains('label', 'CNPJ').parent().find('input'),
    botaoSalvar: ()  => cy.contains('button', 'Salvar'),
    mensagemSucesso: () => cy.contains('Fornecedor adicionado com sucesso!')
  };
  // 3) Antes de cada cenário: visita a página e abre o modal
  beforeEach(() => {
    cy.visit('/fornecedores');
    form.abrirDialog().click();
  });
  // 4) Função helper para preencher apenas nome e CNPJ
  function preencherParcial({ nome, cnpj }) {
    form.campoNome().clear().type(nome);
    form.campoCNPJ().clear().type(cnpj);
  }
  it('Deve permitir submissão apenas com nome e CNPJ preenchidos', () => {
    preencherParcial(PARTIAL_DATA);
    form.botaoSalvar().click();
    // Verifica que a mensagem de sucesso aparece
    form.mensagemSucesso().should('be.visible');
  });
});
