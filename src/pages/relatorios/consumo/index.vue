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
        </v-col>
      </v-row>
  
      <!-- Filtros -->
      <v-row>
        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.data_inicio"
            label="Data Inicial *"
            type="date"
            outlined dense
            :error="erros.data_inicio"
            :error-messages="erros.data_inicio ? 'Campo obrigatório' : ''"
          />
        </v-col>
  
        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.data_fim"
            label="Data Final *"
            type="date"
            outlined dense
            :error="erros.data_fim"
            :error-messages="erros.data_fim ? 'Campo obrigatório' : ''"
          />
        </v-col>
  
        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.categoria"
            :items="categorias"
            label="Categoria"
            outlined dense
          />
        </v-col>
  
        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.unidade"
            :items="units"
            label="Unidade"
            outlined dense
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
  /* ------------------ imports / tipos ------------------- */
  import { ref, computed, watch, onMounted } from 'vue'
  import pdfIcon from '@/assets/icon_pdf.png'
  import jsPDF from 'jspdf'
  import autoTable from 'jspdf-autotable'
  
  interface EstatisticaConsumo {
    item_nome: string
    catmat?: string
    descricao?: string
    unidade?: string
    quantidade_consumida: number
    quantidade_estoque: number
    tempo_utilizacao: string
  }
  
  /* ------------------ estado --------------------------- */
  const estatisticas = ref<EstatisticaConsumo[]>([])
  
  const filtros = ref({
    data_inicio: '',
    data_fim: '',
    categoria: '',
    unidade: ''
  })
  
  const erros = ref({ data_inicio: false, data_fim: false })
  const mostrarCompleto = ref(false)
  
  /* selects */
  const categorias = ['Material', 'Farmacológico', 'Medicamento Veterinário']
  
  const units = [
    'AM 1.00 ML','AM 10.00 ML','AM 2.00 ML','AM 2.50 ML','AM 20.00 ML','AM 3.00 ML','AM 4.00 ML','AM 5.00 ML',
    'BIS 15.00 G','BOL 100.00 ML','BOL 250.00 ML','BOL 500.00 ML','CX 100.00 UN','CX 3.00 UN','CX 50',
    'EMB 100.00 UN','EMB 4.50 KG','EMB 500.00 G','ENV',
    'FR 1.00 L','FR 1.00 ML','FR 10.00 ML','FR 100.00 ML','FR 1000.00 ML','FR 15.00 ML','FR 150.00 ML',
    'FR 2.00 ML','FR 20.00 ML','FR 200.00 G','FR 250.00 ML','FR 3.00 ML','FR 30.00 ML','FR 5.00 ML',
    'FR 50.00 ML','FR 500.00 ML','FR-AM','G','GL 5.00 L','FR 300G',
    'M','PAR','PCT 100.00 UN','PCT 50.00 UN','PCT 500.00 UN','POTE 350.00 G','POTE 700.00 G',
    'RO 1.00 UN','RO 1.80 M','RO 10.00 M','RO 100.00 M','RO 15.00 M','RO 25.00 M','RO 4.50 M','RO 91.00 M',
    'SAC 8.00 G','SER 30.00 G','TAB','UN'
  ]
  
  /* ------------------ cabeçalhos dinâmicos -------------- */
  const headersBase = [
    { title: 'Item',                key: 'item_nome' },
    { title: 'Qtd. Consumida',      key: 'quantidade_consumida' },
    { title: 'Qtd. em Estoque',     key: 'quantidade_estoque' },
    { title: 'Tempo Utilização',    key: 'tempo_utilizacao' }
  ]
  const headersExtras = [
    { title: 'CATMAT',              key: 'catmat' },
    { title: 'Descrição Completa',  key: 'descricao' },
    { title: 'Unidade',             key: 'unidade' }
  ]
  
  const headersVisiveis = computed(() =>
    mostrarCompleto.value ? [...headersExtras, ...headersBase] : headersBase
  )
  
  /* ------------------ ordenação alpha ------------------- */
  const estatisticasOrdenadas = computed(() =>
    [...estatisticas.value].sort((a, b) =>
      a.item_nome.localeCompare(b.item_nome, 'pt-BR', { sensitivity: 'base' })
    )
  )
  
  /* ------------------ helpers --------------------------- */
  function formatarDataParaApi(dataStr: string) {
    if (!dataStr) return ''
    const [ano, mes, dia] = dataStr.split('-')
    return `${dia}-${mes}-${ano}`
  }
  
  /* ------------------ ações ----------------------------- */
  async function buscar() {
    erros.value.data_inicio = !filtros.value.data_inicio
    erros.value.data_fim    = !filtros.value.data_fim
    if (erros.value.data_inicio || erros.value.data_fim) return
  
    /* =============== integração backend ===================
    const { success, data } = await apiRelatorio.getEstatisticaConsumo({
      data_inicio : formatarDataParaApi(filtros.value.data_inicio),
      data_fim    : formatarDataParaApi(filtros.value.data_fim),
      categoria   : filtros.value.categoria || null,
      unidade     : filtros.value.unidade   || null,
      completo    : mostrarCompleto.value
    })
    estatisticas.value = success ? data : []
    ======================================================= */
  
    /* MOCK para visualização imediata ---------------------- */
    estatisticas.value = [
      {
        item_nome: 'Dipirona',
        catmat: '12345',
        descricao: 'Dipirona solução 500 mg/mL – fr 10 mL',
        unidade: 'FR 10.00 ML',
        quantidade_consumida: 250,
        quantidade_estoque: 1200,
        tempo_utilizacao: '4 meses'
      },
      {
        item_nome: 'Álcool 70%',
        catmat: '67890',
        descricao: 'Álcool Etílico 70 INPM – fr 1 L',
        unidade: 'FR 1.00 L',
        quantidade_consumida: 30,
        quantidade_estoque: 80,
        tempo_utilizacao: '2 meses'
      }
    ]
  }
  
  function limparFiltros() {
    filtros.value = { data_inicio: '', data_fim: '', categoria: '', unidade: '' }
    estatisticas.value = []
    erros.value.data_inicio = false
    erros.value.data_fim = false
  }
  
  /* ------------------ exportação PDF -------------------- */
  function exportarPDF() {
    const dataHoje = new Date().toISOString().split('T')[0]
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Relatório – Estatísticas de Consumo', 14, 22)
  
    const head = [headersVisiveis.value.map(h => h.title)]
    const body = estatisticasOrdenadas.value.map(item =>
      headersVisiveis.value.map(h => {
        const val = (item as any)[h.key]
        return typeof val === 'number' ? val.toLocaleString('pt-BR') : val ?? ''
      })
    )
  
    autoTable(doc, { head, body, startY: 30 })
    doc.save(`estatistica_consumo_${dataHoje}.pdf`)
  }
  
  /* watchers -> limpam erros visualmente */
  watch(() => filtros.value.data_inicio, v => { if (v) erros.value.data_inicio = false })
  watch(() => filtros.value.data_fim,    v => { if (v) erros.value.data_fim = false })
  
  onMounted(buscar)
  </script>
  
  <style scoped>
  ::v-deep(.custom-table thead th) {
    background-color: #0088b7 !important;
    color: #fff !important;
  }
  .icon-img     { width: 20px; height: 20px; margin-right: 8px }
  .btn-exportar { background-color: #26a69a; color: #fff }
  </style>
  