/**
 * CT-SIS-020: Acessar Relatório de Estatísticas de Consumo
 * 
 * Requisito: RF-SIS-01, RF-REL-04
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o Relatório de Estatísticas de Consumo pode ser acessado e está funcional
 */

describe('CT-SIS-020: Acessar Relatório de Estatísticas de Consumo', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar e verificar o Relatório de Estatísticas de Consumo', () => {
    // Na Barra Lateral, expandir o menu "Relatórios"
    cy.get('nav').contains('Relatórios').click();
    cy.wait(500);
    
    // Localizar e clicar no link "Estatísticas de Consumo"
    cy.get('nav').contains('Estatísticas de Consumo').click();
    
    // Aguardar o carregamento do relatório
    cy.wait(1000);
    
    // Verificar se navegou para o relatório correto
    cy.url().should('include', '/relatorios');
    
    // Verificar se o relatório exibe consumo total por item
    cy.get('table').should('be.visible');
    cy.get('thead').within(() => {
      cy.contains('Item').should('exist');
      cy.contains('Consumo').should('exist');
    });
    
    // Verificar se identifica itens com maior e menor consumo
    cy.contains('Maior Consumo').should('exist');
    cy.contains('Menor Consumo').should('exist');
    
    // Verificar se existem filtros disponíveis
    cy.contains('label', 'Categoria').should('exist');
    cy.contains('label', 'Unidade').should('exist');
    
    // Verificar se os botões de exportação estão presentes
    cy.contains('button', 'PDF').should('be.visible');
    cy.contains('button', 'Excel').should('be.visible');
  });
});
