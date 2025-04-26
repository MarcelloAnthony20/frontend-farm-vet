// Obs: Para este teste funcionar perfeitamente, deve ter o foncecedor cadastrado com sucesso.
describe('Teste de Pesquisa com Conteúdo na Listagem de Fornecedores', () => {
  // 1) Dados de teste específicos para este cenário
  const TERMO_PESQUISA = 'Moacir Francisco';

  // 2) Page-object simplificado para os elementos da página
  const elementos = {
    inputPesquisa: () => cy.get('#search-input'),
    tabelaFornecedores: () => cy.get('#supplier-table'),
    linhasTabela: () => cy.get('tbody tr')
  };
  // 3) Antes de cada teste: visitar a página de fornecedores
  beforeEach(() => {
    cy.visit('/fornecedores');
  });
  it(`Deve pesquisar por "${TERMO_PESQUISA}" e exibir os resultados correspondentes`, () => {
    elementos.inputPesquisa().type(TERMO_PESQUISA);
    cy.wait(1000);
    elementos.tabelaFornecedores().should('exist');
    elementos.linhasTabela().contains(TERMO_PESQUISA).should('exist');
  });
});
