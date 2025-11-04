<template>
  <div class="estoque-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Posição de Estoque</h1>
        <p class="page-subtitle">Consulte e gerencie a posição atual do seu estoque</p>
      </div>

      <!-- Conteúdo Principal -->
      <div class="content-card">
        <!-- Cards de Métricas -->
        <v-row class="metrics-row mb-4">
          <v-col cols="12" md="3">
            <div class="metric-card total-items">
              <div class="metric-icon-container">
                <v-icon size="48" color="#1887B4">mdi-package-variant</v-icon>
              </div>
              <div class="metric-content">
                <div class="metric-value">{{ resumo.itens.length }}</div>
                <div class="metric-label">Itens Totais</div>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="metric-card categories">
              <div class="metric-content-full">
                <div class="metric-label-header">Distribuição por Categoria</div>
                <v-row class="mt-2">
                  <v-col cols="4" class="category-stat">
                    <div class="category-badge material">
                      <v-icon size="20" color="white">mdi-cube-outline</v-icon>
                      <span class="badge-number">{{ resumo.soma_por_tipo.material }}</span>
                    </div>
                    <div class="category-name">Material</div>
                  </v-col>
                  <v-col cols="4" class="category-stat">
                    <div class="category-badge farmacologico">
                      <v-icon size="20" color="white">mdi-flask</v-icon>
                      <span class="badge-number">{{ resumo.soma_por_tipo.farmacologico }}</span>
                    </div>
                    <div class="category-name">Farmacológico</div>
                  </v-col>
                  <v-col cols="4" class="category-stat">
                    <div class="category-badge medicamento">
                      <v-icon size="20" color="white">mdi-needle</v-icon>
                      <span class="badge-number">{{ resumo.soma_por_tipo.medicamento_vet }}</span>
                    </div>
                    <div class="category-name">Med. Veterinário</div>
                  </v-col>
                </v-row>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="3">
            <div class="metric-card total-value">
              <div class="metric-icon-container">
                <v-icon size="48" color="#2e7d32">mdi-currency-usd</v-icon>
              </div>
              <div class="metric-content">
                <div class="metric-value-money">{{ formatarValorCompacto(resumo.valor_total_estoque) }}</div>
                <div class="metric-label">Valor Total</div>
              </div>
            </div>
          </v-col>
        </v-row>

        <!-- Barra de Filtros e Ações -->
        <div class="filters-bar mb-4">
          <!-- Linha 1: Filtros e Ações -->
          <v-row class="mb-3">
            <v-col cols="12" md="3">
              <v-select
                v-model="filtros.categoria"
                :items="opcoesCategoria"
                item-title="text"
                item-value="value"
                label="Filtrar por Categoria"
                variant="outlined"
                density="compact"
                hide-details
                prepend-inner-icon="mdi-filter-variant"
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-select
                v-model="filtros.unidade"
                :items="opcoesUnidade"
                item-title="text"
                item-value="value"
                label="Filtrar por Unidade"
                variant="outlined"
                density="compact"
                hide-details
                prepend-inner-icon="mdi-filter-variant"
              />
            </v-col>

            <v-col cols="12" md="6" class="d-flex align-center gap-2">
              <v-btn
                color="primary"
                @click="buscar"
                prepend-icon="mdi-magnify"
              >
                Buscar
              </v-btn>
              <v-btn
                variant="outlined"
                color="grey"
                @click="limparFiltros"
                prepend-icon="mdi-filter-remove"
              >
                Limpar Filtros
              </v-btn>
            </v-col>
          </v-row>

          <!-- Linha 2: Botões de Exportação -->
          <v-row>
            <v-col cols="12" class="d-flex gap-2 align-center">
              <span class="export-label">
                <v-icon size="20">mdi-download</v-icon>
                Exportar:
              </span>
              <v-btn
                variant="outlined"
                class="pdf-btn"
                @click="exportarPDF"
                prepend-icon="mdi-file-pdf-box"
                size="small"
              >
                PDF
              </v-btn>
              <v-btn
                variant="outlined"
                class="excel-btn"
                @click="exportarPlanilha"
                prepend-icon="mdi-file-excel"
                size="small"
              >
                Excel
              </v-btn>
            </v-col>
          </v-row>
        </div>

        <!-- Conteúdo Principal -->
        <div class="table-container">
          <!-- Loader -->
          <div v-if="loading" class="text-center pa-8">
            <v-progress-circular color="primary" indeterminate />
          </div>

          <!-- Tabela -->
          <v-table v-else-if="resumo.itens.length !== 0" class="estoque-table">
            <thead>
              <tr class="table-header">
                <th class="text-left table-header-cell">Item</th>
                <th class="text-left table-header-cell">Quantidade</th>
                <th class="text-left table-header-cell">Unidade de Medida</th>
                <th class="text-left table-header-cell">Preço Unitário</th>
                <th class="text-left table-header-cell">Preço Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in pageItems" :key="index" class="table-row">
                <td class="table-cell">{{ item.item_nome }}</td>
                <td class="table-cell">{{ item.quantidade }}</td>
                <td class="table-cell">{{ item.unidade_medida }}</td>
                <td class="table-cell">R$ {{ item.valor_unitario.toFixed(2) }}</td>
                <td class="table-cell">R$ {{ item.valor_total.toFixed(2) }}</td>
              </tr>
            </tbody>
          </v-table>

          <!-- Mensagens de erro ou vazio -->
          <div v-else class="empty-state text-center pa-8">
            <div v-if="errorMessage">
              <v-icon size="64" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
              <p class="text-h6 mb-2">Erro ao carregar estoque</p>
              <p class="text-body-2 text-grey-darken-1">Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.</p>
            </div>
            <div v-else>
              <v-icon size="64" color="primary" class="mb-4">mdi-package-variant-closed</v-icon>
              <p class="text-h6 mb-2">Nenhum item encontrado</p>
              <p class="text-body-2 text-grey-darken-1">
                {{ (filtros.categoria || filtros.unidade) ? 'Não há itens que correspondam aos filtros aplicados. Ajuste os filtros e tente novamente.' : 'Ainda não há itens cadastrados no estoque.' }}
              </p>
            </div>
          </div>

          <!-- Footer com paginação -->
          <div v-if="resumo.itens.length !== 0" class="table-footer">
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
import apiRelatorio, { PosicaoEstoqueData } from '@/services/apiRelatorio'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

