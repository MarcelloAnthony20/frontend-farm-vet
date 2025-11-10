<template>
    <v-container>
      <!-- Título -->
      <v-row class="mb-1">
            <v-col cols="6">
            <h2 class="text-h5 font-weight-bold" >Posição de Estoque</h2>
            </v-col>
        
            <v-col cols="6" class="d-flex justify-end">
            <v-btn  class="mr-2 btn-exportar" @click="exportarPDF">
                <img :src="pdfIcon" alt="PDF" class="icon-img">
                Exportar PDF
            </v-btn>
            <v-btn class="btn-exportar" @click="exportarPlanilha">
                <img :src="excelIcon" alt="Excel" class="icon-img">
                Exportar Planilha
            </v-btn>
            </v-col>
       </v-row>
  
      <!-- Filtros -->
      <v-row class="mb-4 align-center">
        <v-col cols="12" md="4">
          <v-select
            v-model="filtros.categoria"
            :items="categorias"
            label="Categoria"
            outlined
            dense
          />
        </v-col>
  
        <v-col cols="12" md="4">
          <v-select
            v-model="filtros.unidade"
            :items="units"
            label="Unidade"
            outlined
            dense
          />
        </v-col>
  
        <v-col cols="12" md="4" class="d-flex align-center">
          <v-btn class="mr-2" @click="limparFiltros">Limpar</v-btn>
          <v-btn color="primary" @click="buscar">Buscar</v-btn>
        </v-col>
      </v-row>
  
      <!-- Resumo Estilo Prototipo -->
      <v-row class="pa-4 mb-2" style="background-color: #26A69A; color: white;">
        <v-col cols="12" md="4">
          <strong>{{ resumo.itens.length }} Itens</strong>
        </v-col>
        <v-col cols="12" md="4">
          <div>Material: {{ resumo.soma_por_tipo.material }}</div>
          <div>Farmacológico: {{ resumo.soma_por_tipo.farmacologico }}</div>
          <div>Medicamento Veterinário: {{ resumo.soma_por_tipo.medicamento_vet }}</div>
        </v-col>
        <v-col cols="12" md="4" class="text-right">
          <strong>Valor Total Estoque: R$ {{ resumo.valor_total_estoque.toFixed(2) }}</strong>
        </v-col>
      </v-row>
  
      <!-- Tabela -->
      <v-row>
        <v-col cols="12">
          <v-data-table
            :headers="headers"
            :items="resumo.itens"
            :items-per-page="5"
            class="elevation-1 custom-table"
          >
            <template #[`item.valor_unitario`]="{ item }">
              R$ {{ item.valor_unitario.toFixed(2) }}
            </template>
            <template #[`item.valor_total`]="{ item }">
              R$ {{ item.valor_total.toFixed(2) }}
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
  import apiRelatorio, { PosicaoEstoqueData } from '@/services/apiRelatorio'
  import pdfIcon from '@/assets/icons/icon_pdf.png'
  import excelIcon from '@/assets/icons/icon_planilha.png'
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
  
  const headers = [
    { title: 'Item', key: 'item_nome' },
    { title: 'Quantidade', key: 'quantidade' },
    { title: 'Unidade de Medida', key: 'unidade_medida' },
    { title: 'Preço Unitário', key: 'valor_unitario' },
    { title: 'Preço Total', key: 'valor_total' }
  ]
  
  const filtros = ref({ categoria: '', unidade: '' })
  
  const categorias = ['Material', 'Farmacológico', 'Medicamento Veterinário']
  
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
  
  async function carregarRelatorio() {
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
    } else if (success && data == null) {
      resumo.value = {
        itens: [],
        valor_total_estoque: 0,
        soma_por_tipo: { material: 0, farmacologico: 0, medicamento_vet: 0 }
      }
      console.warn('Sem dados para os filtros aplicados:', message)
    } else {
      console.warn('Falha ao carregar relatório:', message)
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
  
  function exportarPDF() {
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

    doc.save('relatorio_posicao_estoque.pdf')
}
  
function exportarPlanilha() {
  const data = resumo.value.itens.map(item => ({
    Item: item.item_nome,
    Quantidade: item.quantidade,
    'Unidade de Medida': item.unidade_medida,
    'Preço Unitário': `R$ ${item.valor_unitario.toFixed(2)}`,
    'Preço Total': `R$ ${item.valor_total.toFixed(2)}`
  }))

  data.push({
    Item: 'TOTAL',
    Quantidade: resumo.value.itens.length,
    'Unidade de Medida': '',
    'Preço Unitário': '',
    'Preço Total': `R$ ${resumo.value.valor_total_estoque.toFixed(2)}`
  })

  const worksheet = XLSX.utils.json_to_sheet(data)

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Posição de Estoque')

  XLSX.writeFile(workbook, 'relatorio_posicao_estoque.xlsx')
}
  
  onMounted(() => {
    carregarRelatorio()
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

.btn-exportar{
    background-color: #26A69A;
    color: white;
}
</style>

  