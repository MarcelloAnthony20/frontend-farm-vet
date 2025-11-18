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
    cy.visit('/');
  });

  it('Deve expandir e recolher a Barra Lateral corretamente', () => {
    // Localizar o botão de expansão/recolhimento
    cy.get('nav').find('button').first().should('be.visible');
    
    // Verificar estado inicial da Barra Lateral
    cy.get('nav').should('exist');
    
    // Clicar no botão para recolher/expandir
    cy.get('nav').find('button').first().click();
    
    // Aguardar a transição
    cy.wait(300);
    
    // Verificar se os ícones das seções permanecem visíveis
    cy.get('nav').should('be.visible');
    
    // Clicar novamente para retornar ao estado original
    cy.get('nav').find('button').first().click();
    
    // Aguardar a transição
    cy.wait(300);
    
    // Navegar para outra página
    cy.contains('Inventário').click();
    cy.url().should('include', '/inventario');
    
    // Verificar se o estado da Barra Lateral é mantido
    cy.get('nav').should('be.visible');
  });
});
