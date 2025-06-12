// cypress/e2e/relatorio_saidas.cy.ts

// 1. Tipagem para os dados de saída, aproveitando o TypeScript
interface Saida {
  id: number;
  nomeItem: string;
  valorUnitario: string;
  quantidade: number;
  dataSaida: string; // Formato: 'YYYY-MM-DD'
  setorSaida: string;
  fichaAnimal: string;
  valorTotal: string;
  categoria: string;
}

// 2. Função que armazena e retorna os dados de teste (substitui o fixture .json)
const getMockSaidasData = (): Saida[] => {
  return [
    {
      id: 2,
      nomeItem: "Seringa 10ml",
      valorUnitario: "R$ 2,00",
      quantidade: 10,
      dataSaida: "2025-06-02",
      setorSaida: "Centro Cirúrgico",
      fichaAnimal: "FC-456789",
      valorTotal: "R$ 20,00",
      categoria: "Materiais"
    },
    {
      id: 1,
      nomeItem: "Dipirona 500mg",
      valorUnitario: "R$ 10,50",
      quantidade: 2,
      dataSaida: "2025-06-05",
      setorSaida: "Enfermaria",
      fichaAnimal: "FC-102030",
      valorTotal: "R$ 21,00",
      categoria: "Analgésicos"
    },
    {
      id: 3,
      nomeItem: "Gaze Estéril",
      valorUnitario: "R$ 5,00",
      quantidade: 5,
      dataSaida: "2025-06-08",
      setorSaida: "Centro Cirúrgico",
      fichaAnimal: "FC-112233",
      valorTotal: "R$ 25,00",
      categoria: "Materiais"
    }
  ];
};

/**
 * Função auxiliar para preencher os campos de data obrigatórios.
 * @param dataInicial A data inicial no formato 'YYYY-MM-DD'.
 * @param dataFinal A data final no formato 'YYYY-MM-DD'.
 */
const preencherDatasObrigatorias = (dataInicial: string = '2025-06-01', dataFinal: string = '2025-06-12'): void => {
  cy.contains('label', 'Data Inicial *').parent().find('input[type="date"]').type(dataInicial);
  cy.contains('label', 'Data Final *').parent().find('input[type="date"]').type(dataFinal);
};

