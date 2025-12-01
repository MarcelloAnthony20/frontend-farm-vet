/**
 * CT-SIS-001: Verificar Presença da Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Lateral está presente na interface do sistema
 */

describe('CT-SIS-001: Verificar Presença da Barra Lateral', () => {
  beforeEach(() => {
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
    cy.visit('/');
  });

  it('Deve verificar a presença da Barra Lateral na interface', () => {
    // Verificar se a Barra Lateral existe na interface
    cy.get('nav.sidebar-drawer').should('exist');
    
    // Verificar se a Barra Lateral contém links para as seções do sistema
    // Usar force: true pois os itens podem estar parcialmente ocultos se a barra estiver recolhida
    cy.get('nav').within(() => {
      cy.contains('Dashboard').should('exist');
      cy.contains('Movimentação').should('exist');
      cy.contains('Inventário').should('exist');
      cy.contains('Fornecedores').should('exist');
      cy.contains('Setores').should('exist');
      cy.contains('Desativados').should('exist');
      cy.contains('Relatórios').should('exist');
    });
  });
});