const resumo = ref<PosicaoEstoqueData>({
  itens: [],
  valor_total_estoque: 0,
  soma_por_tipo: {
    material: 0,
    farmacologico: 0,
    medicamento_vet: 0
  }
})

const pageItems = ref<any[]>([])
const loading = ref(false)
const errorMessage = ref(false)
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const totalPages = ref(0)

const filtros = ref({
  categoria: '',
  unidade: ''
})

const opcoesCategoria = [
  { text: 'Todas as Categorias', value: '' },
  { text: 'Material', value: 'Material' },
  { text: 'Farmacológico', value: 'Farmacológico' },
  { text: 'Medicamento Veterinário', value: 'Medicamento Veterinário' }
]

const units = [
  'AM 1.00 ML','AM 10.00 ML','AM 2.00 ML','AM 2.50 ML','AM 20.00 ML','AM 3.00 ML','AM 4.00 ML','AM 5.00 ML',
  'BIS 15.00 G','BOL 100.00 ML','BOL 250.00 ML','BOL 500.00 ML','CX 100.00 UN','CX 3.00 UN','CX 50.00 UN',
  'EMB 100.00 UN','EMB 4.50 KG','EMB 500.00 G','ENV','FR 1.00 L','FR 1.00 ML','FR 10.00 ML','FR 100.00 ML',
  'FR 1000.00 ML','FR 15.00 ML','FR 150.00 ML','FR 2.00 ML','FR 20.00 ML','FR 200.00 G','FR 250.00 ML',
  'FR 3.00 ML','FR 30.00 ML','FR 5.00 ML','FR 50.00 ML','FR 500.00 ML','FR-AM','G','GL 5.00 L','FR 300G',
  'M','PAR','PCT 100.00 UN','PCT 50.00 UN','PCT 500.00 UN','POTE 350.00 G','POTE 700.00 G','RO 1.00 UN',
  'RO 1.80 M','RO 10.00 M','RO 100.00 M','RO 15.00 M','RO 25.00 M','RO 4.50 M','RO 91.00 M','SAC 8.00 G',
  'SER 30.00 G','TAB','UN'
]

