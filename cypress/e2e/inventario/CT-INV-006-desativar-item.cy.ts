/**
 * CT-INV-006: Desativar Item
 * 
 * Requisito: RF-INV-06
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Desativação de um item ativo do inventário
 * 
 * Pré-condição: Item "Paracetamol 500mg" cadastrado e ativo
 */

describe('CT-INV-006: Desativar Item', () => {
  const ITEM_DESATIVAR = 'Paracetamol 500mg';
  beforeEach(() => {
    // Visitar a página do inventário; se o item não estiver presente, semear via API para garantir pré-condição
    cy.visit('/inventario');
    cy.get('body', { timeout: 10000 }).then(($body) => {
      const found = $body.find('tr').toArray().some(el => el.innerText && el.innerText.includes(ITEM_DESATIVAR));
      if (!found) {
        const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
        cy.request({
          method: 'POST',
          url: `${apiUrl}/item/add`,
          body: {
            codigo_catmat: Math.floor(Math.random() * 900000) + 100000,
            nome: ITEM_DESATIVAR,
            unidade: 'UN',
            tipo_item: 'insumo',
            estoque_minimo: 0,
            is_ativo: true,
            is_controlado: false
          },
          failOnStatusCode: false
        }).then(() => cy.reload());
      }
    });
  });
  it('Deve desativar o item e garantir que ele não aparece mais na listagem', () => {
    // Aguardar a lista carregar: pode aparecer a tabela (`.inventory-table`) ou o estado vazio (`.empty-state`).
    cy.get('.inventory-table, .empty-state', { timeout: 20000 }).should('exist');

    // Localizar a linha do item e clicar no menu de ações (botão com engrenagem)
    cy.contains('tr', ITEM_DESATIVAR, { timeout: 10000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de ações (engrenagem)
        cy.get('.gear-btn').click();
      });

    // Aguardar o menu abrir e clicar na opção "Desativar"
    cy.get('.menu-item-delete').should('be.visible').click();

    // Aguardar o modal de confirmação aparecer e clicar no botão "DESATIVAR"
    cy.get('.v-dialog').should('be.visible');
    cy.contains('button', 'DESATIVAR', { timeout: 5000 }).click();

    // Verificar snackbar de sucesso
    cy.contains(/Item desativado com sucesso|desativado com sucesso/i, { timeout: 10000 }).should('be.visible');

    // Aguardar a lista atualizar e garantir que o item não está mais presente
    cy.wait(500); // pequeno delay para garantir que a UI atualizou
    cy.get('body').then(($body) => {
      if ($body.find('.inventory-table').length) {
        cy.get('.inventory-table').within(() => {
          cy.contains('tr', ITEM_DESATIVAR).should('not.exist');
        });
      }
    });
  });
});
