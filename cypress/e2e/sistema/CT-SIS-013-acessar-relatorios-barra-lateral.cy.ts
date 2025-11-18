/**
 * CT-SIS-013: Acessar Relatórios pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Relatórios pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-013: Acessar Relatórios pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve verificar a presença e acessibilidade dos 4 tipos de relatórios', () => {
    // Na Barra Lateral, localizar o item "Relatórios"
    cy.get('nav').contains('Relatórios').should('be.visible');
    
    // Clicar para expandir (se for expansível)
    cy.get('nav').contains('Relatórios').click();
    
    // Aguardar expansão do submenu
    cy.wait(500);
    
    // Verificar a presença dos 4 tipos de relatórios
    cy.get('nav').within(() => {
      cy.contains('Posição de Estoque').should('be.visible');
      cy.contains('Movimentação de Entrada').should('be.visible');
      cy.contains('Movimentação de Saída').should('be.visible');
      cy.contains('Estatísticas de Consumo').should('be.visible');
    });
  });
});
