<template>
  <v-container>
    <v-row class="mb-1">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-bold">Histórico de Saídas</h2>
      </v-col>
      <v-col cols="6" class="d-flex justify-end">
        <v-btn class="mr-2 btn-exportar" @click="exportarPDF">
          <img :src="pdfIcon" alt="PDF" class="icon-img" />
          Exportar PDF
        </v-btn>
        <v-btn class="btn-exportar" @click="exportarPlanilha">
          <img :src="excelIcon" alt="Excel" class="icon-img" />
          Exportar Planilha
        </v-btn>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="3">
        <v-autocomplete
          v-model="filtros.setor"
          :items="setores"
          item-title="nome"
          item-value="codigo"
          label="Setor de Saída"
          outlined
          dense
          :no-data-text="'Nenhum setor encontrado'"
          @update:modelValue="val => {
            filtros.setor_codigo = val || ''
          }"
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
          v-model="filtros.tipoSaida"
          :items="tipoSaidas"
          label="Tipo de Saída"
          outlined
          dense
          @update:modelValue="val => {
            filtros.tipoSaida = val
          }"
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-text-field
          v-model="filtros.nome_item"
          label="Nome do Item"
          outlined
          dense
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-text-field
          v-model="filtros.ficha_clinica"
          label="Ficha Clínica"
          outlined
          dense
        />
      </v-col>
    </v-row>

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
          item-title="text"
          item-value="value"
          label="Categoria"
          outlined
          dense
        />
      </v-col>
      <v-col cols="auto">
        <v-btn class="mr-2" @click="limparFiltros">Limpar</v-btn>
        <v-btn color="primary" @click="buscar">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <v-data-table
          :headers="headers"
          :items="saidasFiltradas"
          :items-per-page="5"
          class="elevation-1 custom-table"
          :sort-by="[{ key: 'data_saida', order: 'asc' }]"
        >
          <template #[`item.data_saida`]="{ item }">
            {{ item.data_saida }}
          </template>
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
import { ref, onMounted, watch } from 'vue'
import pdfIcon from '@/assets/icons/icon_pdf.png'
import excelIcon from '@/assets/icons/icon_planilha.png'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import apiRelatorio from '@/services/apiRelatorio'
import apiSector from '@/services/apiSector'

interface SaidaEstoque {
  item_nome: string
  quantidade: number
  data_saida: string
  setor: string
  ficha_clinica: string
  valor_unitario: number
  valor_total: number
}

const saidas = ref<SaidaEstoque[]>([])
const saidasFiltradas = ref<SaidaEstoque[]>([])

const filtros = ref({
  setor: '',
  categoria: '',
  tipoSaida: '',
  setor_codigo: '',
  nome_item: '',
  ficha_clinica: '',
  data_inicio: '',
  data_fim: ''
})

const erros = ref({
  data_inicio: false,
  data_fim: false
})

const setores = ref<any[]>([])
const setorList = ref<any[]>([])

const tipoSaidas = ['TODOS', 'Consumo FAMEZ', 'Empréstimo']

const categorias = [
  { text: 'Medicamento Veterinário', value: 'medicamento_vet' },
  { text: 'Medicamento Humano', value: 'farmacologico' },
  { text: 'Material', value: 'material' }
]

const headers = [
  { title: 'Nome do Item', key: 'item_nome' },
  { title: 'Valor Unitário', key: 'valor_unitario' },
  { title: 'Quantidade Retirada', key: 'quantidade' },
  { title: 'Data da Saída', key: 'data_saida' },
  { title: 'Setor de Saída', key: 'setor' },
  { title: 'Ficha do Animal', key: 'ficha_clinica' },
  { title: 'Valor Total de Saída', key: 'valor_total' }
]

