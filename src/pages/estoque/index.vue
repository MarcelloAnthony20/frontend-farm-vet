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
        <!-- Barra de filtros e ações -->
        <div class="filters-bar mb-4">
          <div class="filters-section">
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
                v-model="filtros.unidade"
                :items="units"
                label="Unidade"
                variant="outlined"
                density="compact"
                class="filter-select"
                style="max-width: 200px;"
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

        <!-- Resumo Estilo Moderno -->
        <div class="summary-card mb-4">
          <div class="d-flex align-center justify-space-between">
            <div class="summary-item">
              <div class="summary-number">{{ resumo.itens.length }}</div>
              <div class="summary-label">Itens Totais</div>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-categories">
              <div class="category-item">
                <span class="category-label">Material:</span>
                <span class="category-value">{{ resumo.soma_por_tipo.material }}</span>
              </div>
              <div class="category-item">
                <span class="category-label">Farmacológico:</span>
                <span class="category-value">{{ resumo.soma_por_tipo.farmacologico }}</span>
              </div>
              <div class="category-item">
                <span class="category-label">Medicamento Veterinário:</span>
                <span class="category-value">{{ resumo.soma_por_tipo.medicamento_vet }}</span>
              </div>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-item">
              <div class="summary-number text-success">R$ {{ resumo.valor_total_estoque.toFixed(2) }}</div>
              <div class="summary-label">Valor Total</div>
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
          <div v-else class="text-center pa-8">
            <p v-if="errorMessage" class="text-body-1">
              Um erro ocorreu no sistema, tente novamente mais tarde
            </p>
            <p v-else class="text-body-1">
              Nenhum item encontrado para os filtros aplicados
            </p>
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

const categorias = ['Material', 'Farmacológico', 'Medicamento Veterinário']

const units = [
  'AM 1.00 ML','AM 10.00 ML','AM 2.00 ML','AM 2.50 ML','AM 20.00 ML','AM 3.00 ML','AM 4.00 ML','AM 5.00 ML',
  'BIS 15.00 G','BOL 100.00 ML','BOL 250.00 ML','BOL 500.00 ML','CX 100.00 UN','CX 3.00 UN','CX 50',
  'EMB 100.00 UN','EMB 4.50 KG','EMB 500.00 G','ENV','FR 1.00 L','FR 1.00 ML','FR 10.00 ML','FR 100.00 ML',
  'FR 1000.00 ML','FR 15.00 ML','FR 150.00 ML','FR 2.00 ML','FR 20.00 ML','FR 200.00 G','FR 250.00 ML',
  'FR 3.00 ML','FR 30.00 ML','FR 5.00 ML','FR 50.00 ML','FR 500.00 ML','FR-AM','G','GL 5.00 L','FR 300G',
  'M','PAR','PCT 100.00 UN','PCT 50.00 UN','PCT 500.00 UN','POTE 350.00 G','POTE 700.00 G','RO 1.00 UN',
  'RO 1.80 M','RO 10.00 M','RO 100.00 M','RO 15.00 M','RO 25.00 M','RO 4.50 M','RO 91.00 M','SAC 8.00 G',
  'SER 30.00 G','TAB','UN'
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

    const { success, data, message } = await apiRelatorio.getPosicaoEstoque(
      tipo_item,
      filtros.value.unidade || undefined
    )

    if (success && data) {
      resumo.value = data
      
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
      console.warn('Falha ao carregar relatório:', message)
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
}

.filters-bar {
  background: white;
  padding-top: 100px;
  margin-bottom: 0px;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  margin: 30px;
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

.summary-card {
  background: linear-gradient(135deg, #26A69A 0%, #00897B 100%);
  color: white;
  padding: 24px;
  border-radius: 12px;
  margin: 20px 30px;
  box-shadow: 0 8px 24px rgba(38, 166, 154, 0.3);
}

.summary-item {
  text-align: center;
}

.summary-number {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.summary-label {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 4px;
}

.summary-divider {
  width: 1px;
  height: 60px;
  background-color: rgba(255, 255, 255, 0.3);
}

.summary-categories {
  flex: 1;
  padding: 0 24px;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.category-label {
  font-size: 14px;
  opacity: 0.9;
}

.category-value {
  font-size: 16px;
  font-weight: 600;
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  margin: 20px 30px;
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
  gap: 8px;
}

.gap-3 {
  gap: 12px;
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
  .filters-section .d-flex {
    flex-direction: column !important;
    gap: 12px !important;
  }

  .export-btn,
  .action-btn {
    width: 100% !important;
  }

  .estoque-page {
    padding: 10px 0;
  }

  .page-header,
  .filters-bar,
  .table-container,
  .summary-card {
    margin-left: 8px;
    margin-right: 8px;
    border-radius: 8px;
  }

  .summary-card .d-flex {
    flex-direction: column !important;
    gap: 16px !important;
  }

  .summary-divider {
    width: 100%;
    height: 1px;
  }
}
</style>