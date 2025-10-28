<template>
  <div class="reports-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Histórico de Entradas</h1>
        <p class="page-subtitle">Consulte e exporte relatórios das entradas de estoque</p>
      </div>

      <!-- Conteúdo Principal -->
      <div class="content-card">
        <!-- Barra de filtros e ações -->
        <div class="filters-bar mb-4">
          <div class="filters-section">
            <!-- Linha 1: Filtros principais -->
            <div class="d-flex align-center gap-3 mb-3">
              <v-select
                v-model="filtros.categoria"
                :items="categorias"
                label="Categoria"
                variant="outlined"
                density="compact"
                class="filter-select"
                style="max-width: 200px;"
              />

              <v-select
                v-model="filtros.origem"
                :items="origens"
                label="Tipo de Origem"
                variant="outlined"
                density="compact"
                class="filter-select"
                style="max-width: 200px;"
              />

              <v-text-field
                v-model="filtros.nome_item"
                label="Nome do Item"
                variant="outlined"
                density="compact"
                class="search-field"
                style="max-width: 300px;"
                prepend-inner-icon="mdi-magnify"
              />

              <v-spacer />

              <!-- Botões de exportação -->
              <v-btn
                variant="outlined"
                class="export-btn pdf-btn"
                @click="exportarPDF"
                prepend-icon="mdi-file-pdf-box"
              >
                Exportar PDF
              </v-btn>
              <v-btn
                variant="outlined" 
                class="export-btn excel-btn"
                @click="exportarPlanilha"
                prepend-icon="mdi-file-excel"
              >
                Exportar Excel
              </v-btn>
            </div>

            <!-- Linha 2: Datas e documento -->
            <div class="d-flex align-center gap-3 mb-3">
              <v-text-field
                v-model="filtros.data_inicio"
                label="Data Inicial *"
                type="date"
                variant="outlined"
                density="compact"
                class="date-field"
                style="max-width: 200px;"
                :error="erros.data_inicio"
                :error-messages="erros.data_inicio ? 'Campo obrigatório' : ''"
              />

              <v-text-field
                v-model="filtros.data_fim"
                label="Data Final *"
                type="date"
                variant="outlined"
                density="compact"
                class="date-field"
                style="max-width: 200px;"
                :error="erros.data_fim"
                :error-messages="erros.data_fim ? 'Campo obrigatório' : ''"
              />

              <v-text-field
                v-model="filtros.documento_origem"
                label="Documento de Origem"
                variant="outlined"
                density="compact"
                class="search-field"
                style="max-width: 300px;"
              />

              <v-spacer />

              <!-- Botões de ação -->
              <v-btn
                variant="outlined"
                color="grey"
                @click="limparFiltros"
                class="action-btn"
              >
                Limpar
              </v-btn>
              <v-btn
                color="primary"
                @click="buscar"
                class="action-btn search-btn"
              >
                Buscar
              </v-btn>
            </div>
          </div>
        </div>

        <!-- Conteúdo Principal -->
        <div class="table-container">
          <!-- Loader -->
          <div v-if="loading" class="text-center pa-8">
            <v-progress-circular color="primary" indeterminate />
          </div>

          <!-- Tabela -->
          <v-table v-else-if="entradasFiltradas.length !== 0" class="reports-table">
            <thead>
              <tr class="table-header">
                <th class="text-left table-header-cell">Nome do Item</th>
                <th class="text-left table-header-cell">Quantidade</th>
                <th class="text-left table-header-cell">Lote</th>
                <th class="text-left table-header-cell">Data Entrada</th>
                <th class="text-left table-header-cell">Vencimento</th>
                <th class="text-left table-header-cell">Origem</th>
                <th class="text-left table-header-cell">Documento</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in pageItems" :key="index" class="table-row">
                <td class="table-cell">{{ item.item_nome }}</td>
                <td class="table-cell">{{ item.quantidade }}</td>
                <td class="table-cell">{{ item.lote }}</td>
                <td class="table-cell">{{ item.data_entrada }}</td>
                <td class="table-cell">{{ item.validade }}</td>
                <td class="table-cell">{{ item.origem }}</td>
                <td class="table-cell">{{ item.documento_origem }}</td>
              </tr>
            </tbody>
          </v-table>

          <!-- Mensagens de erro ou vazio -->
          <div v-else class="text-center pa-8">
            <p v-if="errorMessage" class="text-body-1">
              Um erro ocorreu no sistema, tente novamente mais tarde
            </p>
            <p v-else class="text-body-1">
              Nenhum dado encontrado para os filtros aplicados
            </p>
          </div>

          <!-- Footer com paginação -->
          <div v-if="entradasFiltradas.length !== 0" class="table-footer">
            <div class="d-flex align-center justify-space-between pa-4">
              <div class="d-flex align-center gap-2">
                <span class="text-body-2">Itens por página:</span>
                <v-select
                  v-model="itemsPerPage"
                  :items="[10, 25, 50]"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="width: 70px;"
                  @update:model-value="updatePagination"
                />
              </div>
              
              <div class="text-body-2">
                {{ Math.min((currentPage - 1) * itemsPerPage + 1, totalItems) }} - {{ Math.min(currentPage * itemsPerPage, totalItems) }} de {{ totalItems }}
              </div>
              
              <v-pagination
                v-model="currentPage"
                :length="totalPages"
                :total-visible="5"
                density="compact"
                @update:model-value="updatePageItems"
              />
            </div>
          </div>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import apiRelatorio from '@/services/apiRelatorio'

