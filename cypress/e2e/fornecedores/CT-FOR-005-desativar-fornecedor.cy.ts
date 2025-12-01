/**
 * CT-FOR-005: Desativação de Fornecedor
 * 
 * Requisito: RF-FOR-03
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Desativação bem-sucedida de um fornecedor ativo através da interface,
 * com confirmação de modal e verificação de remoção da lista principal
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "FAMEZ Fornecimentos" previamente cadastrado e ativo
 * 
 * Critérios de Aceitação:
 * 1. Modal de confirmação é exibido ao clicar em "Desativar"
 * 2. Ao confirmar, mensagem de sucesso é exibida
 * 3. Fornecedor é removido da lista principal de fornecedores ativos
 * 4. Fornecedor aparece na página de desativados (/desativados) com tipo "Fornecedores"
 */

describe('CT-FOR-005: Desativação de Fornecedor', () => {
  // Dados do caso de teste CT-FOR-005
  const FORNECEDOR = 'Farmacêutica Saúde Ltda';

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
    
    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 3000 }).should('be.visible');
  });

  it('Deve desativar fornecedor e verificar remoção da lista', () => {
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');

    // Localizar fornecedor dos seeds
    cy.contains('tr', FORNECEDOR).within(() => {
      cy.get('.gear-btn').click();
    });

    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-delete').click();
    });

    // Confirmar
    cy.get('.v-dialog').should('be.visible').within(() => {
      cy.contains('button', /DESATIVAR|CONFIRMAR|SIM/i).click();
    });

    // Verificar sucesso
    cy.contains(/desativado com sucesso/i, { timeout: 3000 }).should('be.visible');
    cy.wait(1000);

    // Verificar remoção da lista
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR).should('not.exist');
    });

    // Verificar em desativados
    cy.visit('/desativados');
    cy.get('.type-select').click();
    cy.get('.v-overlay .v-list-item').contains(/Fornecedores/i).click();
    cy.wait(1000);

    cy.get('.deactivated-table').within(() => {
      cy.contains('tr', FORNECEDOR).should('be.visible');
    });
  });
});
