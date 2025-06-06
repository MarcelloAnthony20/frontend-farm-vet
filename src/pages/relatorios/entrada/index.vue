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
            label="Data Inicial"
            type="date"
            outlined
            dense
          />
        </v-col>
  
        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.data_fim"
            label="Data Final"
            type="date"
            outlined
            dense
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
              {{ new Date(item.data_entrada).toLocaleDateString() }}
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
  import { ref, onMounted } from 'vue'
  import pdfIcon from '@/assets/icon_pdf.png'
  import excelIcon from '@/assets/icon_planilha.png'
  import jsPDF from 'jspdf'
  import autoTable from 'jspdf-autotable'
  import * as XLSX from 'xlsx'
  
  interface EntradaEstoque {
    item_nome: string
    quantidade: number
    data_entrada: string
    origem: string
    documento_origem: string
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
  
  const categorias = ['Humano', 'Veterinário', 'Material']
  const origens = ['compra', 'empréstimo', 'devolução']
  
  const headers = [
    { title: 'Nome do Item', key: 'item_nome' },
    { title: 'Quantidade Entrada', key: 'quantidade' },
    { title: 'Data da Entrada', key: 'data_entrada' },
    { title: 'Origem da Entrada', key: 'origem' },
    { title: 'Documento de Origem', key: 'documento_origem' }
  ]
  
  function carregarEntradas() {
    entradas.value = [
      { item_nome: 'Vacina X', quantidade: 10, data_entrada: '2025-05-01', origem: 'compra', documento_origem: 'NF12345' },
      { item_nome: 'Seringa', quantidade: 50, data_entrada: '2025-05-03', origem: 'empréstimo', documento_origem: 'PROTO456' },
      { item_nome: 'Luvas', quantidade: 20, data_entrada: '2025-05-04', origem: 'devolução', documento_origem: 'DEV789' }
    ]
    entradasFiltradas.value = [...entradas.value]
  }
  
  function buscar() {
    entradasFiltradas.value = entradas.value.filter(e => {
      const dentroCategoria = !filtros.value.categoria || e.item_nome.toLowerCase().includes(filtros.value.categoria.toLowerCase())
      const dentroOrigem = !filtros.value.origem || e.origem === filtros.value.origem
      const dentroDataInicio = !filtros.value.data_inicio || new Date(e.data_entrada) >= new Date(filtros.value.data_inicio)
      const dentroDataFim = !filtros.value.data_fim || new Date(e.data_entrada) <= new Date(filtros.value.data_fim)
      const contemNomeItem = !filtros.value.nome_item || e.item_nome.toLowerCase().includes(filtros.value.nome_item.toLowerCase())
      const contemDocumento = !filtros.value.documento_origem || e.documento_origem.toLowerCase().includes(filtros.value.documento_origem.toLowerCase())
      return dentroCategoria && dentroOrigem && dentroDataInicio && dentroDataFim && contemNomeItem && contemDocumento
    })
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
    entradasFiltradas.value = [...entradas.value]
  }
  
  function exportarPDF() {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Relatório - Entradas de Estoque', 14, 22)
    const tableColumn = ['Item', 'Qtd', 'Data', 'Origem', 'Documento']
    const tableRows = entradasFiltradas.value.map(item => [
      item.item_nome,
      item.quantidade,
      new Date(item.data_entrada).toLocaleDateString(),
      item.origem,
      item.documento_origem
    ])
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30
    })
    doc.save('relatorio_entradas_estoque.pdf')
  }
  
  function exportarPlanilha() {
    const data = entradasFiltradas.value.map(item => ({
      'Item': item.item_nome,
      'Quantidade Entrada': item.quantidade,
      'Data da Entrada': new Date(item.data_entrada).toLocaleDateString(),
      'Origem da Entrada': item.origem,
      'Documento de Origem': item.documento_origem
    }))
    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Entradas')
    XLSX.writeFile(workbook, 'relatorio_entradas_estoque.xlsx')
  }
  
  onMounted(() => carregarEntradas())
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
  