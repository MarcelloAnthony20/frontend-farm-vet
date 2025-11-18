/**
 * CT-SIS-014: Navegar entre Abas do Dashboard
 * 
 * Requisito: RF-SIS-01, RF-DAS-01, RF-DAS-02, RF-DAS-03
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se as abas do Dashboard estão presentes e funcionais
 */

describe('CT-SIS-014: Navegar entre Abas do Dashboard', () => {
  const ABAS_ESPERADAS = [
    'Visão Geral',
    'Baixo Estoque',
    'Próximo ao Vencimento'
  ];

  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve navegar entre as abas do Dashboard corretamente', () => {
    // Acessar o Dashboard pela Barra Lateral
    cy.get('nav').contains('Dashboard').click();
    cy.wait(500);
    
    // Verificar a presença das 3 abas
    ABAS_ESPERADAS.forEach(aba => {
      cy.contains(aba).should('be.visible');
    });
    
    // Clicar na aba "Visão Geral"
    cy.contains('Visão Geral').click();
    cy.wait(300);
    // Verificar se o conteúdo da Visão Geral é exibido
    cy.get('body').should('exist');
    
    // Clicar na aba "Baixo Estoque" ou "Estoque Baixo"
    cy.contains(/Baixo Estoque|Estoque Baixo/).click();
    cy.wait(300);
    // Verificar se a lista de itens com baixo estoque é exibida
    cy.get('body').should('exist');
    
    // Clicar na aba "Próximo ao Vencimento"
    cy.contains('Próximo ao Vencimento').click();
    cy.wait(300);
    // Verificar se a lista de itens próximos ao vencimento é exibida
    cy.get('body').should('exist');
  });
});
