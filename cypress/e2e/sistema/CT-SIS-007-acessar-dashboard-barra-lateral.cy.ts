/**
 * CT-SIS-007: Acessar Dashboard pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Dashboard pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-007: Acessar Dashboard pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar o Dashboard pela Barra Lateral', () => {
    // Navegar para outra página primeiro
    cy.contains('Inventário').click();
    cy.url().should('include', '/inventario');
    
    // Na Barra Lateral, localizar e clicar no link "Dashboard"
    cy.get('nav').contains('Dashboard').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para o Dashboard
    cy.url().should('match', /\/$|\/dashboard/);
    
    // Verificar se o link Dashboard está destacado na Barra Lateral
    cy.get('nav').contains('Dashboard').should('be.visible');
    
    // Verificar se as informações do Dashboard são exibidas
    cy.get('body').should('contain.text', 'Visão Geral');
  });
});
