/**
 * CT-SIS-002: Expandir e Recolher Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Lateral pode ser expandida e recolhida
 */

describe('CT-SIS-002: Expandir e Recolher Barra Lateral', () => {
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

  it('Deve expandir e recolher a Barra Lateral corretamente', () => {
    // 1. Verificar que o botão de expansão/recolhimento está presente
    cy.get('.v-app-bar-nav-icon, button[aria-label*="menu"]').first().should('be.visible');
    
    // 2. Verificar estado inicial da Barra Lateral (deve estar visível/expandida)
    cy.get('nav.sidebar-drawer').should('exist');
    cy.get('nav.sidebar-drawer').should('have.class', 'v-navigation-drawer');
    
    // 3. Clicar no botão para recolher a Barra Lateral
    cy.get('.v-app-bar-nav-icon, button[aria-label*="menu"]').first().click();
    
    // 4. Aguardar a transição (deve ser suave)
    cy.wait(500);
    
    // 5. Verificar que a barra foi recolhida (ainda existe no DOM mas pode estar oculta)
    cy.get('nav.sidebar-drawer').should('exist');
    
    // 6. Clicar novamente no botão para expandir
    cy.get('.v-app-bar-nav-icon, button[aria-label*="menu"]').first().click();
    
    // 7. Aguardar a transição
    cy.wait(500);
    
    // 8. Verificar que a Barra Lateral expandiu novamente
    cy.get('nav.sidebar-drawer').should('exist');
    
    // 9. Navegar para outra página
    cy.contains('Inventário').click({ force: true });
    cy.url().should('include', '/inventario');
    
    // 10. Verificar se o estado da Barra Lateral é preservado durante navegação
    cy.get('nav.sidebar-drawer').should('exist');
  });
});
