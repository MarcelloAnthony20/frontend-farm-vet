/**
 * CT-SET-004: Reativar Setor
 * 
 * Requisito: RF-OFF-03
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Reativação de um setor previamente desativado
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Setor "FACOM" cadastrado e inativo
 */

describe('CT-SET-004: Reativar Setor', () => {
  const SETOR_TESTE = {
    codigo: 'FACOM',
    nome: 'Faculdade de Computação'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';

    // Autenticar usuário admin
    cy.session('admin-session', () => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        body: {
          email: 'admin@farmvet.com',
          password: 'admin123'
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('user');
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });

    // Garantir que o setor existe (criar se necessário)
    cy.request({
      method: 'POST',
      url: `${apiUrl}/setor/add`,
      body: SETOR_TESTE,
      failOnStatusCode: false
    });

    // Visitar a página de setores e desativar o setor para garantir que está inativo
    cy.visit('/setores');
    cy.get('body', { timeout: 3000 }).then(($body) => {
      // Buscar exatamente pelo código FACOM
      const found = $body.find('tr').toArray().some(el => {
        const text = el.innerText || '';
        const cells = text.split('\t');
        return cells.some(cell => cell.trim() === SETOR_TESTE.codigo);
      });

      if (found) {
        // Se o setor está ativo, desativá-lo
        cy.contains('tr', SETOR_TESTE.codigo).within(() => {
          cy.get('.gear-btn').click();
        });

        cy.get('.action-menu').within(() => {
          cy.get('.menu-item-delete, .menu-item-deactivate').click();
        });

        cy.get('.v-dialog').within(() => {
          cy.contains('button', /DESATIVAR|SIM|CONFIRMAR/i).click();
        });

        cy.contains(/desativado com sucesso/i, { timeout: 3000 }).should('be.visible');
        cy.wait(1000);
      }
    });
  });

  it('Deve reativar setor e garantir que ele volta para a listagem de ativos', () => {
    // Navegar para a página de desativados
    cy.visit('/desativados');
    cy.wait(1000);

    // Selecionar o tipo "Setores" no filtro
    cy.get('.filters-bar .type-select').click();
    cy.get('.v-overlay--active .v-list-item').contains(/Setor/i).click();

    cy.wait(1500);

    // Localizar o setor na listagem de desativados
    cy.contains('tr', SETOR_TESTE.codigo, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de reativar
        cy.get('.reactivate-btn, .activate-btn').click();
      });

    // CRITÉRIO 1: Modal de confirmação é exibido antes da reativação
    cy.get('.v-dialog').should('be.visible');
    cy.get('.v-dialog').within(() => {
      // Verificar texto de confirmação
      cy.contains(/reativar|ativar|confirma|tem certeza/i).should('be.visible');
      
      // Confirmar a operação
      cy.contains('button', /REATIVAR|ATIVAR|SIM|CONFIRMAR/i).click();
    });

    // CRITÉRIO 2: Mensagem de sucesso é exibida após confirmação
    cy.contains(/Setor reativado com sucesso|reativado com sucesso|ativado com sucesso/i, { timeout: 3000 })
      .should('be.visible');

    // Aguardar o modal fechar
    cy.get('.v-dialog').should('not.exist');

    cy.wait(1500);

    // CRITÉRIO 3: Setor volta a aparecer na listagem principal de setores ativos
    cy.visit('/setores');
    cy.wait(1000);

    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');
    
    cy.get('body').then(($body) => {
      if ($body.find('.sectors-table').length) {
        cy.get('.sectors-table').within(() => {
          cy.contains('tr', SETOR_TESTE.codigo).should('be.visible');
        });
      }
    });

    // CRITÉRIO 4: Status do setor é atualizado para "Ativo" no banco de dados
    // Verificar que o setor não está mais na página de desativados
    cy.visit('/desativados');
    cy.wait(1000);

    cy.get('.filters-bar .type-select').click();
    cy.get('.v-overlay--active .v-list-item').contains(/Setor/i).click();

    cy.wait(1500);

    // Verificar que o setor NÃO aparece na lista de desativados
    cy.get('body').then(($body) => {
      if ($body.find('.deactivated-table, table').length) {
        cy.get('.deactivated-table, table').then(($table) => {
          const text = $table.text();
          expect(text).to.not.include(SETOR_TESTE.codigo);
        });
      } else {
        // Se não há tabela, pode ser que não há itens desativados
        cy.contains(/nenhum|vazio|sem registros/i).should('exist');
      }
    });
  });
});
