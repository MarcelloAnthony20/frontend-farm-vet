/**
 * CT-INV-007: Reativar Item
 * 
 * Requisito: RF-OFF-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Reativação de um item previamente desativado
 * 
 * Pré-condição: Item "Paracetamol 500mg" cadastrado e inativo
 */

/**
 * CT-INV-007: Reativar Item
 * 
 * Requisito: RF-OFF-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Reativação de item previamente desativado
 * 
 * Pré-condição: Item cadastrado e desativado (usando seeds)
 */

describe('CT-INV-007: Reativar Item', () => {
  // Dados do caso de teste - mesmo item cadastrado no CT-INV-001
  const ITEM_REATIVAR = 'Paracetamol 500mg';
  
  beforeEach(() => {
    // Autenticação com sessão
    cy.session('admin-session', () => {
      const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        body: {
          email: 'admin@farmvet.com',
          password: 'admin123'
        }
      }).then((response) => {
        // Armazenar dados do usuário (cookies de sessão são salvos automaticamente)
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });
    
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    // Primeiro, tentar criar o item (se não existir)
    cy.request({
        method: 'POST',
        url: `${apiUrl}/item/add`,
        body: {
          codigo_catmat: Math.floor(Math.random() * 900000) + 100000,
          nome: ITEM_REATIVAR,
          unidade: 'UN',
          tipo_item: 'insumo',
          estoque_minimo: 0,
          is_ativo: true,
          is_controlado: false
        },
        failOnStatusCode: false
      }).then(() => {
        // Buscar o item criado ou existente
        cy.request({
          method: 'GET',
          url: `${apiUrl}/item/search?query=${encodeURIComponent(ITEM_REATIVAR)}`,
          failOnStatusCode: false
        }).then((searchResponse) => {
          if (searchResponse.body.data && searchResponse.body.data.length > 0) {
            const item = searchResponse.body.data.find((i: any) => i.nome === ITEM_REATIVAR);
            if (item && item.is_ativo) {
              // Se o item está ativo, desativá-lo primeiro
              cy.request({
                method: 'PATCH',
                url: `${apiUrl}/item/softDelete/${item.id}`,
                failOnStatusCode: false
              });
            }
          }
      });
    });
    
    // Navegar para a página de desativados
    cy.visit('/desativados');    // Aguardar a página carregar completamente (verificar presença do cabeçalho da página)
    cy.contains('.page-title', 'Desativados', { timeout: 3000 }).should('be.visible');
    
    // Aguardar o v-select estar pronto
    cy.get('.filters-bar .type-select', { timeout: 3000 }).should('be.visible');
    
    // Verificar se já está em "Inventário" ou precisamos mudar
    cy.get('.filters-bar .type-select').then(($select) => {
      const currentValue = $select.find('input').val();
      if (currentValue !== 'inventario') {
        // Clicar no v-select para abrir o menu
        cy.get('.filters-bar .type-select').click();
        
        // Aguardar o menu overlay abrir e clicar na opção "Inventário"
        cy.get('.v-overlay--active .v-list-item').contains('Inventário').click();
      }
    });
    
    // Aguardar a lista carregar
    cy.wait(1500);
  });

  it('Deve exibir modal de confirmação antes de reativar', () => {
    // Aguardar a tabela carregar
    cy.get('.deactivated-table, .empty-state', { timeout: 3000 }).should('exist');

    // Localizar a linha do item desativado
    cy.contains('tr', ITEM_REATIVAR, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de reativar
        cy.get('.reactivate-btn').click();
      });

    // Verificar que o modal apareceu com o título correto
    cy.get('.v-dialog').should('be.visible');
    cy.get('.reactivate-dialog').should('be.visible');
    cy.contains('.dialog-title', /Reativar/i).should('be.visible');
    
    // Verificar que a mensagem de confirmação está presente
    cy.contains('.confirmation-message', /Tem certeza que deseja reativar/i).should('be.visible');
  });

  it('Deve permitir cancelar a reativação', () => {
    // Aguardar a tabela carregar
    cy.get('.deactivated-table, .empty-state', { timeout: 3000 }).should('exist');

    // Localizar a linha do item desativado
    cy.contains('tr', ITEM_REATIVAR, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de reativar
        cy.get('.reactivate-btn').click();
      });

    // Verificar que o modal apareceu
    cy.get('.v-dialog').should('be.visible');

    // Clicar no botão CANCELAR
    cy.contains('button', 'CANCELAR').click();

    // Verificar que o modal foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Verificar que o item ainda está na lista de desativados
    cy.contains('tr', ITEM_REATIVAR).should('be.visible');
  });

  it('Deve reativar o item com sucesso e verificar que ele volta para a listagem principal', () => {
    // Aguardar a tabela ou estado vazio carregar
    cy.get('.deactivated-table, .empty-state', { timeout: 3000 }).should('exist');

    // Localizar a linha do item desativado
    cy.contains('tr', ITEM_REATIVAR, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de reativar (ícone verde)
        cy.get('.reactivate-btn').should('be.visible').click();
      });

    // Verificar que o modal de confirmação apareceu
    cy.get('.v-dialog').should('be.visible');
    cy.get('.reactivate-dialog').should('be.visible');
    cy.contains('.dialog-title', /Reativar/i).should('be.visible');
    
    // Verificar mensagem de confirmação
    cy.contains('.confirmation-message', /Tem certeza que deseja reativar/i).should('be.visible');

    // Clicar no botão REATIVAR no modal
    cy.contains('button', 'REATIVAR', { timeout: 5000 }).should('be.visible').click();

    // Verificar mensagem de sucesso no snackbar
    cy.contains(/reativado com sucesso|Item reativado com sucesso/i, { timeout: 3000 }).should('be.visible');

    // Aguardar a lista atualizar
    cy.wait(1000);

    // Verificar que o item não está mais na lista de desativados
    cy.get('body').then(($body) => {
      if ($body.find('.deactivated-table').length) {
        cy.get('.deactivated-table').within(() => {
          cy.contains('tr', ITEM_REATIVAR).should('not.exist');
        });
      } else {
        // Se a tabela não existe mais, pode ser que estava vazia - isso é esperado
        cy.get('.empty-state').should('exist');
      }
    });

    // Navegar para a página principal do inventário
    cy.visit('/inventario');
    
    // Aguardar a lista carregar
    cy.get('.inventory-table, .empty-state', { timeout: 3000 }).should('exist');

    // Buscar pelo item reativado
    cy.get('input[type="text"]').first().clear().type(ITEM_REATIVAR);
    cy.wait(1000);

    // Verificar que o item agora aparece na listagem principal de itens ativos
    cy.contains('tr', ITEM_REATIVAR, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible');

    // Confirmar que o item está visível e acessível na listagem
    cy.contains('tr', ITEM_REATIVAR).within(() => {
      cy.contains(ITEM_REATIVAR).should('be.visible');
    });
  });
});
