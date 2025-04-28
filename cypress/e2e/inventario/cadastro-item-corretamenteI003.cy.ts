describe('I003 - Testes de Formulário', () => {
  const preenchimento_dados = {
    nome: 'Vermífugo Oral Plus',
    estoqueMinimo: '50',
    unidade: 'AM 10.00 ML',
    codigoCatmat: '789012',
    grupo: 'Medicamento veterinário',
    remedioControlado: false,
    descricaoCompleta: 'Vermífugo de amplo espectro para uso oral em diversas espécies.',
    descricaoComplementar: 'Administrar dose única conforme peso do animal.',
    legislacao: 'Circular nº 123/2024 - Normas para vermifugação animal.',
    observacao: 'Agitar bem antes de usar.',
  };
  it('Preenche e submete o formulário com sucesso', () => {
    cy.visit('/inventario/adicionar');
    // Preenchendo o formulário
    cy.contains('label', 'Nome do item').parent().find('input').type(preenchimento_dados.nome, { force: true });
    cy.contains('label', 'Definir Estoque Mínimo').parent().find('input').type(preenchimento_dados.estoqueMinimo);
    // Clica no campo de unidade (pode ser autocomplete ou select)
    cy.contains('label', 'Unidade').parent().find('input').click({ force: true }); // força o clique para abrir o dropdown
    // Aguarda a lista e seleciona a opção correta
    cy.get('.v-list-item').contains(preenchimento_dados.unidade).click();
    cy.contains('label', 'Código CATMAT').parent().find('input').type(preenchimento_dados.codigoCatmat);
    // seleciona o grupo
    cy.contains('label', 'Grupo').parent().find('div').eq(0).click();
    cy.wait(500); // Pequeno tempo para o dropdown carregar
    cy.contains(preenchimento_dados.grupo)
      .should('be.visible')
      .click();
    // marca o switch
    if (preenchimento_dados.remedioControlado) {
      cy.contains('label', 'Remédio Controlado').parent().find('input').check();
    }
    cy.contains('label', 'Descrição Completa').parent().find('textarea').type(preenchimento_dados.descricaoCompleta);
    cy.contains('label', 'Descrição Complementar').parent().find('textarea').type(preenchimento_dados.descricaoComplementar);
    cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea').type(preenchimento_dados.legislacao);
    cy.contains('label', 'Observação').parent().find('textarea').type(preenchimento_dados.observacao);
    // sumbmissao
    cy.get('button[type="submit"]').click();
    // verifica se foi adicionado com sucesso
    cy.contains('Item adicionado com sucesso!').should('be.visible');
    cy.url().should('include', '/inventario');
    // Aguarda a lista carregar e verifica se o item está presente
    cy.get('table').should('be.visible');
    cy.contains('td', preenchimento_dados.nome).should('exist');
  });
});
