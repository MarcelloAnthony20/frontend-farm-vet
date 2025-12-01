/**
 * CT-SET-003: Desativar Setor
 * 
 * Requisito: RF-SET-003
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Desativação de um setor cadastrado e ativo
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Setor "FACOM" cadastrado e ativo
 */

describe('CT-SET-003: Desativar Setor', () => {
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
    
    // Visitar a página de setores; se o setor não estiver presente, criar via API para garantir pré-condição
    cy.visit('/setores');
    cy.get('body', { timeout: 3000 }).then(($body) => {
      // Buscar exatamente pelo código FACOM, não outros que contenham FACOM
      const found = $body.find('tr').toArray().some(el => {
        const text = el.innerText || '';
        const cells = text.split('\t');
        return cells.some(cell => cell.trim() === SETOR_TESTE.codigo);
      });
      if (!found) {
        const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
        cy.request({
          method: 'POST',
          url: `${apiUrl}/setor/add`,
          body: SETOR_TESTE,
          failOnStatusCode: false
        }).then(() => cy.reload());
      }
    });
  });

  it('Deve desativar setor e garantir que ele não aparece mais na listagem de ativos', () => {
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');

    // Localizar o setor na listagem
    cy.contains('tr', SETOR_TESTE.codigo, { timeout: 3000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de opções (engrenagem)
        cy.get('.gear-btn').click();
      });

    // Clicar na opção "Desativar" no menu
    cy.get('.action-menu').should('be.visible').within(() => {
      cy.get('.menu-item-delete, .menu-item-deactivate').click();
    });

    // CRITÉRIO 1: Modal de confirmação é exibido antes da desativação
    cy.get('.v-dialog').should('be.visible');
    cy.get('.v-dialog').within(() => {
      // Verificar texto de confirmação
      cy.contains(/desativar|confirma|tem certeza/i).should('be.visible');
      
      // Confirmar a operação
      cy.contains('button', /DESATIVAR|SIM|CONFIRMAR/i).click();
    });

    // CRITÉRIO 2: Mensagem de sucesso é exibida após confirmação
    cy.contains(/Setor desativado com sucesso|desativado com sucesso/i, { timeout: 3000 })
      .should('be.visible');

    // Aguardar o modal fechar
    cy.get('.v-dialog').should('not.exist');

    // Aguardar atualização da lista
    cy.wait(1500);

    // CRITÉRIO 3: O setor é removido da listagem principal de setores ativos
    // Aguardar a lista atualizar e garantir que o setor não está mais presente
    cy.wait(500);
    cy.get('body').then(($body) => {
      if ($body.find('.sectors-table').length) {
        // Verificar que o setor FACOM exato não está mais na tabela
        cy.get('.sectors-table tbody tr').each(($row) => {
          cy.wrap($row).invoke('text').should('not.match', /^FACOM\s/);
        });
      }
    });

    // CRITÉRIO 4: Status do setor é atualizado para "Inativo" no banco de dados
    // Verificar navegando para a página de desativados
    cy.visit('/desativados');
    cy.wait(1000);

    // Selecionar o tipo "Setores" no filtro
    cy.get('.filters-bar .type-select').click();
    cy.get('.v-overlay--active .v-list-item').contains(/Setor/i).click();

    cy.wait(1500);

    // Verificar que o setor aparece na lista de desativados
    cy.get('body').then(($body) => {
      if ($body.find('.deactivated-table, table').length) {
        cy.contains('tr', SETOR_TESTE.codigo).should('be.visible');
      }
    });
  });
});
