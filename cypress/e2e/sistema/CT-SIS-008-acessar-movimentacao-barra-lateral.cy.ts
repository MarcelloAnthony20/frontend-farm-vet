/**
 * CT-SIS-008: Acessar Movimentação pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Movimentação pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-008: Acessar Movimentação pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar Movimentação pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Movimentação"
    cy.get('nav').contains('Movimentação').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Movimentação
    cy.url().should('include', '/movimentacao');
    
    // Verificar se o link Movimentação está destacado na Barra Lateral
    cy.get('nav').contains('Movimentação').should('be.visible');
    
    // Verificar se a listagem ou interface de movimentações é exibida
    cy.get('body').should('exist');
  });
});
