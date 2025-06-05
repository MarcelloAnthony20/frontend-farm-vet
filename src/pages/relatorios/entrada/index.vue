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
    
    <v-row>
      <!-- Filtros -->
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
    </v-row>

    <v-row justify="center">
        <v-col cols="auto">
            <div class="d-flex justify-center">
            <v-btn class="mr-2" @click="limparFiltros">Limpar</v-btn>
            <v-btn color="primary" @click="buscar">Buscar</v-btn>
            </div>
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
  import { ref, onMounted, computed } from 'vue'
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
  }
  
  const entradas = ref<EntradaEstoque[]>([])
  const entradasFiltradas = ref<EntradaEstoque[]>([])
  
  const filtros = ref({
    categoria: '',
    origem: '',
    data_inicio: '',
    data_fim: ''
  })
  
  const categorias = ['Humano', 'Veterinário', 'Material']
  const origens = ['compra', 'empréstimo', 'devolução']
  
  const headers = [
    { title: 'Nome do Item', key: 'item_nome' },
    { title: 'Quantidade Entrada', key: 'quantidade' },
    { title: 'Data da Entrada', key: 'data_entrada' },
    { title: 'Origem da Entrada', key: 'origem' }
  ]
  
  function carregarEntradas() {
    entradas.value = [
      { item_nome: 'Vacina X', quantidade: 10, data_entrada: '2025-05-01', origem: 'Compra' },
      { item_nome: 'Seringa', quantidade: 50, data_entrada: '2025-05-03', origem: 'Doação'}
    ]
    entradasFiltradas.value = [...entradas.value]
  }
  
  function buscar() {
    entradasFiltradas.value = entradas.value.filter(e => {
      const dentroCategoria = !filtros.value.categoria || e.item_nome.includes(filtros.value.categoria)
      const dentroOrigem = !filtros.value.origem || e.origem === filtros.value.origem
      const dentroDataInicio = !filtros.value.data_inicio || new Date(e.data_entrada) >= new Date(filtros.value.data_inicio)
      const dentroDataFim = !filtros.value.data_fim || new Date(e.data_entrada) <= new Date(filtros.value.data_fim)
      return dentroCategoria && dentroOrigem && dentroDataInicio && dentroDataFim
    })
  }
  
  function limparFiltros() {
    filtros.value = {
      categoria: '',
      origem: '',
      data_inicio: '',
      data_fim: ''
    }
    entradasFiltradas.value = [...entradas.value]
  }
  
  function exportarPDF() {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Relatório - Entradas de Estoque', 14, 22)
    const tableColumn = ['Item', 'Qtd', 'Data', 'Origem']
    const tableRows = entradasFiltradas.value.map(item => [
      item.item_nome,
      item.quantidade,
      new Date(item.data_entrada).toLocaleDateString(),
      item.origem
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
      'Origem da Entrada': item.origem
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
  