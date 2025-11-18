/**
 * CT-FOR-002: Listar Fornecedores em Ordem Alfabética
 * 
 * Requisito: RF-FOR-05
 * Técnica: Teste de Funcionalidade
 * Prioridade: Alta
 * 
 * Cenário: Visualização da lista de fornecedores ordenada alfabeticamente
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedores "UFMS", "Farmacêutica Saúde Ltda" e "FAMEZ" cadastrados
 */

describe('CT-FOR-002: Listar Fornecedores em Ordem Alfabética', () => {
  const FORNECEDORES_TESTE = [
    { nome: 'UFMS', cnpj: '11222333000181', telefone: '6733331111', email: 'contato@ufms.br' },
    { nome: 'Farmacêutica Saúde Ltda', cnpj: '34028316000103', telefone: '6733332222', email: 'contato@farmaceuticasaude.com.br' },
    { nome: 'FAMEZ', cnpj: '60701190000104', telefone: '6733333333', email: 'contato@famez.br' }
  ];

  before(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que os fornecedores de teste existem
    FORNECEDORES_TESTE.forEach(fornecedor => {
      // Criar o fornecedor via API
      cy.request({
        method: 'POST',
        url: `${apiUrl}/fornecedores/add`,
        body: {
          nome: fornecedor.nome,
          cnpj: fornecedor.cnpj,
          telefone: fornecedor.telefone,
          email: fornecedor.email
        },
        failOnStatusCode: false
      });
    });
    
    // Aguardar um pouco para garantir que foram criados
    cy.wait(2000);
  });

  beforeEach(() => {
    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 10000 }).should('be.visible');
  });

  it('Deve exibir lista completa de fornecedores ordenada alfabeticamente', () => {
    // CRITÉRIO 1: Lista completa é exibida
    cy.get('.suppliers-table', { timeout: 20000 }).should('be.visible');

    // Verificar que todos os fornecedores estão na lista
    FORNECEDORES_TESTE.forEach(fornecedor => {
      cy.get('.suppliers-table tbody').within(() => {
        cy.contains('tr', fornecedor.nome).should('be.visible');
      });
    });

    // Verificar que há pelo menos 3 linhas na tabela
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', FORNECEDORES_TESTE.length);
  });

  it('Deve ordenar fornecedores alfabeticamente pelo nome', () => {
    // Aguardar a lista carregar
    cy.get('.suppliers-table', { timeout: 20000 }).should('be.visible');

    // CRITÉRIO 2: Ordenação alfabética funciona
    // Ordem alfabética esperada por nome:
    // 1. "FAMEZ"
    // 2. "Farmacêutica Saúde Ltda"
    // 3. "UFMS"
    
    cy.get('.suppliers-table tbody tr').then($rows => {
      const fornecedores: Array<{ nome: string }> = [];
      $rows.each((index, row) => {
        const nome = Cypress.$(row).find('td').eq(1).text().trim(); // Nome está na 2ª coluna (índice 1)
        
        // Apenas adicionar os fornecedores de teste
        if (FORNECEDORES_TESTE.some(f => f.nome === nome)) {
          fornecedores.push({ nome });
        }
      });

      // Verificar que temos pelo menos os 3 fornecedores de teste
      expect(fornecedores.length).to.be.at.least(3);

      // Verificar ordem alfabética por nome
      const nomesOrdenados = fornecedores.map(f => f.nome);
      const nomesEsperados = [...nomesOrdenados].sort((a, b) => 
        a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
      );
      
      expect(nomesOrdenados).to.deep.equal(nomesEsperados);
    });
  });

  it('Deve exibir estrutura correta da tabela com cabeçalhos', () => {
    cy.get('.suppliers-table', { timeout: 20000 }).should('be.visible');

    // Verificar estrutura da tabela
    cy.get('.suppliers-table thead').should('be.visible');
    cy.get('.suppliers-table tbody').should('be.visible');

    // Verificar que há linhas na tabela
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', 1);
  });

  it('Deve ter paginação funcional para visualização de todos os fornecedores', () => {
    // CRITÉRIO 3: Paginação suporta visualização de todos os itens
    cy.get('.suppliers-table', { timeout: 20000 }).should('be.visible');

    // Verificar que o controle de paginação existe (se houver mais itens que o limite)
    cy.get('body').then(($body) => {
      if ($body.find('.v-pagination, .table-footer').length) {
        // Se existe paginação, verificar que funciona
        cy.get('.table-footer').should('be.visible');
        
        // Verificar controle de itens por página
        cy.get('.table-footer').within(() => {
          cy.contains(/Itens por página/i).should('be.visible');
        });
      }
    });

    // Verificar que a tabela é scrollável ou tem todos os itens visíveis
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', FORNECEDORES_TESTE.length);
    
    // Tentar scroll na tabela se necessário
    cy.get('.suppliers-table').scrollIntoView();
    
    // Verificar que pelo menos um fornecedor está visível
    cy.contains('tr', FORNECEDORES_TESTE[0].nome).should('be.visible');
  });

  it('Deve exibir informações completas de cada fornecedor na lista', () => {
    cy.get('.suppliers-table', { timeout: 20000 }).should('be.visible');

    // Verificar que a tabela tem a estrutura correta (6 colunas)
    cy.get('.suppliers-table tbody tr').first().within(() => {
      cy.get('td').should('have.length', 6);
    });
    
    // Verificar que todos os fornecedores de teste aparecem na lista com seus dados
    FORNECEDORES_TESTE.forEach(fornecedor => {
      cy.get('.suppliers-table tbody').within(() => {
        cy.contains('tr', fornecedor.nome).should('be.visible').then(($row) => {
          // Verificar que o nome está presente
          expect($row.text()).to.include(fornecedor.nome);
          
          // Verificar que o email está presente
          expect($row.text()).to.include(fornecedor.email);
        });
      });
    });
  });
});
