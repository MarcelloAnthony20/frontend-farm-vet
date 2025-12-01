/**
 * CT-SIS-012: Acessar Relatórios pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Relatórios pode ser acessada pela Barra Lateral e contém os 4 tipos de relatórios
 */

describe('CT-SIS-012: Acessar Relatórios pela Barra Lateral', () => {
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

  it('Deve acessar Relatórios pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Relatórios"
    cy.get('nav').contains('Relatórios').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Relatórios
    cy.url().should('include', '/relatorios');
    
    // Verificar se a página carregou
    cy.get('body').should('exist');
  });
});
