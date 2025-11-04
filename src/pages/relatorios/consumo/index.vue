<template>
  <v-container>
    <!-- Cabeçalho + Exportação -->
    <v-row class="mb-1">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-bold">Estatísticas de Consumo</h2>
      </v-col>
      <v-col cols="6" class="d-flex justify-end">
        <v-btn class="btn-exportar" @click="exportarPDF">
          <img :src="pdfIcon" class="icon-img" alt="PDF" />
          Exportar PDF
        </v-btn>
        <v-btn class="btn-exportar" @click="exportarExcel">
          <img :src="excelIcon" class="icon-img" alt="Excel" />
          Exportar Excel
        </v-btn>
      </v-col>
    </v-row>

    <!-- Filtros -->
    <v-row>
      <v-col cols="12" md="3">
        <v-text-field
          v-model="filtros.data_inicio"
          label="Data Inicial *"
          type="date"
          outlined
          dense
          :error="erros.data_inicio"
          :error-messages="erros.data_inicio ? 'Campo obrigatório' : ''"
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-text-field
          v-model="filtros.data_fim"
          label="Data Final *"
          type="date"
          outlined
          dense
          :error="erros.data_fim"
          :error-messages="erros.data_fim ? 'Campo obrigatório' : ''"
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
          v-model="filtros.categoria"
          :items="categorias"
          label="Categoria"
          outlined
          dense
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
          v-model="filtros.unidade"
          :items="units"
          label="Unidade"
          outlined
          dense
          :menu-props="{ maxHeight: '300px' }"
        />
      </v-col>
    </v-row>

    <v-row class="mb-3">
      <v-col cols="12" md="4">
        <v-checkbox
          v-model="mostrarCompleto"
          label="Relatório completo (CATMAT, Descrição, Unidade)"
          density="compact"
        />
      </v-col>
      <v-col cols="auto" class="d-flex align-end">
        <v-btn class="mr-2" @click="limparFiltros">Limpar</v-btn>
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <!-- Tabela -->
    <v-row>
      <v-col cols="12">
        <v-data-table
          :headers="headersVisiveis"
          :items="estatisticasOrdenadas"
          :items-per-page="10"
          class="elevation-1 custom-table"
        >
          <template #no-data>
            <div class="text-center pa-4">
              Nenhum dado encontrado para os filtros aplicados.
            </div>
          </template>
        </v-data-table>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import pdfIcon from '@/assets/icons/icon_pdf.png'
import excelIcon from '@/assets/icons/icon_planilha.png'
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
const filtros = ref({
  data_inicio: '',
  data_fim: '',
  categoria: '',
  unidade: ''
})
const erros = ref({ data_inicio: false, data_fim: false })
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
// Busca dados do relatório
async function buscar() {
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim    = !filtros.value.data_fim
  if (erros.value.data_inicio || erros.value.data_fim) return

  const inicio = filtros.value.data_inicio
  const fim    = filtros.value.data_fim
  const tipo_item = filtros.value.categoria
    ? (categoriaApiMap[filtros.value.categoria as keyof typeof categoriaApiMap] as TipoItemApi)
    : undefined
  const unidade = filtros.value.unidade || undefined

  const resp = await apiRelatorio.getEstatisticaConsumo({
    periodo_inicio: inicio,
    periodo_fim:    fim,
    completo:       mostrarCompleto.value,
    ...(tipo_item   && { tipo_item }),
    ...(unidade     && { unidade })
  })

  estatisticas.value = resp.success && resp.data
    ? resp.data.itens.map(item => ({
        item_nome:            item.nome,
        quantidade_consumida: item.quantidade_consumida,
        quantidade_estoque:   item.estoque_atual,
        tempo_utilizacao:     formatarTempo(item.tempo_estimado_uso_dias),
        ...(mostrarCompleto.value && {
          catmat:    item.codigo_catmat,
          descricao: item.descricao_completa,
          unidade:   item.unidade
        })
      }))
    : []
}

// Limpa filtros e dados
function limparFiltros() {
  filtros.value = { data_inicio: '', data_fim: '', categoria: '', unidade: '' }
  estatisticas.value = []
  erros.value = { data_inicio: false, data_fim: false }
}

// Exporta como PDF
function exportarPDF() {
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
  const dataHoje = new Date().toISOString().split('T')[0]
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim    = !filtros.value.data_fim
  if (erros.value.data_inicio || erros.value.data_fim) return

  const inicio = filtros.value.data_inicio
  const fim    = filtros.value.data_fim
  const tipo_item = filtros.value.categoria
    ? categoriaApiMap[filtros.value.categoria as keyof typeof categoriaApiMap]
    : undefined
  const unidade = filtros.value.unidade || undefined

  try {
    const blob = await apiRelatorio.exportarEstatisticasConsumoExcel({
      periodo_inicio: inicio,
      periodo_fim:    fim,
      ...(tipo_item && { tipo_item }),
      ...(unidade   && { unidade })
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
watch(() => filtros.value.data_inicio, v => { if (v) erros.value.data_inicio = false })
watch(() => filtros.value.data_fim,    v => { if (v) erros.value.data_fim    = false })
watch(mostrarCompleto, () => {
  if (filtros.value.data_inicio && filtros.value.data_fim) buscar()
})

onMounted(buscar)
</script>

<style scoped>
.btn-exportar {
  background-color: #26a69a;
  color: #fff;
  margin-left: 8px;
}
.icon-img {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}
::v-deep(.custom-table thead th) {
  background-color: #0088b7 !important;
  color: #fff !important;
}
</style>