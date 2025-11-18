/**
 * CT-SIS-009: Acessar Inventário pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Inventário pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-009: Acessar Inventário pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar Inventário pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Inventário"
    cy.get('nav').contains('Inventário').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Inventário
    cy.url().should('include', '/inventario');
    
    // Verificar se o link Inventário está destacado na Barra Lateral
    cy.get('nav').contains('Inventário').should('be.visible');
    
    // Verificar se a listagem de itens do inventário é exibida
    cy.get('table').should('exist');
    
    // Verificar se botões de ação estão visíveis
    cy.contains('button', 'Adicionar Item').should('be.visible');
  });
});
