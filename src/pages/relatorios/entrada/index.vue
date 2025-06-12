<template>
    <v-container>
      <!-- Título e Exportação -->
      <v-row class="mb-1">
        <v-col cols="6">
          <h2 class="text-h5 font-weight-bold">Histórico de Entradas</h2>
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
  
      <!-- Filtros -->
      <v-row>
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
            v-model="filtros.origem"
            :items="origens"
            label="Tipo de Origem"
            outlined
            dense
          />
        </v-col>
  
        <v-col cols="12" md="6">
          <v-text-field
            v-model="filtros.nome_item"
            label="Nome do Item"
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
  
        <v-col cols="12" md="6">
          <v-text-field
            v-model="filtros.documento_origem"
            label="Documento de Origem"
            outlined
            dense
          />
        </v-col>
      </v-row>
  
      <v-row justify="center">
        <v-col cols="auto">
          <v-btn class="mr-2" @click="limparFiltros">Limpar</v-btn>
          <v-btn color="primary" @click="buscar">Buscar</v-btn>
        </v-col>
      </v-row>
  
      <!-- Tabela -->
      <v-row>
        <v-col cols="12">
          <v-data-table
            :headers="headers"
            :items="entradasFiltradas"
            :items-per-page="5"
            class="elevation-1 custom-table"
            :sort-by="[{ key: 'data_entrada', order: 'asc' }]"
          >
            <template #item.data_entrada="{ item }">
              {{ item.data_entrada }}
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
  import pdfIcon from '@/assets/icon_pdf.png'
  import excelIcon from '@/assets/icon_planilha.png'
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
  const origens = ['compra', 'devolucao', 'emprestimo']
  
  const headers = [
    { title: 'Nome do Item', key: 'item_nome' },
    { title: 'Quantidade Entrada', key: 'quantidade' },
    { title: 'Lote Correspondente', key: 'lote' },
    { title: 'Data da Entrada', key: 'data_entrada' },
    { title: 'Vencimento', key: 'validade' },
    { title: 'Origem da Entrada', key: 'origem' },
    { title: 'Documento de Origem', key: 'documento_origem' }
  ]
  
  async function buscar() {
    // Validação campos obrigatórios
    erros.value.data_inicio = !filtros.value.data_inicio
    erros.value.data_fim = !filtros.value.data_fim
  
    if (erros.value.data_inicio || erros.value.data_fim) {
      return
    }
  
    let tipo_item: 'material' | 'farmacologico' | 'medicamento_vet' | undefined
    switch (filtros.value.categoria) {
      case 'Material': tipo_item = 'material'; break
      case 'Farmacológico': tipo_item = 'farmacologico'; break
      case 'Medicamento Veterinário': tipo_item = 'medicamento_vet'; break
      default: tipo_item = undefined
    }
  
    const { success, data } = await apiRelatorio.getRelatorioEntradas({
      data_inicio: formatarDataParaApi(filtros.value.data_inicio),
      data_fim: formatarDataParaApi(filtros.value.data_fim),
      subtipo: filtros.value.origem,
      categoria: tipo_item,
      nome_item: filtros.value.nome_item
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
  
      entradasFiltradas.value = entradas.value.filter(e => {
        const contemDocumento = !filtros.value.documento_origem ||
          e.documento_origem.toLowerCase().includes(filtros.value.documento_origem.toLowerCase())
        return contemDocumento
      })
    } else {
      entradas.value = []
      entradasFiltradas.value = []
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
    erros.value.data_inicio = false
    erros.value.data_fim = false
  }
  
  function exportarPDF() {
    const dataHoje = new Date().toISOString().split('T')[0]
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Relatório - Entradas de Estoque', 14, 22)
    const tableColumn = ['Item', 'Qtd', 'Lote', 'Data', 'Vencimento', 'Origem', 'Documento']
    const tableRows = entradasFiltradas.value.map(item => [
      item.item_nome,
      item.quantidade,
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
  watch(() => filtros.value.data_inicio, (newVal) => {
    if (newVal) erros.value.data_inicio = false
  })
  
  watch(() => filtros.value.data_fim, (newVal) => {
    if (newVal) erros.value.data_fim = false
  })
  
  onMounted(() => buscar())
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
  