/**
 * CT-SIS-011: Acessar Setores pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Setores pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-011: Acessar Setores pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar Setores pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Setores"
    cy.get('nav').contains('Setores').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Setores
    cy.url().should('include', '/setores');
    
    // Verificar se o link Setores está destacado na Barra Lateral
    cy.get('nav').contains('Setores').should('be.visible');
    
    // Verificar se a listagem de setores é exibida
    cy.get('table').should('exist');
    
    // Verificar se botões de ação estão visíveis
    cy.contains('button', 'Adicionar Setor').should('be.visible');
  });
});
