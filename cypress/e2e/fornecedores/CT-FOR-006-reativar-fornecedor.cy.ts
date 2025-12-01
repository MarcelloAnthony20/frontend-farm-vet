/**
 * CT-FOR-006: Reativação de Fornecedor
 * 
 * Requisito: RF-FOR-04
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Reativação bem-sucedida de um fornecedor previamente desativado
 * através da interface de desativados, com confirmação de modal e verificação
 * de retorno à lista principal
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "FAMEZ" previamente cadastrado e desativado
 * 
 * Critérios de Aceitação:
 * 1. Modal de confirmação é exibido ao clicar em "Reativar"
 * 2. Ao confirmar, mensagem de sucesso é exibida
 * 3. Fornecedor é removido da lista de desativados
 * 4. Fornecedor reaparece na listagem principal de fornecedores ativos
 */

describe('CT-FOR-006: Reativação de Fornecedor', () => {
  // Dados do caso de teste CT-FOR-006
  const FORNECEDOR = 'Farmacêutica Saúde Ltda';
  const FORNECEDOR_CNPJ = '12345678000195';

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
    // Desativar o fornecedor do seed para preparar o teste
    cy.request({
        method: 'DELETE',
        url: `${apiUrl}/fornecedores/delete/${FORNECEDOR_CNPJ}`,
      failOnStatusCode: false
    });

    cy.visit('/desativados');
    
    cy.contains('.page-title', 'Desativados', { timeout: 3000 }).should('be.visible');    // Selecionar "Fornecedores" no dropdown
    cy.get('.type-select').click();
    cy.get('.v-overlay .v-list').should('be.visible');
    cy.get('.v-overlay .v-list-item').contains(/Fornecedores/i).click();
    
    // Aguardar a lista carregar
    cy.wait(1500);
  });

  it('Deve reativar fornecedor e verificar retorno à lista ativa', () => {
    // Localizar fornecedor
    cy.get('.deactivated-table tbody', { timeout: 3000 }).within(() => {
      cy.contains('tr', FORNECEDOR).within(() => {
        cy.get('.reactivate-btn').click();
      });
    });

    // Confirmar reativação
    cy.get('.v-dialog').should('be.visible').within(() => {
      cy.contains('button', /REATIVAR/i).click();
    });

    // Verificar sucesso
    cy.contains(/reativado com sucesso/i, { timeout: 3000 }).should('be.visible');
    cy.wait(1000);

    // Verificar retorno à lista ativa
    cy.visit('/fornecedores');
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');
    cy.contains('tr', FORNECEDOR).should('be.visible');
  });
});
