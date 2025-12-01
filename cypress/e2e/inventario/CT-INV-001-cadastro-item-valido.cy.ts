/**
 * CT-INV-001: Cadastro de Item Válido
 * 
 * Requisito: RF-INV-01
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Cadastro de um novo item no inventário com todos os campos 
 * obrigatórios preenchidos com valores válidos
 */

/**
 * CT-INV-001: Cadastro de Item Válido
 * 
 * Requisito: RF-INV-01
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Cadastro de novo item com todos os campos obrigatórios
 */

describe('CT-INV-001: Cadastro de Item Válido', () => {
  // Dados do caso de teste CT-INV-002 (primeiro cadastro válido na documentação)
  const ITEM_VALIDO = {
    nome: 'Paracetamol 500mg',
    estoqueMinimo: '10',
    unidade: 'CX 50.00 UN',
    codigoCatmat: '123456',
    grupo: 'Medicamento humano',
    descricaoCompleta: 'Caixa de Medicamento paracetamol com 50 unidades, comprimidos revestidos.'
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
    
    cy.visit('/inventario/adicionar');
  });

  it('Deve cadastrar um novo item com campos básicos válidos', () => {
    // Preencher Nome
    cy.contains('label', 'Nome do item').parent().find('input')
      .type(ITEM_VALIDO.nome, { force: true });

    // Preencher Estoque Mínimo
    cy.contains('label', 'Definir Estoque Mínimo').parent().find('input')
      .type(ITEM_VALIDO.estoqueMinimo);

    // Selecionar Unidade
    cy.contains('label', 'Unidade').parent().find('input').click({ force: true });
    cy.get('.v-list-item').contains(ITEM_VALIDO.unidade).click();

    // Preencher Código CATMAT
    cy.contains('label', 'Código CATMAT').parent().find('input')
      .type(ITEM_VALIDO.codigoCatmat);

    // Selecionar Grupo
    cy.contains('label', 'Grupo').parent().find('div').eq(0).click();
    cy.wait(500);
    cy.contains(ITEM_VALIDO.grupo).click();

    // Preencher Descrição Completa
    cy.contains('label', 'Descrição Completa').parent().find('textarea')
      .type(ITEM_VALIDO.descricaoCompleta);

    // Salvar
    cy.get('button[type="submit"]').click();

    // Verificar sucesso e redirecionamento
    cy.contains(/adicionado com sucesso/i, { timeout: 3000 }).should('be.visible');
    cy.url({ timeout: 3000 }).should('include', '/inventario');
    
    // Buscar pelo item cadastrado (pode estar em qualquer página)
    cy.get('table', { timeout: 3000 }).should('be.visible');
    
    // Usar campo de busca para encontrar o item
    cy.get('input[type="text"]').first().clear().type(ITEM_VALIDO.nome);
    cy.wait(1000);
    
    // Verificar que o item aparece nos resultados da busca
    cy.contains('td', ITEM_VALIDO.nome).should('be.visible');
  });
});
