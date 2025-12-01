/**
 * CT-FOR-004: Edição de Fornecedor Existente com Dados Válidos
 * 
 * Requisito: RF-FOR-02
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Edição bem-sucedida de um fornecedor existente,
 * modificando múltiplos campos com valores válidos
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "Farmacêutica Saúde Ltda" previamente cadastrado no sistema
 */

describe('CT-FOR-004: Edição de Fornecedor Existente com Dados Válidos', () => {
  // Dados do caso de teste CT-FOR-004
  const FORNECEDOR_ORIGINAL = 'Farmacêutica Saúde Ltda';
  
  // Dados do caso de teste CT-FOR-004 para edição (valores originais → novos valores)
  const FORNECEDOR_EDITADO = {
    nome: 'Farmacêutica Saúde & Bem-Estar Ltda',
    telefone: '6799998888',
    email: 'vendas@farmaceuticasaude.com.br'
  };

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

  it('Deve editar fornecedor e verificar persistência das alterações', () => {
    // Aguardar lista
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');

    // Localizar fornecedor original dos seeds
    cy.contains('tr', FORNECEDOR_ORIGINAL).within(() => {
      cy.get('.gear-btn').click();
    });

    // Editar
    cy.get('.action-menu').should('be.visible').within(() => {
      cy.get('.menu-item-edit').click();
    });

    cy.get('.v-dialog').should('be.visible');

    // CRITÉRIO: Verificar que todos os campos estão editáveis
    cy.get('.v-dialog').within(() => {
      // Verificar que todos os campos são editáveis
      cy.get('input').eq(0).should('not.be.disabled'); // Nome
      cy.get('input').eq(1).should('not.be.disabled'); // Telefone
      cy.get('input').eq(2).should('not.be.disabled'); // Email
      cy.get('input').eq(3).should('not.be.disabled'); // CNPJ
      
      // Verificar que o CNPJ mantém seu valor original
      cy.get('input').eq(3).should('have.value', '12345678000195');
      
      // Alterar apenas os campos que devem ser modificados
      cy.get('input').eq(0).clear().type(FORNECEDOR_EDITADO.nome);
      cy.get('input').eq(1).clear().type(FORNECEDOR_EDITADO.telefone);
      cy.get('input').eq(2).clear().type(FORNECEDOR_EDITADO.email);
      // CNPJ não é alterado, apenas mantido
      
      cy.contains('button', 'ATUALIZAR').click();
    });

    // Verificar sucesso
    cy.contains(/atualizado com sucesso/i, { timeout: 3000 }).should('be.visible');
    cy.get('.v-dialog').should('not.exist');

    cy.wait(1000);

    // Verificar dados atualizados
    cy.contains('tr', FORNECEDOR_EDITADO.nome).should('be.visible');
    cy.contains(FORNECEDOR_EDITADO.email).should('be.visible');
  });

});
