/**
 * CT-SIS-015: Alternar Tipos de Movimentação
 * 
 * Requisito: RF-SIS-01, RF-MOV-01, RF-MOV-06, RF-MOV-07, RF-MOV-08, RF-MOV-09
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o select de tipos de movimentação está presente e funcional
 */

describe('CT-SIS-015: Alternar Tipos de Movimentação', () => {
  const TIPOS_MOVIMENTACAO = [
    'Entrada',
    'Saída',
    'Perda',
    'Vencimento'
  ];

  beforeEach(() => {
    cy.visit('/movimentacao');
  });

  it('Deve alternar entre os 4 tipos de movimentação corretamente', () => {
    // Verificar se o sistema entra na opção "Entrada" por padrão
    cy.get('div[role="combobox"]').should('contain.text', 'Entrada');
    
    // Localizar o select de tipos de movimentação
    cy.get('div[role="combobox"]').should('be.visible');
    
    // Verificar se todas as 4 opções estão presentes
    cy.get('div[role="combobox"]').click({ force: true });
    cy.wait(300);
    
    TIPOS_MOVIMENTACAO.forEach(tipo => {
      cy.get('.v-list-item').contains(tipo).should('exist');
    });
    
    // Selecionar "Saída"
    cy.get('.v-list-item').contains('Saída').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Saída');
    
    // Selecionar "Perda"
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Perda').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Perda');
    
    // Selecionar "Vencimento"
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Vencimento').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Vencimento');
    
    // Retornar para "Entrada"
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Entrada').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Entrada');
  });
});
