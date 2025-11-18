/**
 * CT-INV-002: Listar Itens
 * 
 * Requisito: RF-INV-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Alta
 * 
 * Cenário: Listagem de todos os itens ativos no inventário
 * 
 * Pré-condição: Múltiplos itens cadastrados no sistema
 */

describe('CT-INV-002: Listar Itens', () => {
  beforeEach(() => {
    cy.visit('/inventario');
  });

  it('Deve exibir a lista de itens do inventário', () => {
    // Verificar que a tabela está visível
    cy.get('table', { timeout: 10000 })
      .should('be.visible');

    // Verificar que há pelo menos uma linha de dados na tabela
    cy.get('tbody tr', { timeout: 10000 })
      .should('have.length.gt', 0);

    // Verificar que as colunas principais estão presentes
    // Deve ter cabeçalhos de tabela com informações dos itens
    cy.get('thead th').should('have.length.gt', 0);

    // Verificar que há dados sendo exibidos nas células
    cy.get('tbody tr').first().within(() => {
      cy.get('td').should('have.length.gt', 0);
    });
  });

  it('Deve exibir paginação quando há mais de 10 itens', () => {
    // Verificar se o componente de paginação está presente
    cy.get('.v-pagination, [aria-label*="pagination"], button[aria-label*="page"]')
      .should('exist');

    // Se houver mais de 10 itens, deve ter no máximo 10 por página
    cy.get('tbody tr').then(($rows) => {
      if ($rows.length >= 10) {
        cy.get('tbody tr').should('have.length.lte', 10);
      }
    });
  });

  it('Deve permitir navegação entre páginas', () => {
    // Verificar se há botão de próxima página
    cy.get('button[aria-label*="Next"], button[aria-label*="Próxima"]')
      .should('exist');

    // Clicar no botão próxima página se estiver habilitado
    cy.get('button[aria-label*="Next"], button[aria-label*="Próxima"]').then(($btn) => {
      if (!$btn.is(':disabled')) {
        cy.wrap($btn).click();
        cy.wait(1000);
        
        // Verificar que ainda está na página de inventário
        cy.url().should('include', '/inventario');
        
        // Verificar que a tabela ainda está visível
        cy.get('table').should('be.visible');
      }
    });
  });

  it('Deve exibir ações disponíveis para cada item', () => {
    // Verificar que cada linha tem botões de ação
    cy.get('tbody tr').first().within(() => {
      // Pode ter ícones de editar, visualizar, desativar, etc
      cy.get('button, [role="button"], .mdi-pencil, .mdi-eye, .mdi-delete, .mdi-cog')
        .should('exist');
    });
  });
});
