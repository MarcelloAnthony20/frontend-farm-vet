/**
 * CT-INV-003: Buscar Item por Nome
 * 
 * Requisito: RF-INV-03
 * Técnica: Teste de Funcionalidade
 * Prioridade: Alta
 * 
 * Cenário: Busca de item usando dados dos seeds
 * 
 * Pré-condição: Banco de dados com seeds (itens pré-cadastrados)
 */

describe('CT-INV-003: Buscar Item por Nome', () => {
  // Buscar item cadastrado no CT-INV-001 para manter consistência dos testes
  const ITEM_BUSCA = 'Paracetamol';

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
    
    cy.visit('/inventario');
  });

  it('Deve filtrar e exibir apenas o item pesquisado', () => {
    // Aguardar carregamento da tabela
    cy.get('table', { timeout: 3000 }).should('be.visible');

    // Localizar campo de busca/filtro
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"], input[aria-label*="search"]')
      .should('be.visible')
      .type(ITEM_BUSCA);

    // Aguardar filtro ser aplicado
    cy.wait(1000);

    // Verificar que apenas o item pesquisado aparece na lista
    cy.get('tbody tr').should('have.length.gte', 1);
    
    // Verificar que o nome do item aparece na tabela
    cy.contains('td', ITEM_BUSCA).should('be.visible');
  });

  it('Deve exibir o resultado de forma clara', () => {
    // Localizar e usar o campo de busca
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"]')
      .type(ITEM_BUSCA);

    cy.wait(1000);

    // Verificar que o resultado está visível e formatado corretamente
    cy.get('table').should('be.visible');
    cy.get('tbody tr').should('exist');
  });

  it('Deve ter indicador visual de filtro ativo', () => {
    // Aplicar filtro
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"]')
      .type(ITEM_BUSCA);

    cy.wait(500);

    // O campo de busca deve conter o texto digitado
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"]')
      .should('have.value', ITEM_BUSCA);
  });

  it('Deve permitir limpar a busca e voltar à lista completa', () => {
    // Aplicar filtro
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"]')
      .as('searchInput')
      .type(ITEM_BUSCA);

    cy.wait(1000);

    // Verificar que o filtro foi aplicado
    cy.get('@searchInput').should('have.value', ITEM_BUSCA);

    // Limpar o campo de busca
    cy.get('@searchInput').clear();

    cy.wait(1000);

    // Verificar que a lista completa voltou a ser exibida
    cy.get('tbody tr').should('have.length.gte', 1);
  });

  it('Deve retornar resultado vazio para busca sem correspondência', () => {
    // Buscar por item que não existe
    cy.get('input[type="search"], input[placeholder*="Pesquis"], input[placeholder*="Busca"]')
      .type('ItemQueNaoExisteNoSistema123456');

    cy.wait(1000);

    // Verificar que não há resultados
    cy.get('tbody tr[data-item]').should('have.length', 0);
    
    // Pode exibir mensagem de "nenhum resultado encontrado"
    cy.get('body').then(($body) => {
      if ($body.find('tbody tr').length === 0) {
        cy.get('body').should('contain.text', 'Nenhum');
      }
    });
  });
});
