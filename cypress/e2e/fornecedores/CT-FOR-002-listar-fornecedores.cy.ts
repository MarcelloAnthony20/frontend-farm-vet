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
 * - Banco de dados com seeds (15 fornecedores pré-cadastrados)
 */

describe('CT-FOR-002: Listar Fornecedores em Ordem Alfabética', () => {
  // Fornecedores dos seeds em ordem alfabética (primeiros 10 da primeira página)
  const FORNECEDORES_PRIMEIRA_PAGINA = [
    'Agener União Saúde Animal',
    'Bayer Saúde Animal',
    'Biovet S/A',
    'Boehringer Ingelheim Saúde Animal',
    'Ceva Saúde Animal',
    'Farmácia Veterinária Central',
    'Hertape Calier Saúde Animal',
    'Laboratório Bravet',
    'MSD Saúde Animal',
    'Mundo Animal Distribuidora'
  ];

  // Fornecedores da segunda página (últimos 5)
  const FORNECEDORES_SEGUNDA_PAGINA = [
    'Ourofino Saúde Animal',
    'Syntec do Brasil',
    'Vetnil Indústria e Comércio de Produtos Veterinários',
    'Virbac do Brasil',
    'Zoetis Indústria de Produtos Veterinários'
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
    
    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 3000 }).should('be.visible');
  });

  it('Deve exibir lista completa de fornecedores dos seeds', () => {
    // CRITÉRIO 1: Lista exibe ao menos 10 fornecedores (primeira página)
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', 10);

    // Verificar que os primeiros fornecedores da lista (ordem alfabética) estão visíveis
    FORNECEDORES_PRIMEIRA_PAGINA.slice(0, 5).forEach((nome: string) => {
      cy.contains('tr', nome).should('exist');
    });
  });

  it('Deve ordenar fornecedores alfabeticamente pelo nome', () => {
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');

    // CRITÉRIO 2: Verificar ordenação alfabética dos primeiros itens
    cy.get('.suppliers-table tbody tr').then($rows => {
      const nomes: string[] = [];
      $rows.slice(0, 5).each((_, row) => {
        const nome = Cypress.$(row).find('td').eq(1).text().trim();
        if (nome) nomes.push(nome);
      });

      // Verificar que está em ordem alfabética
      const nomesOrdenados = [...nomes].sort((a, b) => 
        a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
      );
      expect(nomes).to.deep.equal(nomesOrdenados);
    });
  });

  it('Deve exibir estrutura correta da tabela com cabeçalhos', () => {
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');
    cy.get('.suppliers-table thead').should('be.visible');
    cy.get('.suppliers-table tbody').should('be.visible');
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', 10);
  });

  it('Deve exibir informações completas de cada fornecedor', () => {
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');

    // Verificar estrutura da linha (6 colunas)
    cy.get('.suppliers-table tbody tr').first().find('td').should('have.length', 6);
    
    // Verificar primeiro fornecedor da lista alfabética (Agener União)
    cy.get('.suppliers-table tbody tr').first().should('contain', 'Agener');
    cy.get('.suppliers-table tbody tr').first().should('contain', 'ageneruniao.com.br');
  });
});
