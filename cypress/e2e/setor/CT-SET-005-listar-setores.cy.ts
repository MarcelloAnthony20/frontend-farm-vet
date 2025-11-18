/**
 * CT-SET-005: Listar Setores
 * 
 * Requisito: RF-SET-05
 * Técnica: Teste de Funcionalidade
 * Prioridade: Alta
 * 
 * Cenário: Visualização da lista completa de setores cadastrados
 * com verificação de ordenação e exibição correta
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Pelo menos 3 setores cadastrados no sistema
 */

describe('CT-SET-005: Listar Setores', () => {
  const SETORES_TESTE = [
    { codigo: 'FACOM', nome: 'Faculdade de Computação' },
    { codigo: 'FAMEZ', nome: 'Faculdade de Medicina Veterinária e Zootecnia' },
    { codigo: 'FADIR', nome: 'Faculdade de Direito' }
  ];

  before(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que os setores de teste existem
    SETORES_TESTE.forEach(setor => {
      // Deletar primeiro para garantir estado limpo
      cy.request({
        method: 'DELETE',
        url: `${apiUrl}/setor/delete/${setor.codigo}`,
        failOnStatusCode: false
      });
      
      // Criar o setor
      cy.request({
        method: 'POST',
        url: `${apiUrl}/setor/add`,
        body: setor,
        failOnStatusCode: false
      });
    });
  });

  beforeEach(() => {
    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 10000 }).should('be.visible');
  });

  it('Deve exibir lista completa de setores cadastrados com colunas principais visíveis', () => {
    // CRITÉRIO 1: Lista completa de setores é exibida
    cy.get('.sectors-table', { timeout: 20000 }).should('be.visible');

    // Verificar que todos os setores estão na lista
    SETORES_TESTE.forEach(setor => {
      cy.get('.sectors-table').within(() => {
        // CRITÉRIO 3: Colunas principais estão visíveis (Código e Nome)
        cy.contains('tr', setor.codigo).should('be.visible').within(() => {
          cy.contains(setor.codigo).should('be.visible');
          cy.contains(setor.nome).should('be.visible');
        });
      });
    });

    // CRITÉRIO 4: Sistema suporta visualização de todos os setores cadastrados
    cy.get('.sectors-table tbody tr').should('have.length.at.least', SETORES_TESTE.length);
  });

  it('Deve ordenar setores alfabeticamente pelo nome', () => {
    // Aguardar a lista carregar
    cy.get('.sectors-table', { timeout: 20000 }).should('be.visible');

    // CRITÉRIO 2: Setores estão ordenados alfabeticamente
    // Ordem alfabética esperada por nome:
    // 1. "Faculdade de Computação" (FACOM)
    // 2. "Faculdade de Direito" (FADIR)
    // 3. "Faculdade de Medicina Veterinária..." (FAMEZ)
    
    cy.get('.sectors-table tbody tr').then($rows => {
      const setores: Array<{ codigo: string; nome: string }> = [];
      $rows.each((index, row) => {
        const codigo = Cypress.$(row).find('td').first().text().trim();
        const nome = Cypress.$(row).find('td').eq(1).text().trim();
        
        // Apenas adicionar os setores de teste
        if (SETORES_TESTE.some(s => s.codigo === codigo)) {
          setores.push({ codigo, nome });
        }
      });

      // Verificar que temos pelo menos os 3 setores de teste
      expect(setores.length).to.be.at.least(3);

      // Verificar ordem alfabética por nome
      const nomesOrdenados = setores.map(s => s.nome).slice();
      const nomesEsperados = [...nomesOrdenados].sort((a, b) => 
        a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
      );
      
      expect(nomesOrdenados).to.deep.equal(nomesEsperados);
    });
  });

  it('Deve exibir estrutura correta da tabela com cabeçalhos', () => {
    cy.get('.sectors-table', { timeout: 20000 }).should('be.visible');

    // Verificar estrutura da tabela
    cy.get('.sectors-table thead').should('be.visible');
    cy.get('.sectors-table tbody').should('be.visible');

    // Verificar que há linhas na tabela
    cy.get('.sectors-table tbody tr').should('have.length.at.least', 1);
  });

  it('Deve permitir visualização de todos setores através de rolagem ou paginação', () => {
    // CRITÉRIO 4: Sistema suporta visualização de todos os setores
    cy.get('.sectors-table', { timeout: 20000 }).should('be.visible');

    // Verificar que a tabela é scrollável ou tem todos os itens visíveis
    cy.get('.sectors-table tbody tr').should('have.length.at.least', SETORES_TESTE.length);

    // Tentar scroll na tabela se necessário
    cy.get('.sectors-table').scrollIntoView();
    
    // Verificar que pelo menos um setor está visível
    cy.contains('tr', SETORES_TESTE[0].codigo).should('be.visible');
  });
});