async function buscar() {
  erros.value.data_inicio = !filtros.value.data_inicio
  erros.value.data_fim = !filtros.value.data_fim

  if (erros.value.data_inicio || erros.value.data_fim) {
    return
  }

  const { success, data } = await apiRelatorio.getRelatorioSaidas({
    data_inicio: formatarDataParaApi(filtros.value.data_inicio),
    data_fim: formatarDataParaApi(filtros.value.data_fim),
    setor_codigo: filtros.value.setor_codigo,
    nome_item: filtros.value.nome_item,
    ficha_clinica: filtros.value.ficha_clinica,
    tipo_saida: filtros.value.tipoSaida === 'TODOS' ? null : filtros.value.tipoSaida,
    categoria: filtros.value.categoria
  })

  if (success && data) {
    const mapped = data.map((item: any) => ({
      item_nome: item.nome_item,
      quantidade: item.quantidade_retirada,
      data_saida: item.data_saida,
      setor: item.setor,
      ficha_clinica: item.ficha_clinica,
      valor_unitario: item.valor_unitario,
      valor_total: item.valor_total ?? 0
    }))

    // Filtro apenas por nome do item (local)
    saidas.value = mapped.filter(item => {
      return !filtros.value.nome_item ||
        item.item_nome.toLowerCase().includes(filtros.value.nome_item.toLowerCase())
    })

    saidasFiltradas.value = [...saidas.value].sort((a, b) => {
      const dateA = a.data_saida.split('-').reverse().join('-')
      const dateB = b.data_saida.split('-').reverse().join('-')
      return dateA.localeCompare(dateB)
    })
  } else {
    saidas.value = []
    saidasFiltradas.value = []
  }
}

function limparFiltros() {
  filtros.value = {
    setor: '',
    categoria: '',
    tipoSaida: '',
    setor_codigo: '',
    nome_item: '',
    ficha_clinica: '',
    data_inicio: '',
    data_fim: ''
  }
  saidas.value = []
  saidasFiltradas.value = []
  erros.value.data_inicio = false
  erros.value.data_fim = false
}

function exportarPDF() {
  const dataHoje = new Date().toISOString().split('T')[0]
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Relatório - Saídas de Estoque', 14, 22)
  const tableColumn = ['Item', 'V.Unitário', 'Qtd', 'Data', 'Setor', 'Ficha', 'V.Total']
  const tableRows = saidasFiltradas.value.map(item => [
    item.item_nome,
    item.valor_unitario?.toFixed(2) ?? '',
    item.quantidade,
    item.data_saida,
    item.setor,
    item.ficha_clinica,
    item.valor_total.toFixed(2)
  ])
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 30
  })
  doc.save(`relatorio_saidas_estoque_${dataHoje}.pdf`)
}

function exportarPlanilha() {
  const dataHoje = new Date().toISOString().split('T')[0]
  const data = saidasFiltradas.value.map(item => ({
    'Item': item.item_nome,
    'Valor Unitário': item.valor_unitario,
    'Quantidade Retirada': item.quantidade,
    'Data da Saída': item.data_saida,
    'Setor de Saída': item.setor,
    'Ficha Clínica': item.ficha_clinica,
    'Valor Total de Saída': item.valor_total
  }))
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Saídas')
  XLSX.writeFile(workbook, `relatorio_saidas_estoque_${dataHoje}.xlsx`)
}

function formatarDataParaApi(data: string): string {
  if (!data) return ''
  const [ano, mes, dia] = data.split('-')
  return `${dia}-${mes}-${ano}`
}

async function fetchSectors() {
  const res = await apiSector.getSectors()
  setorList.value = res.map((sector: any) => ({
    codigo: sector.codigo,
    nome: sector.nome
  }))
  setores.value = setorList.value
}

watch(() => filtros.value.data_inicio, (newVal) => {
  if (newVal) erros.value.data_inicio = false
})

watch(() => filtros.value.data_fim, (newVal) => {
  if (newVal) erros.value.data_fim = false
})

onMounted(() => {
  fetchSectors()
  buscar()
})
</script>

<style scoped>
::v-deep(.custom-table thead th) {
  background-color: #0088b7 !important;
  color: white !important;
}

.icon-img {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.btn-exportar {
  background-color: #26A69A;
  color: white;
}
</style>