interface EntradaEstoque {
  item_nome: string
  quantidade: number
  data_entrada: string
  origem: string
  documento_origem: string
  validade: string
  lote: string
}

const entradas = ref<EntradaEstoque[]>([])
const entradasFiltradas = ref<EntradaEstoque[]>([])
const pageItems = ref<EntradaEstoque[]>([])
const loading = ref(false)
const errorMessage = ref(false)
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const totalPages = ref(0)

const filtros = ref({
  categoria: '',
  origem: '',
  data_inicio: '',
  data_fim: '',
  nome_item: '',
  documento_origem: ''
})

const erros = ref({
  data_inicio: false,
  data_fim: false
})

const categorias = ['Material', 'Farmacológico', 'Medicamento Veterinário']
const origens = ['Compra', 'Devolução', 'Empréstimo']

async function buscar() {
  // Validação campos obrigatórios
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim = !filtros.value.data_fim

  if (erros.value.data_inicio || erros.value.data_fim) {
    return
  }

  loading.value = true
  errorMessage.value = false

  try {
    let tipo_item: 'material' | 'farmacologico' | 'medicamento_vet' | undefined
    switch (filtros.value.categoria) {
      case 'Material': tipo_item = 'material'; break
      case 'Farmacológico': tipo_item = 'farmacologico'; break
      case 'Medicamento Veterinário': tipo_item = 'medicamento_vet'; break
      default: tipo_item = undefined
    }

    // Não enviamos os filtros de origem e nome_item para a API.
    // Faremos a filtragem desses campos localmente.
    const { success, data } = await apiRelatorio.getRelatorioEntradas({
      data_inicio: formatarDataParaApi(filtros.value.data_inicio),
      data_fim: formatarDataParaApi(filtros.value.data_fim),
      categoria: tipo_item,
    })

    if (success && data) {
      entradas.value = data.map((item: any) => ({
        item_nome: item.nome_item,
        quantidade: item.quantidade_entrada,
        data_entrada: item.data_entrada,
        origem: item.tipo_entrada,
        validade: item.validade,
        lote: item.lote,
        documento_origem: item.documento_origem
      }))

      // Aplicar todos os filtros de texto localmente
      entradasFiltradas.value = entradas.value.filter(e => {
        const contemDocumento = !filtros.value.documento_origem ||
          e.documento_origem.toLowerCase().includes(filtros.value.documento_origem.toLowerCase())

        const contemOrigem = !filtros.value.origem ||
          e.origem.toLowerCase() === filtros.value.origem.toLowerCase()

        // Novo filtro para Nome do Item (agora local)
        const contemNomeItem = !filtros.value.nome_item ||
          e.item_nome.toLowerCase().includes(filtros.value.nome_item.toLowerCase())

        return contemDocumento && contemOrigem && contemNomeItem
      })

      // Atualizar paginação
      totalItems.value = entradasFiltradas.value.length
      totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
      currentPage.value = 1
      updatePageItems()
    } else {
      entradas.value = []
      entradasFiltradas.value = []
      pageItems.value = []
      totalItems.value = 0
      totalPages.value = 0
    }
  } catch (error) {
    console.error('Erro ao buscar relatório:', error)
    errorMessage.value = true
    entradas.value = []
    entradasFiltradas.value = []
    pageItems.value = []
    totalItems.value = 0
    totalPages.value = 0
  } finally {
    loading.value = false
  }
}