const opcoesUnidade = [
  { text: 'Todas as Unidades', value: '' },
  ...units.map(unit => ({ text: unit, value: unit }))
]

async function carregarRelatorio() {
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

    const { success, data } = await apiRelatorio.getPosicaoEstoque(
      tipo_item,
      filtros.value.unidade || undefined
    )

    if (success && data) {
      // Calcular valor_total_estoque se não vier da API
      const valorTotalEstoque = data.valor_total_estoque ||
        data.itens.reduce((sum, item) => sum + (item.valor_total || 0), 0)

      resumo.value = {
        itens: data.itens,
        valor_total_estoque: valorTotalEstoque,
        soma_por_tipo: data.soma_por_tipo
      }

      // Atualizar paginação
      totalItems.value = resumo.value.itens.length
      totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
      currentPage.value = 1
      updatePageItems()
    } else if (success && data == null) {
      resumo.value = {
        itens: [],
        valor_total_estoque: 0,
        soma_por_tipo: { material: 0, farmacologico: 0, medicamento_vet: 0 }
      }
      pageItems.value = []
      totalItems.value = 0
      totalPages.value = 0
    } else {
      errorMessage.value = true
    }
  } catch (error) {
    console.error('Erro ao carregar posição de estoque:', error)
    errorMessage.value = true
  } finally {
    loading.value = false
  }
}

function buscar() {
  carregarRelatorio()
}

function limparFiltros() {
  filtros.value.categoria = ''
  filtros.value.unidade = ''
  carregarRelatorio()
}

function updatePageItems() {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  pageItems.value = resumo.value.itens.slice(start, end)
}

function updatePagination() {
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
  currentPage.value = 1
  updatePageItems()
}

function formatarValorCompacto(valor: number): string {
  if (valor >= 1000000000) {
    // Bilhões
    return `R$ ${(valor / 1000000000).toFixed(2)} Bi`
  } else if (valor >= 1000000) {
    // Milhões
    return `R$ ${(valor / 1000000).toFixed(2)} Mi`
  } else if (valor >= 1000) {
    // Milhares
    return `R$ ${(valor / 1000).toFixed(2)} Mil`
  } else {
    // Menor que mil
    return `R$ ${valor.toFixed(2)}`
  }
}

function exportarPDF() {
  if (resumo.value.itens.length === 0) {
    alert('Não há dados para exportar')
    return
  }

  const dataHoje = new Date().toISOString().split('T')[0]
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text('Relatório - Posição de Estoque', 14, 22)

  doc.setFontSize(12)
  doc.text(`Total de Itens: ${resumo.value.itens.length}`, 14, 32)
  doc.text(`Valor Total Estoque: R$ ${resumo.value.valor_total_estoque.toFixed(2)}`, 14, 40)

  const tableColumn = ['Item', 'Quantidade', 'Unidade de Medida', 'Preço Unitário', 'Preço Total']
  const tableRows = resumo.value.itens.map(item => [
      item.item_nome,
      item.quantidade,
      item.unidade_medida,
      `R$ ${item.valor_unitario.toFixed(2)}`,
      `R$ ${item.valor_total.toFixed(2)}`
  ])

  autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 50
  })

  doc.save(`posicao_estoque_${dataHoje}.pdf`)
}

function exportarPlanilha() {
  if (resumo.value.itens.length === 0) {
    alert('Não há dados para exportar')
    return
  }

  const dataHoje = new Date().toISOString().split('T')[0]
  const data = resumo.value.itens.map(item => ({
    Item: item.item_nome,
    Quantidade: item.quantidade,
    'Unidade de Medida': item.unidade_medida,
    'Preço Unitário': `R$ ${item.valor_unitario.toFixed(2)}`,
    'Preço Total': `R$ ${item.valor_total.toFixed(2)}`
  }))

  data.push({
    Item: 'TOTAL',
    Quantidade: resumo.value.itens.reduce((sum, item) => sum + item.quantidade, 0),
    'Unidade de Medida': '',
    'Preço Unitário': '',
    'Preço Total': `R$ ${resumo.value.valor_total_estoque.toFixed(2)}`
  })

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Posição de Estoque')
  XLSX.writeFile(workbook, `posicao_estoque_${dataHoje}.xlsx`)
}

