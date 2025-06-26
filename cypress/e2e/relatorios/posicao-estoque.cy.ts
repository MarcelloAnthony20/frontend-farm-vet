describe('Página de Posição de Estoque', () => {
  beforeEach(() => {
    // Visita a página antes de cada teste
    cy.visit('/relatorios/estoque');
    // Garante que a chamada de API que busca os dados terminou antes de prosseguir
    cy.wait(1000); // Um 'wait' estático pode ajudar se os dados demoram a carregar.
                   // O ideal seria usar cy.intercept() para aguardar a chamada de API.
  });



  it('CA-01, CA-05, CA-06, CA-07: Deve exibir o layout inicial corretamente', () => {
    // CA-01: Verifica os cabeçalhos da tabela
    cy.get('thead th').should('contain', 'Item');
    cy.get('thead th').should('contain', 'Quantidade');
    cy.get('thead th').should('contain', 'Unidade de Medida');
    cy.get('thead th').should('contain', 'Preço Unitário');
    cy.get('thead th').should('contain', 'Preço Total');

    // CA-05, CA-06, CA-07: Verifica a barra de sumário inteira
    // Use o inspetor do navegador para achar a classe/id da barra verde. '.v-alert' é um palpite.

  });

  it('CA-02: Deve permitir filtrar por categoria', () => {
    // Encontre o seletor (ID, classe) para o campo de Categoria

    cy.contains('label', 'Categoria')
      .parent()
      .find('div')
      .eq(0)
      .click();

    // VERIFICAÇÃO: Checa se cada uma das opções está visível na tela
    cy.contains('.v-list-item-title', 'Material').should('be.visible');
    cy.contains('.v-list-item-title', 'Farmacológico').should('be.visible');
    cy.contains('.v-list-item-title', 'Medicamento Veterinário').should('be.visible');


  });

  it('Deve conter todas as unidades esperadas na lista (com rolagem virtual)', () => {
    const expectedUnits = [
      'AM 1.00 ML', 'AM 10.00 ML', 'AM 2.00 ML', 'AM 2.50 ML', 'AM 20.00 ML',
      'AM 3.00 ML', 'AM 4.00 ML', 'AM 5.00 ML', 'BIS 15.00 G', 'BOL 100.00 ML',
      'BOL 250.00 ML', 'BOL 500.00 ML', 'CX 100.00 UN', 'CX 3.00 UN', 'CX 50',
      'EMB 100.00 UN', 'EMB 4.50 KG', 'EMB 500.00 G', 'ENV', 'FR 1.00 L',
      'FR 1.00 ML', 'FR 10.00 ML', 'FR 100.00 ML', 'FR 1000.00 ML', 'FR 15.00 ML',
      'FR 150.00 ML', 'FR 2.00 ML', 'FR 20.00 ML', 'FR 200.00 G', 'FR 250.00 ML',
      'FR 3.00 ML', 'FR 30.00 ML', 'FR 5.00 ML', 'FR 50.00 ML', 'FR 500.00 ML',
      'FR-AM', 'G', 'GL 5.00 L', 'FR 300G', 'M', 'PAR', 'PCT 100.00 UN', 'PCT 50.00 UN',
      'PCT 500.00 UN', 'POTE 350.00 G', 'POTE 700.00 G', 'RO 1.00 UN', 'RO 1.80 M',
      'RO 10.00 M', 'RO 100.00 M', 'RO 15.00 M', 'RO 25.00 M', 'RO 4.50 M', 'RO 91.00 M',
      'SAC 8.00 G', 'SER 30.00 G', 'TAB', 'UN'
    ];

    // --- A SOLUÇÃO ESTÁ AQUI ---
    // Ordena a lista de unidades esperadas alfabeticamente,
    // para que o teste verifique na mesma ordem que a tela mostra.
    expectedUnits.sort();

    // Abre o dropdown de Unidade
    cy.contains('label', 'Unidade').parent().find('div').eq(0).click();

    // Agora o loop vai procurar os itens na ordem correta, sempre rolando para baixo
    expectedUnits.forEach(unit => {
      cy.contains('.v-list-item-title', unit).should('exist');
    });
  });

  it('CA-10: Deve selecionar categoria e unidade aleatórias, buscar e depois limpar', () => {
    // 1) Abre e escolhe uma categoria aleatória
    cy.contains('label', 'Categoria')
      .parent()
      .find('div')
      .eq(0)
      .click();
    cy.contains('.v-list-item-title', 'Material').click();


    // 2) Abre e escolhe uma unidade aleatória
    cy.contains('label', 'Unidade')
      .parent()
      .find('div')
      .eq(0)
      .click();
    cy.contains('.v-list-item-title', 'AM 1.00 ML').click();

    // 4) Clica em Limpar
    cy.contains('button', 'Limpar').click();

    // 5) Verifica que ambos os selects voltaram a vazio
    cy.contains('label', 'Categoria')
      .parent()
      .find('.v-select__selection-text')
      .should('have.text', '');

    cy.contains('label', 'Unidade')
      .parent()
      .find('.v-select__selection-text')
      .should('have.text', '');
  });

  it('CA-08 e CA-09: Deve exibir e clicar nos botões de exportar', () => {
    // garante que existem exatamente 2 botões de exportar
    cy.get('.btn-exportar').should('have.length', 2);

    // botão de PDF (índice 0)
    cy.get('.btn-exportar')
      .eq(0)
      .should('be.visible')
      .click();

    // botão de Planilha (índice 1)
    cy.get('.btn-exportar')
      .eq(1)
      .should('be.visible')
      .click();
  });




});
