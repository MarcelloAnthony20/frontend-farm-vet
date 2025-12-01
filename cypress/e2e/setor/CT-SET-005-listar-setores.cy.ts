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
 * - Banco de dados com seeds (11 setores pré-cadastrados)
 */

describe('CT-SET-005: Listar Setores', () => {
  // Usar setores dos seeds (nomes exatos do backend)
  const SETORES_SEED = [
    { codigo: 'GA', nome: 'Grandes Animais' },
    { codigo: 'CPA', nome: 'Clinica Pequenos Animais' },
    { codigo: 'CCPA', nome: 'Centro Cirurgico Pequenos Animais' },
    { codigo: 'PIS', nome: 'Piscicultura' },
    { codigo: 'API', nome: 'Apicultura' }
  ];

  beforeEach(() => {
    // Autenticação com sessão
    cy.session('admin-session', () => {
      const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        body: {
          email: 'admin@farmvet.com',
          password: 'admin123'
        }
      }).then((response) => {
        // Armazenar dados do usuário (cookies de sessão são salvos automaticamente)
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });
    
    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 3000 }).should('be.visible');
  });

  it('Deve exibir lista completa de setores cadastrados com colunas principais visíveis', () => {
    // CRITÉRIO 1: Lista completa de setores é exibida
    cy.get('.sectors-table', { timeout: 3000 }).should('be.visible');

    // CRITÉRIO 4: Sistema suporta visualização de vários setores (11 dos seeds)
    cy.get('.sectors-table tbody tr').should('have.length.at.least', 10);

    // CRITÉRIO 3: Verificar que colunas principais estão visíveis (Código e Nome)
    // Verificando apenas setores que devem estar visíveis na primeira página
    // A ordenação alfabética garante que estes estarão na primeira página:
    // AP (Anatomia Patologica), API (Apicultura), BAC (Lab Bacteriologia), BM (Biologia Molecular)
    
    cy.get('.sectors-table tbody tr').contains('td', 'AP').parent().should('be.visible');
    cy.get('.sectors-table tbody tr').contains('td', 'AP').parent().should('contain.text', 'Anatomia Patologica');

    cy.get('.sectors-table tbody tr').contains('td', 'API').parent().should('be.visible');
    cy.get('.sectors-table tbody tr').contains('td', 'API').parent().should('contain.text', 'Apicultura');

    cy.get('.sectors-table tbody tr').contains('td', 'BM').parent().should('be.visible');
    cy.get('.sectors-table tbody tr').contains('td', 'BM').parent().should('contain.text', 'Biologia Molecular');
  });

  it('Deve ordenar setores alfabeticamente pelo nome', () => {
    // Aguardar a lista carregar
    cy.get('.sectors-table', { timeout: 3000 }).should('be.visible');

    // CRITÉRIO 2: Setores estão ordenados alfabeticamente
    // Ordem alfabética esperada por nome dos seeds:
    // Anatomia Patologica, Apicultura, Biologia Molecular, Centro Cirurgico, Clinica Pequenos, etc.
    
    cy.get('.sectors-table tbody tr').then($rows => {
      const setores: Array<{ codigo: string; nome: string }> = [];
      $rows.each((index, row) => {
        const codigo = Cypress.$(row).find('td').first().text().trim();
        const nome = Cypress.$(row).find('td').eq(1).text().trim();
        
        // Adicionar setores válidos
        if (codigo && nome) {
          setores.push({ codigo, nome });
        }
      });

      // Verificar que temos pelo menos 5 setores
      expect(setores.length).to.be.at.least(5);

      // Verificar ordem alfabética por nome
      const nomesOrdenados = setores.map(s => s.nome).slice();
      const nomesEsperados = [...nomesOrdenados].sort((a, b) => 
        a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
      );
      
      expect(nomesOrdenados).to.deep.equal(nomesEsperados);
    });
  });

  it('Deve exibir estrutura correta da tabela com cabeçalhos', () => {
    cy.get('.sectors-table', { timeout: 3000 }).should('be.visible');

    // Verificar estrutura da tabela
    cy.get('.sectors-table thead').should('be.visible');
    cy.get('.sectors-table tbody').should('be.visible');

    // Verificar que há linhas na tabela
    cy.get('.sectors-table tbody tr').should('have.length.at.least', 1);
  });

  it('Deve permitir visualização de todos setores através de rolagem ou paginação', () => {
    // CRITÉRIO 4: Sistema suporta visualização de todos os setores
    cy.get('.sectors-table', { timeout: 3000 }).should('be.visible');

    // Verificar que a tabela tem vários setores (11 dos seeds)
    cy.get('.sectors-table tbody tr').should('have.length.at.least', 10);

    // Tentar scroll na tabela se necessário
    cy.get('.sectors-table').scrollIntoView();
    
    // Verificar que pelo menos um setor dos seeds está visível
    cy.contains('tr', SETORES_SEED[0].codigo).should('be.visible');
  });
});