function limparFiltros() {
  filtros.value = {
    categoria: '',
    origem: '',
    data_inicio: '',
    data_fim: '',
    nome_item: '',
    documento_origem: ''
  }
  entradas.value = []
  entradasFiltradas.value = []
  pageItems.value = []
  totalItems.value = 0
  totalPages.value = 0
  currentPage.value = 1
  erros.value.data_inicio = false
  erros.value.data_fim = false
  errorMessage.value = false
}

function updatePageItems() {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  pageItems.value = entradasFiltradas.value.slice(start, end)
}

function updatePagination() {
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
  currentPage.value = 1
  updatePageItems()
}

function exportarPDF() {
  if (entradasFiltradas.value.length === 0) {
    alert('Não há dados para exportar')
    return
  }
  
  const dataHoje = new Date().toISOString().split('T')[0]
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Relatório - Entradas de Estoque', 14, 22)
  const tableColumn = ['Item', 'Qtd', 'Lote', 'Data', 'Vencimento', 'Origem', 'Documento']
  const tableRows = entradasFiltradas.value.map(item => [
    item.item_nome,
    item.quantidade.toString(),
    item.lote,
    item.data_entrada,
    item.validade,
    item.origem,
    item.documento_origem
  ])
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 30
  })
  doc.save(`relatorio_entradas_estoque_${dataHoje}.pdf`)
}

function exportarPlanilha() {
  if (entradasFiltradas.value.length === 0) {
    alert('Não há dados para exportar')
    return
  }
  
  const dataHoje = new Date().toISOString().split('T')[0]
  const data = entradasFiltradas.value.map(item => ({
    'Item': item.item_nome,
    'Quantidade Entrada': item.quantidade,
    'Lote Correspondente': item.lote,
    'Data da Entrada': item.data_entrada,
    'Vencimento': item.validade,
    'Origem da Entrada': item.origem,
    'Documento de Origem': item.documento_origem
  }))
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Entradas')
  XLSX.writeFile(workbook, `relatorio_entradas_estoque_${dataHoje}.xlsx`)
}

function formatarDataParaApi(data: string): string {
  if (!data) return ''
  const [ano, mes, dia] = data.split('-')
  return `${dia}-${mes}-${ano}`
}

// watch para limpar erros automaticamente
// watch para limpar erros automaticamente
watch(() => filtros.value.data_inicio, (newVal) => {
  if (newVal) erros.value.data_inicio = false
})

watch(() => filtros.value.data_fim, (newVal) => {
  if (newVal) erros.value.data_fim = false
})
</script>

<style scoped>
.reports-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.reports-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 40px;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 93%;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  margin-top: 60px;
  margin-left: 20px;
}

.filters-bar {
  background: white;
  padding-top: 100px;
  margin-bottom: 0px;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  margin: 30px;
  position: relative;
}

.filters-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
}

.filter-select {
  background-color: #fafafa;
  border-radius: 8px;
}



.search-field .v-field--focused {
  box-shadow: 0 6px 20px rgba(74, 144, 164, 0.25) !important;
  transform: translateY(-2px);
}

