<template>
    <v-container>
      <!-- Título e Exportação -->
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
            v-model="filtros.setor"
            :items="setores"
            label="Setor de Saída"
            outlined
            dense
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
            :items="saidasFiltradas"
            :items-per-page="5"
            class="elevation-1 custom-table"
            :sort-by="[{ key: 'data_saida', order: 'asc' }]"
          >
            <template #item.data_saida="{ item }">
              {{ new Date(item.data_saida).toLocaleDateString() }}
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
  
  interface SaidaEstoque {
    item_nome: string
    quantidade: number
    data_saida: string
    setor: string
    responsavel: string
    ficha_clinica: string
    valor_unitario: number
    valor_total: number
  }
  
  const saidas = ref<SaidaEstoque[]>([])
  const saidasFiltradas = ref<SaidaEstoque[]>([])
  
  const filtros = ref({
    categoria: '',
    setor: '',
    nome_item: '',
    ficha_clinica: '',
    data_inicio: '',
    data_fim: ''
  })
  
  const categorias = ['Humano', 'Veterinário', 'Material']
  const setores = ['Ambulatório', 'Farmácia', 'Cirurgia']
  
  const headers = [
    { title: 'Nome do Item', key: 'item_nome' },
    { title: 'Quantidade Retirada', key: 'quantidade' },
    { title: 'Data da Saída', key: 'data_saida' },
    { title: 'Setor de Saída', key: 'setor' },
    { title: 'Responsável', key: 'responsavel' },
    { title: 'Ficha do Animal', key: 'ficha_clinica' },
    { title: 'Valor Unitário', key: 'valor_unitario' },
    { title: 'Valor da Saída', key: 'valor_total' }
  ]
  
  function carregarSaidas() {
    saidas.value = [
      {
        item_nome: 'Vacina Y',
        quantidade: 5,
        data_saida: '2025-06-01',
        setor: 'Ambulatório',
        responsavel: 'Ana',
        ficha_clinica: 'A123',
        valor_unitario: 20,
        valor_total: 100
      },
      {
        item_nome: 'Luvas',
        quantidade: 30,
        data_saida: '2025-06-02',
        setor: 'Cirurgia',
        responsavel: 'Carlos',
        ficha_clinica: 'B456',
        valor_unitario: 2,
        valor_total: 60
      }
    ]
    saidasFiltradas.value = [...saidas.value]
  }
  
  function buscar() {
    saidasFiltradas.value = saidas.value.filter(s => {
      const categoriaOk = !filtros.value.categoria || s.item_nome.toLowerCase().includes(filtros.value.categoria.toLowerCase())
      const setorOk = !filtros.value.setor || s.setor === filtros.value.setor
      const nomeOk = !filtros.value.nome_item || s.item_nome.toLowerCase().includes(filtros.value.nome_item.toLowerCase())
      const fichaOk = !filtros.value.ficha_clinica || s.ficha_clinica.toLowerCase().includes(filtros.value.ficha_clinica.toLowerCase())
      const dataInicioOk = !filtros.value.data_inicio || new Date(s.data_saida) >= new Date(filtros.value.data_inicio)
      const dataFimOk = !filtros.value.data_fim || new Date(s.data_saida) <= new Date(filtros.value.data_fim)
      return categoriaOk && setorOk && nomeOk && fichaOk && dataInicioOk && dataFimOk
    })
  }
  
  function limparFiltros() {
    filtros.value = {
      categoria: '',
      setor: '',
      nome_item: '',
      ficha_clinica: '',
      data_inicio: '',
      data_fim: ''
    }
    saidasFiltradas.value = [...saidas.value]
  }
  
  function exportarPDF() {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Relatório - Saídas de Estoque', 14, 22)
    const tableColumn = ['Item', 'Qtd', 'Data', 'Setor', 'Responsável', 'Ficha', 'V.Unit', 'V.Total']
    const tableRows = saidasFiltradas.value.map(item => [
      item.item_nome,
      item.quantidade,
      new Date(item.data_saida).toLocaleDateString(),
      item.setor,
      item.responsavel,
      item.ficha_clinica,
      item.valor_unitario.toFixed(2),
      item.valor_total.toFixed(2)
    ])
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30
    })
    doc.save('relatorio_saidas_estoque.pdf')
  }
  
  function exportarPlanilha() {
    const data = saidasFiltradas.value.map(item => ({
      'Item': item.item_nome,
      'Quantidade Retirada': item.quantidade,
      'Data da Saída': new Date(item.data_saida).toLocaleDateString(),
      'Setor de Saída': item.setor,
      'Responsável': item.responsavel,
      'Ficha Clínica': item.ficha_clinica,
      'Valor Unitário': item.valor_unitario,
      'Valor da Saída': item.valor_total
    }))
    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Saídas')
    XLSX.writeFile(workbook, 'relatorio_saidas_estoque.xlsx')
  }
  
  onMounted(() => carregarSaidas())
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
  