// 3. Suíte de testes para a tela de Histórico de Saídas
describe('Testes da Tela de Histórico de Saídas', () => {

  beforeEach(() => {
    // Intercepta a chamada da API e responde com os dados da nossa função local
    cy.intercept('GET', '/api/saidas**', {
      statusCode: 200,
      body: getMockSaidasData()
    }).as('getSaidas');

    cy.visit('/relatorios/saida'); // Ajuste a URL se for diferente
  });

  it('FarmVet_REL_03RELMS-03: Deve filtrar saídas por intervalo de datas', () => {
    cy.contains('button', 'Buscar').click();
    cy.contains('Campo obrigatório').should('be.visible');

    preencherDatasObrigatorias('2025-06-01', '2025-06-10');
    cy.contains('button', 'Buscar').click();

    cy.get('.v-data-table__td.v-data-table-column--align-start').should('be.visible');
  });

  it('FarmVet_REL_03RELMS-02: Deve validar a ordenação por data (versão simples)', () => {
    // Prepara a tabela com os dados
    preencherDatasObrigatorias();
    cy.contains('button', 'Buscar').click();


    // Função para converter data 'DD/MM/AAAA' em um objeto Date para comparação
    const parseDate = (dateString: string): Date => {
      const [day, month, year] = dateString.split('/');
      return new Date(`${year}-${month}-${day}`);
    };

    // Pega o texto da data da primeira linha
    cy.get('tbody tr').first().find('td:nth-child(4)').invoke('text').then((primeiraDataTexto) => {

      // Pega o texto da data da segunda linha
      cy.get('tbody tr').eq(1).find('td:nth-child(4)').invoke('text').then((segundaDataTexto) => {

        // Converte os textos em datas comparáveis
        const primeiraData = parseDate(primeiraDataTexto);
        const segundaData = parseDate(segundaDataTexto);

        // Verificação: Confirma se a primeira data é menor ou igual à segunda
        expect(primeiraData.getTime()).to.be.lte(segundaData.getTime());
      });
    });
  });

  // it('FarmVet_REL_03RELMS-04: Deve filtrar saídas por setor', () => {
  //   preencherDatasObrigatorias();
  //
  //   cy.contains('label', 'Setor de Saída').parent().click();
  //   cy.get('.v-list-item-title').contains('Centro Cirúrgico').click();
  //
  //   cy.contains('button', 'Buscar').click();
  //   cy.wait('@getSaidas');
  //
  //   cy.get('.custom-table tbody tr').should('have.length', 2); // Esperamos 2 resultados para "Centro Cirúrgico"
  //   cy.get('.custom-table tbody tr').each(($row) => {
  //     cy.wrap($row).find('td:nth-child(5)').should('contain.text', 'Centro Cirúrgico'); // Coluna 5: Setor
  //   });
  // });
  //
  // it('FarmVet_REL_03RELMS-06: Deve filtrar saídas por nome do item', () => {
  //   preencherDatasObrigatorias();
  //   const nomeItem = 'Dipirona';
  //
  //   cy.contains('label', 'Nome do Item').parent().find('input').type(nomeItem);
  //   cy.contains('button', 'Buscar').click();
  //   cy.wait('@getSaidas');
  //
  //   cy.get('.custom-table tbody tr').should('have.length', 1);
  //   cy.get('.custom-table tbody tr').find('td:nth-child(1)').should('contain.text', nomeItem); // Coluna 1: Nome do Item
  // });
  //
  // it('FarmVet_REL_03RELMS-07: Deve filtrar saídas por ficha clínica', () => {
  //   preencherDatasObrigatorias();
  //   const fichaClinica = 'FC-102030';
  //
  //   cy.contains('label', 'Ficha Clínica').parent().find('input').type(fichaClinica);
  //   cy.contains('button', 'Buscar').click();
  //   cy.wait('@getSaidas');
  //
  //   cy.get('.custom-table tbody tr').should('have.length', 1);
  //   cy.get('.custom-table tbody tr').find('td:nth-child(6)').should('contain.text', fichaClinica); // Coluna 6: Ficha do Animal
  // });
  //
  // it('FarmVet_REL_03RELMS-08: Deve filtrar saídas por categoria do item', () => {
  //   preencherDatasObrigatorias();
  //
  //   // Altere o nome da categoria para um que exista na sua aplicação
  //   const categoria = 'Analgésicos';
  //   cy.contains('label', 'Categoria').parent().click();
  //   cy.get('.v-list-item-title').contains(categoria).click();
  //
  //   cy.contains('button', 'Buscar').click();
  //
  //   // A verificação mais importante é se a requisição foi feita com o parâmetro correto
  //   cy.wait('@getSaidas').its('request.query').should('include', { 'categoria': categoria });
  //   cy.get('.custom-table tbody tr').should('have.length', 1);
  // });
  //
  //
  // it('FarmVet_REL_03RELMS-09 e 10: Deve habilitar os botões de exportação após a busca', () => {
  //   preencherDatasObrigatorias();
  //   cy.contains('button', 'Buscar').click();
  //   cy.wait('@getSaidas');
  //
  //   cy.contains('button', 'Exportar PDF').should('be.visible').and('not.be.disabled');
  //   cy.contains('button', 'Exportar Planilha').should('be.visible').and('not.be.disabled');
  //
  //   // Teste simples de clique para garantir que nenhuma exceção é lançada
  //   cy.contains('button', 'Exportar PDF').click();
  //   cy.contains('button', 'Exportar Planilha').click();
  // });




});