.search-field .v-field:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.date-field {
  background-color: #fafafa;
  border-radius: 8px;
}

.export-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  transition: all 0.2s ease;
  border: 1px solid #e0e0e0;
}

.pdf-btn {
  color: #d32f2f;
  border-color: #d32f2f;
}

.pdf-btn:hover {
  background-color: #d32f2f;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(211, 47, 47, 0.3);
}

.excel-btn {
  color: #2e7d32;
  border-color: #2e7d32;
}

.excel-btn:hover {
  background-color: #2e7d32;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.action-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  transition: all 0.2s ease;
  min-width: 100px;
}

.search-btn {
  background-color: #1887B4;
  box-shadow: 0 3px 12px rgba(24, 135, 180, 0.3);
}

.search-btn:hover {
  background-color: #156a8f;
  box-shadow: 0 6px 20px rgba(24, 135, 180, 0.4);
  transform: translateY(-2px);
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
}

.reports-table {
  background: white;
}

.table-header {
  background-color: #f5f5f5;
}

.table-header-cell {
  font-weight: 600;
  font-size: 14px;
  color: #424242;
  padding: 16px 12px;
  border-bottom: 2px solid #e0e0e0;
}

.table-row {
  border-bottom: 1px solid #e0e0e0;
}

.table-row:hover {
  background-color: #f8f9fa;
}

.table-cell {
  padding: 12px;
  font-size: 14px;
  color: #424242;
}

.table-footer {
  border-top: 1px solid #e0e0e0;
  background: linear-gradient(180deg, #fafbfc 0%, #f4f6f8 100%);
  min-height: 60px;
  position: relative;
}

.gap-2 {
  gap: 8px;
}

.gap-3 {
  gap: 12px;
}

/* Estilo específico para corresponder à imagem */
.v-table > .v-table__wrapper > table > thead > tr > th {
  background-color: #f5f5f5 !important;
  font-weight: 600 !important;
  color: #424242 !important;
}

.v-table > .v-table__wrapper > table > tbody > tr:hover {
  background-color: #f8f9fa !important;
}

/* Garantir que o container do Vuetify não interfira no fundo */
.v-application {
  background-color: #f5f5f5 !important;
}

/* Ajustes específicos para o layout sobreposto */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Paginação */
.v-pagination .v-btn {
  margin: 0 2px !important;
}

/* Efeitos adicionais de sobreposição */
.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background-color: #f8f9fa !important;
  transform: translateZ(0);
  box-shadow: inset 0 0 0 1px rgba(74, 144, 164, 0.1);
}

/* Animação suave para elementos carregando */
.text-center.pa-8 {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin: 20px 0;
}

/* Estilo da paginação com efeito de sobreposição */
.v-pagination .v-btn {
  transition: all 0.2s ease;
}

.v-pagination .v-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Estilos dos campos de formulário */
:deep(.v-field--variant-outlined) {
  background-color: #fafafa;
  border-radius: 8px;
}

:deep(.v-field--variant-outlined .v-field__outline) {
  border-color: #e0e0e0;
}

:deep(.v-field--variant-outlined.v-field--focused .v-field__outline) {
  border-color: #1887B4;
  border-width: 2px;
}

:deep(.v-label) {
  color: #424242;
  font-weight: 500;
}

:deep(.v-field--variant-outlined .v-field__input) {
  padding: 12px 16px;
  font-size: 14px;
}

/* Ajustes para mobile responsivo */
@media (max-width: 768px) {
  .filters-section .d-flex {
    flex-direction: column !important;
    gap: 12px !important;
  }

  .export-btn,
  .action-btn {
    width: 100% !important;
  }

  .reports-page {
    padding: 10px 0;
  }

  .page-header,
  .filters-bar,
  .table-container {
    margin-left: -8px;
    margin-right: -8px;
    border-radius: 0;
  }

  @media (min-width: 769px) {
    .page-header,
    .filters-bar,
    .table-container {
      margin-left: 0;
      margin-right: 0;
      border-radius: 8px;
    }
  }
}
</style>