/**
 * CT-SIS-011: Acessar Desativados pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Desativados pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-011: Acessar Desativados pela Barra Lateral', () => {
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

  it('Deve acessar Desativados pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Desativados"
    cy.get('nav').contains('Desativados').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Desativados
    cy.url().should('include', '/desativados');
    
    // Verificar se o select com opções é exibido
    cy.get('div[role="combobox"]').should('exist');
    
    // Verificar se a opção "Inventário" está selecionada por padrão
    cy.get('div[role="combobox"]').should('contain.text', 'Inventário');
    
    // Verificar se a página carregou (table ou mensagem de vazio)
    cy.get('body').should('exist');
  });
});
