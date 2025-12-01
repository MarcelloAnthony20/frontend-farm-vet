/**
 * CT-FOR-001: Cadastro de Fornecedor Válido
 * 
 * Requisito: RF-FOR-01
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Cadastro de um novo fornecedor com todos os campos preenchidos com valores válidos
 * 
 * Pré-condição: Usuário autenticado no sistema
 */

describe('CT-FOR-001: Cadastro de Fornecedor Válido', () => {
  // Dados do caso de teste CT-FOR-001
  const FORNECEDOR_VALIDO = {
    nome: 'Farmacêutica Saúde Ltda',
    cnpj: '12345678000195',
    telefone: '6733334444',
    email: 'contato@farmaceuticasaude.com.br'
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

  it('Deve cadastrar fornecedor, exibir mensagem de sucesso, fechar formulário e verificar persistência', () => {
    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 3000 }).should('exist');

    // Clicar no botão "Adicionar Fornecedor" ou "Novo Fornecedor"
    cy.contains('button', /Adicionar Fornecedor|Novo Fornecedor|Adicionar/i).should('be.visible').click();

    // Verificar que o modal de cadastro foi aberto
    cy.get('.v-dialog').should('be.visible');
    cy.get('.supplier-form-dialog, .fornecedor-form-dialog').should('be.visible');
    cy.contains('.dialog-title', /Adicionar Fornecedor|Novo Fornecedor/i).should('be.visible');

    // Preencher os campos dentro do modal
    cy.get('.v-dialog').within(() => {
      // Preencher os campos usando eq() pela ordem: Nome, Telefone, Email, CNPJ
      cy.get('input').eq(0).clear().type(FORNECEDOR_VALIDO.nome); // Nome do Fornecedor
      cy.get('input').eq(1).clear().type(FORNECEDOR_VALIDO.telefone); // Telefone
      cy.get('input').eq(2).clear().type(FORNECEDOR_VALIDO.email); // Email
      cy.get('input').eq(3).clear().type(FORNECEDOR_VALIDO.cnpj); // CNPJ
      
      // Clicar no botão "ADICIONAR"
      cy.contains('button', 'ADICIONAR').click();
    });

    // CRITÉRIO 1: Mensagem de sucesso é exibida
    cy.contains(/Fornecedor cadastrado com sucesso|cadastrado com sucesso|adicionado com sucesso/i, { timeout: 3000 })
      .should('be.visible');

    // CRITÉRIO 2: Formulário é fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar a lista atualizar
    cy.wait(1000);

    // CRITÉRIO 3 e 4: Novo fornecedor aparece na lista com dados corretos
    cy.get('.suppliers-table', { timeout: 3000 }).should('be.visible');
    cy.contains('tr', FORNECEDOR_VALIDO.nome).should('be.visible');
    cy.contains(FORNECEDOR_VALIDO.email).should('be.visible');
  });

  it('Deve validar que todos os campos estão vazios ao abrir o modal', () => {
    // Clicar no botão de adicionar
    cy.contains('button', /Adicionar Fornecedor|Novo Fornecedor/i).click();

    // Verificar que todos os campos estão vazios
    cy.get('.v-dialog').within(() => {
      cy.get('input').each(($input) => {
        cy.wrap($input).should('have.value', '');
      });
    });
  });
});