// Atualizar itens da página quando os dados mudarem
watch(() => resumo.value.itens, () => {
  totalItems.value = resumo.value.itens.length
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
  updatePageItems()
})

onMounted(() => {
  carregarRelatorio()
})
</script>

<style scoped>
.estoque-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: relative;
}

.estoque-page::before {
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
  padding: 24px;
  padding-top: 110px;
}

.filters-bar {
  background: transparent;
  padding: 0;
  margin: 0;
  border-radius: 0;
  position: relative;
  z-index: 2;
  box-shadow: none;
}

.export-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #757575;
}

.pdf-btn {
  color: #d32f2f !important;
  border-color: #d32f2f !important;
}

.pdf-btn:hover {
  background-color: #d32f2f !important;
  color: white !important;
}

.excel-btn {
  color: #2e7d32 !important;
  border-color: #2e7d32 !important;
}

.excel-btn:hover {
  background-color: #2e7d32 !important;
  color: white !important;
}

/* Cards de Métricas */
.metrics-container {
  margin-top: 120px;
  margin-bottom: 24px;
}

.metrics-row {
  padding: 0;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  align-items: center;
  border-left: 4px solid transparent;
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.metric-card.total-items {
  border-left-color: #1887B4;
}

.metric-card.categories {
  border-left-color: #26A69A;
}

.metric-card.total-value {
  border-left-color: #2e7d32;
}

.metric-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  flex-shrink: 0;
}

.metric-content {
  flex: 1;
}

.metric-content-full {
  width: 100%;
}

.metric-value {
  font-size: 36px;
  font-weight: 700;
  color: #1887B4;
  line-height: 1;
  margin-bottom: 4px;
}

.metric-value-money {
  font-size: 28px;
  font-weight: 700;
  color: #2e7d32;
  line-height: 1;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 14px;
  color: #757575;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.metric-label-header {
  font-size: 13px;
  color: #757575;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.category-stat {
  text-align: center;
}

.category-badge {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 72px;
  height: 72px;
  border-radius: 12px;
  color: white;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.category-badge:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.category-badge .badge-number {
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.category-badge.material {
  background: linear-gradient(135deg, #5ba3b8 0%, #4a90a4 100%);
}

.category-badge.farmacologico {
  background: linear-gradient(135deg, #26A69A 0%, #00897B 100%);
}

.category-badge.medicamento {
  background: linear-gradient(135deg, #42A5F5 0%, #1E88E5 100%);
}

.category-name {
  font-size: 12px;
  color: #616161;
  font-weight: 500;
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: none;
  margin: 0;
}

.estoque-table {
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
  transition: all 0.2s ease;
}

.table-row:hover {
  background-color: #f8f9fa !important;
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
}

.gap-2 {
  gap: 8px !important;
}

.gap-3 {
  gap: 12px !important;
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

/* Ajustes para mobile responsivo */
@media (max-width: 768px) {
  .estoque-page {
    padding: 10px 0;
  }

  .page-header {
    margin-left: 8px !important;
    margin-right: 8px !important;
    width: auto !important;
  }

  .metrics-container {
    margin-top: 100px;
  }

  .metrics-row {
    padding: 0 8px;
  }

  .filters-bar {
    padding: 16px !important;
  }

  .metric-card {
    margin-bottom: 12px;
  }

  .metric-icon-container {
    margin-right: 12px;
  }

  .metric-icon-container .v-icon {
    font-size: 36px !important;
  }

  .metric-value {
    font-size: 28px;
  }

  .metric-value-money {
    font-size: 20px;
  }

  .category-badge {
    width: 60px;
    height: 60px;
    gap: 2px;
  }

  .category-badge .v-icon {
    font-size: 18px !important;
  }

  .category-badge .badge-number {
    font-size: 16px;
  }

  .content-card {
    margin-left: 8px !important;
    margin-right: 8px !important;
  }
}

/* Estado vazio */
.empty-state {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin: 20px 0;
  padding: 48px 24px !important;
}

.empty-state .v-icon {
  opacity: 0.6;
}

.empty-state .text-h6 {
  color: #424242;
  font-weight: 600;
}

.empty-state .text-body-2 {
  max-width: 400px;
  margin: 0 auto;
}
</style>