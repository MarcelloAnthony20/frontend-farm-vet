<template>
  <div>
    <!-- Barra de filtros e ações -->
    <div class="filters-bar mb-4">
      <div class="filters-section">
        <!-- Linha 1: Filtros principais -->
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

          <v-select
            v-model="filtros.categoria"
            :items="categorias"
            label="Categoria"
            placeholder="Todas as categorias"
            variant="outlined"
            density="compact"
            class="filter-select"
            style="max-width: 200px;"
            clearable
          />

          <v-select
            v-model="filtros.unidade"
            :items="units"
            label="Unidade"
            placeholder="Todas as unidades"
            variant="outlined"
            density="compact"
            class="filter-select"
            style="max-width: 150px;"
            :menu-props="{ maxHeight: '300px' }"
            clearable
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
            @click="exportarExcel"
            prepend-icon="mdi-file-excel"
          >
            Exportar Excel
          </v-btn>
        </div>

        <!-- Linha 2: Opções e ações -->
        <div class="d-flex align-center gap-3 mb-3">
          <v-checkbox
            v-model="mostrarCompleto"
            label="Relatório completo (CATMAT, Descrição, Unidade)"
            density="compact"
            class="checkbox-option"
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

    <!-- Card de Resumo de Consumo -->
    <div v-if="maiorConsumo || menorConsumo" class="summary-cards mb-4">
      <v-row>
        <v-col cols="12" md="6" v-if="maiorConsumo">
          <div class="stat-card maior-consumo">
            <div class="stat-icon-container">
              <v-icon size="56" color="#2e7d32">mdi-trending-up</v-icon>
            </div>
            <div class="stat-content">
              <h4 class="stat-title">Maior Consumo</h4>
              <p class="stat-item-name">{{ maiorConsumo.nome }}</p>
              <p class="stat-quantity">{{ maiorConsumo.quantidade.toLocaleString('pt-BR') }} unidades</p>
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="6" v-if="menorConsumo">
          <div class="stat-card menor-consumo">
            <div class="stat-icon-container">
              <v-icon size="56" color="#d32f2f">mdi-trending-down</v-icon>
            </div>
            <div class="stat-content">
              <h4 class="stat-title">Menor Consumo</h4>
              <p class="stat-item-name">{{ menorConsumo.nome }}</p>
              <p class="stat-quantity">{{ menorConsumo.quantidade.toLocaleString('pt-BR') }} unidades</p>
            </div>
          </div>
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
      <v-table v-else-if="estatisticasOrdenadas.length !== 0" class="reports-table">
        <thead>
          <tr class="table-header">
            <th v-for="header in headersVisiveis" :key="header.key" class="text-left table-header-cell">
              {{ header.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in pageItems" :key="index" class="table-row">
            <td v-for="header in headersVisiveis" :key="header.key" class="table-cell">
              {{ formatCellValue(item, header.key) }}
            </td>
          </tr>
        </tbody>
      </v-table>

      <!-- Mensagens de erro ou vazio -->
      <div v-else class="empty-state text-center pa-8">
        <div v-if="errorMessage">
          <v-icon size="64" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
          <p class="text-h6 mb-2">Erro ao carregar relatório</p>
          <p class="text-body-2 text-grey-darken-1">Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.</p>
        </div>
        <div v-else>
          <v-icon size="64" color="primary" class="mb-4">mdi-chart-box-outline</v-icon>
          <p class="text-h6 mb-2">Nenhum dado encontrado</p>
          <p class="text-body-2 text-grey-darken-1">
            Não há estatísticas de consumo para os filtros aplicados. Ajuste os filtros e tente novamente.
          </p>
        </div>
      </div>

      <!-- Footer com paginação -->
      <div v-if="estatisticasOrdenadas.length !== 0" class="table-footer">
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
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import apiRelatorio from '@/services/apiRelatorio'

interface EstatisticaConsumo {
  item_nome: string
  catmat?: string
  descricao?: string
  unidade?: string
  quantidade_consumida: number
  quantidade_estoque: number
  tempo_utilizacao: string
}

// Mapeamento front → API de categoria
const categoriaApiMap = {
  Material: 'material',
  Farmacológico: 'farmacologico',
  'Medicamento Veterinário': 'medicamento_vet'
} as const
type TipoItemApi = typeof categoriaApiMap[keyof typeof categoriaApiMap]

// Estado reativo
const estatisticas = ref<EstatisticaConsumo[]>([])
const pageItems = ref<EstatisticaConsumo[]>([])
const loading = ref(false)
const errorMessage = ref(false)
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const totalPages = ref(0)
const maiorConsumo = ref<{ nome: string; quantidade: number } | null>(null)
const menorConsumo = ref<{ nome: string; quantidade: number } | null>(null)

const filtros = ref({
  data_inicio: '',
  data_fim: '',
  categoria: '',
  unidade: ''
})

const erros = ref({ 
  data_inicio: false, 
  data_fim: false 
})

const mostrarCompleto = ref(false)

// Opções de selects
const categorias = Object.keys(categoriaApiMap)
const units: string[] = [
  'AM 1.00 ML','AM 10.00 ML','AM 2.00 ML','AM 2.50 ML','AM 20.00 ML','AM 3.00 ML','AM 4.00 ML','AM 5.00 ML',
  'BIS 15.00 G','BOL 100.00 ML','BOL 250.00 ML','BOL 500.00 ML','CX 100.00 UN','CX 3.00 UN','CX 50.00 UN',
  'EMB 100.00 UN','EMB 4.50 KG','EMB 500.00 G','ENV',
  'FR 1.00 L','FR 1.00 ML','FR 10.00 ML','FR 100.00 ML','FR 1000.00 ML','FR 15.00 ML','FR 150.00 ML',
  'FR 2.00 ML','FR 20.00 ML','FR 200.00 G','FR 250.00 ML','FR 3.00 ML','FR 30.00 ML','FR 5.00 ML',
  'FR 50.00 ML','FR 500.00 ML','FR-AM','G','GL 5.00 L','FR 300G',
  'M','PAR','PCT 100.00 UN','PCT 50.00 UN','PCT 500.00 UN','POTE 350.00 G','POTE 700.00 G',
  'RO 1.00 UN','RO 1.80 M','RO 10.00 M','RO 100.00 M','RO 15.00 M','RO 25.00 M','RO 4.50 M','RO 91.00 M',
  'SAC 8.00 G','SER 30.00 G','TAB','UN'
]

// Cabeçalhos da tabela
const headersBase = [
  { title: 'Item',             key: 'item_nome' },
  { title: 'Qtd. Consumida',   key: 'quantidade_consumida' },
  { title: 'Qtd. em Estoque',  key: 'quantidade_estoque' },
  { title: 'Tempo Utilização', key: 'tempo_utilizacao' }
]
const headersExtras = [
  { title: 'CATMAT',            key: 'catmat' },
  { title: 'Descrição Completa',key: 'descricao' },
  { title: 'Unidade',           key: 'unidade' }
]

const headersVisiveis = computed(() =>
  mostrarCompleto.value
    ? [...headersExtras, ...headersBase]
    : headersBase
)

// Ordenação alfabética
const estatisticasOrdenadas = computed(() =>
  [...estatisticas.value].sort((a, b) =>
    a.item_nome.localeCompare(b.item_nome, 'pt-BR', { sensitivity: 'base' })
  )
)

function formatarTempo(dias: number | null): string {
  if (dias === null) return '-'
  const meses = Math.floor(dias / 30)

  if (meses >= 12) {
    const anos = Math.floor(meses / 12)
    const mesesRestantes = meses % 12
    let resultado = `${anos} ano${anos > 1 ? 's' : ''}`
    if (mesesRestantes > 0) {
      resultado += ` e ${mesesRestantes} ${mesesRestantes === 1 ? 'mês' : 'meses'}`
    }
    return resultado
  } else if (meses >= 1) {
    return `${meses} ${meses === 1 ? 'mês' : 'meses'}`
  } else {
    return `${dias} dia${dias > 1 ? 's' : ''}`
  }
}

function formatCellValue(item: EstatisticaConsumo, key: string) {
  const val = (item as any)[key]
  if (typeof val === 'number') {
    return val.toLocaleString('pt-BR')
  }
  return val ?? ''
}

// Busca dados do relatório
async function buscar() {
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim = !filtros.value.data_fim
  if (erros.value.data_inicio || erros.value.data_fim) return

  loading.value = true
  errorMessage.value = false

  try {
    const inicio = filtros.value.data_inicio
    const fim = filtros.value.data_fim
    const tipo_item = filtros.value.categoria
      ? (categoriaApiMap[filtros.value.categoria as keyof typeof categoriaApiMap] as TipoItemApi)
      : undefined
    const unidade = filtros.value.unidade || undefined

    const resp = await apiRelatorio.getEstatisticaConsumo({
      periodo_inicio: inicio,
      periodo_fim: fim,
      completo: mostrarCompleto.value,
      ...(tipo_item && { tipo_item }),
      ...(unidade && { unidade })
    })

    if (resp.success && resp.data) {
      estatisticas.value = resp.data.itens.map(item => ({
        item_nome: item.nome,
        quantidade_consumida: item.quantidade_consumida,
        quantidade_estoque: item.estoque_atual,
        tempo_utilizacao: formatarTempo(item.tempo_estimado_uso_dias),
        ...(mostrarCompleto.value && {
          catmat: item.codigo_catmat,
          descricao: item.descricao_completa,
          unidade: item.unidade
        })
      }))

      // Capturar maior e menor consumo
      maiorConsumo.value = resp.data.maior_consumo
      menorConsumo.value = resp.data.menor_consumo
    } else {
      estatisticas.value = []
      maiorConsumo.value = null
      menorConsumo.value = null
    }

    // Atualizar paginação
    totalItems.value = estatisticasOrdenadas.value.length
    totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
    currentPage.value = 1
    updatePageItems()
  } catch (error) {
    console.error('Erro ao buscar estatísticas de consumo:', error)
    errorMessage.value = true
    estatisticas.value = []
    pageItems.value = []
    totalItems.value = 0
    totalPages.value = 0
  } finally {
    loading.value = false
  }
}

// Limpa filtros e dados
function limparFiltros() {
  filtros.value = {
    data_inicio: '',
    data_fim: '',
    categoria: '',
    unidade: ''
  }
  estatisticas.value = []
  pageItems.value = []
  totalItems.value = 0
  totalPages.value = 0
  currentPage.value = 1
  maiorConsumo.value = null
  menorConsumo.value = null
  erros.value = {
    data_inicio: false,
    data_fim: false
  }
  errorMessage.value = false
}

function updatePageItems() {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  pageItems.value = estatisticasOrdenadas.value.slice(start, end)
}

function updatePagination() {
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
  currentPage.value = 1
  updatePageItems()
}

// Exporta como PDF
function exportarPDF() {
  if (estatisticasOrdenadas.value.length === 0) {
    alert('Não há dados para exportar')
    return
  }

  const dataHoje = new Date().toISOString().split('T')[0]
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Relatório – Estatísticas de Consumo', 14, 22)
  const head = [headersVisiveis.value.map(h => h.title)]
  const body = estatisticasOrdenadas.value.map(item =>
    headersVisiveis.value.map(h => {
      const val = (item as any)[h.key]
      return typeof val === 'number'
        ? val.toLocaleString('pt-BR')
        : val ?? ''
    })
  )
  autoTable(doc, { head, body, startY: 30 })
  doc.save(`estatistica_consumo_${dataHoje}.pdf`)
}

// Exporta como Excel
async function exportarExcel() {
  if (estatisticasOrdenadas.value.length === 0) {
    alert('Não há dados para exportar')
    return
  }

  const dataHoje = new Date().toISOString().split('T')[0]
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim = !filtros.value.data_fim
  if (erros.value.data_inicio || erros.value.data_fim) return

  const inicio = filtros.value.data_inicio
  const fim = filtros.value.data_fim
  const tipo_item = filtros.value.categoria
    ? categoriaApiMap[filtros.value.categoria as keyof typeof categoriaApiMap]
    : undefined
  const unidade = filtros.value.unidade || undefined

  try {
    const blob = await apiRelatorio.exportarEstatisticasConsumoExcel({
      periodo_inicio: inicio,
      periodo_fim: fim,
      ...(tipo_item && { tipo_item }),
      ...(unidade && { unidade })
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `relatorio_consumo_${dataHoje}.xlsx`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  } catch (e) {
    console.error('Erro ao exportar Excel:', e)
  }
}

// Watchers
watch(() => filtros.value.data_inicio, (newVal) => {
  if (newVal) erros.value.data_inicio = false
})

watch(() => filtros.value.data_fim, (newVal) => {
  if (newVal) erros.value.data_fim = false
})

watch(mostrarCompleto, () => {
  if (filtros.value.data_inicio && filtros.value.data_fim) {
    buscar()
  }
})

watch(estatisticasOrdenadas, () => {
  totalItems.value = estatisticasOrdenadas.value.length
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value)
  updatePageItems()
})

onMounted(buscar)
</script>

<style scoped>
.filters-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
}

.filter-select {
  background-color: #fafafa;
  border-radius: 8px;
}

.date-field {
  background-color: #fafafa;
  border-radius: 8px;
}

.checkbox-option {
  flex: 0 0 auto;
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

/* Cards de Estatísticas */
.summary-cards {
  padding: 0 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 24px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.maior-consumo {
  border-left: 4px solid #2e7d32;
}

.menor-consumo {
  border-left: 4px solid #d32f2f;
}

.stat-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  font-weight: 600;
  color: #757575;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-item-name {
  font-size: 18px;
  font-weight: 600;
  color: #212121;
  margin: 0 0 4px 0;
}

.stat-quantity {
  font-size: 24px;
  font-weight: 700;
  color: #1887B4;
  margin: 0;
}

.maior-consumo .stat-quantity {
  color: #2e7d32;
}

.menor-consumo .stat-quantity {
  color: #d32f2f;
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