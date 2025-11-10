<template>
  <div>
    <!-- Barra de filtros e ações -->
    <div class="filters-bar mb-4">
      <!-- Linha 1: Filtros principais -->
      <v-row class="mb-3">
        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.categoria"
            :items="categorias"
            item-title="text"
            item-value="value"
            label="Filtrar por Categoria"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-filter-variant"
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.origem"
            :items="origens"
            item-title="text"
            item-value="value"
            label="Filtrar por Origem"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-filter-variant"
          />
        </v-col>

        <v-col cols="12" md="6" class="d-flex align-center gap-2">
          <v-btn color="primary" @click="buscar" prepend-icon="mdi-magnify">
            Buscar
          </v-btn>
          <v-btn
            variant="outlined"
            color="grey"
            @click="limparFiltros"
            prepend-icon="mdi-filter-remove"
          >
            Limpar Filtros
          </v-btn>
        </v-col>
      </v-row>

      <!-- Linha 2: Campos de data e documento -->
      <v-row class="mb-3">
        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.data_inicio"
            label="Data Inicial *"
            type="date"
            variant="outlined"
            density="compact"
            hide-details
            :error="erros.data_inicio"
            :error-messages="erros.data_inicio ? 'Campo obrigatório' : ''"
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.data_fim"
            label="Data Final *"
            type="date"
            variant="outlined"
            density="compact"
            hide-details
            :error="erros.data_fim"
            :error-messages="erros.data_fim ? 'Campo obrigatório' : ''"
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.nome_item"
            label="Nome do Item"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-magnify"
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.documento_origem"
            label="Documento de Origem"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <!-- Linha 3: Botões de Exportação -->
      <v-row>
        <v-col cols="12" class="d-flex gap-2 align-center">
          <span class="export-label">
            <v-icon size="20">mdi-download</v-icon>
            Exportar:
          </span>
          <v-btn
            variant="outlined"
            class="pdf-btn"
            @click="exportarPDF"
            prepend-icon="mdi-file-pdf-box"
            size="small"
          >
            PDF
          </v-btn>
          <v-btn
            variant="outlined"
            class="excel-btn"
            @click="exportarPlanilha"
            prepend-icon="mdi-file-excel"
            size="small"
          >
            Excel
          </v-btn>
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
      <v-table v-else-if="entradasFiltradas.length !== 0" class="reports-table">
        <thead>
          <tr class="table-header">
            <th class="text-left table-header-cell">Nome do Item</th>
            <th class="text-left table-header-cell">Quantidade</th>
            <th class="text-left table-header-cell">Lote</th>
            <th class="text-left table-header-cell">Data Entrada</th>
            <th class="text-left table-header-cell">Vencimento</th>
            <th class="text-left table-header-cell">Origem</th>
            <th class="text-left table-header-cell">Documento</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in pageItems" :key="index" class="table-row">
            <td class="table-cell">{{ item.item_nome }}</td>
            <td class="table-cell">{{ item.quantidade }}</td>
            <td class="table-cell">{{ item.lote }}</td>
            <td class="table-cell">{{ item.data_entrada }}</td>
            <td class="table-cell">{{ item.validade }}</td>
            <td class="table-cell">
              {{ formatarOrigemParaExibicao(item.origem) }}
            </td>
            <td class="table-cell">{{ item.documento_origem }}</td>
          </tr>
        </tbody>
      </v-table>

      <!-- Mensagens de erro ou vazio -->
      <div v-else class="empty-state text-center pa-8">
        <div v-if="errorMessage">
          <v-icon size="64" color="error" class="mb-4"
            >mdi-alert-circle-outline</v-icon
          >
          <p class="text-h6 mb-2">Erro ao carregar relatório</p>
          <p class="text-body-2 text-grey-darken-1">
            Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.
          </p>
        </div>
        <div v-else>
          <v-icon size="64" color="primary" class="mb-4"
            >mdi-file-document-outline</v-icon
          >
          <p class="text-h6 mb-2">Nenhum dado encontrado</p>
          <p class="text-body-2 text-grey-darken-1">
            Não há entradas de estoque para os filtros aplicados. Ajuste os
            filtros e tente novamente.
          </p>
        </div>
      </div>

      <!-- Footer com paginação -->
      <div v-if="entradasFiltradas.length !== 0" class="table-footer">
        <div class="d-flex align-center justify-space-between pa-4">
          <div class="d-flex align-center gap-2">
            <span class="text-body-2">Itens por página:</span>
            <v-select
              v-model="itemsPerPage"
              :items="[10, 25, 50]"
              variant="outlined"
              density="compact"
              hide-details
              style="width: 70px"
              @update:model-value="updatePagination"
            />
          </div>

          <div class="text-body-2">
            {{ Math.min((currentPage - 1) * itemsPerPage + 1, totalItems) }} -
            {{ Math.min(currentPage * itemsPerPage, totalItems) }} de
            {{ totalItems }}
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
import { ref, watch } from "vue";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import apiRelatorio from "@/services/apiRelatorio";

interface EntradaEstoque {
  item_nome: string;
  quantidade: number;
  data_entrada: string;
  origem: string;
  documento_origem: string;
  validade: string;
  lote: string;
}

const entradas = ref<EntradaEstoque[]>([]);
const entradasFiltradas = ref<EntradaEstoque[]>([]);
const pageItems = ref<EntradaEstoque[]>([]);
const loading = ref(false);
const errorMessage = ref(false);
const currentPage = ref(1);
const itemsPerPage = ref(10);
const totalItems = ref(0);
const totalPages = ref(0);

const filtros = ref({
  categoria: "",
  origem: "",
  data_inicio: "",
  data_fim: "",
  nome_item: "",
  documento_origem: "",
});

const erros = ref({
  data_inicio: false,
  data_fim: false,
});

const categorias = [
  { text: "Todas as Categorias", value: "" },
  { text: "Material", value: "Material" },
  { text: "Farmacológico", value: "Farmacológico" },
  { text: "Medicamento Veterinário", value: "Medicamento Veterinário" },
];

const origens = [
  { text: "Todas as Origens", value: "" },
  { text: "Compra", value: "compra" },
  { text: "Devolução", value: "devolucao" },
  { text: "Empréstimo", value: "emprestimo" },
];

async function buscar() {
  // Validação campos obrigatórios
  erros.value.data_inicio = !filtros.value.data_inicio;
  erros.value.data_fim = !filtros.value.data_fim;

  if (erros.value.data_inicio || erros.value.data_fim) {
    return;
  }

  loading.value = true;
  errorMessage.value = false;

  try {
    let tipo_item: "material" | "farmacologico" | "medicamento_vet" | undefined;
    switch (filtros.value.categoria) {
      case "":
        tipo_item = undefined;
        break; // Todas as categorias
      case "Material":
        tipo_item = "material";
        break;
      case "Farmacológico":
        tipo_item = "farmacologico";
        break;
      case "Medicamento Veterinário":
        tipo_item = "medicamento_vet";
        break;
      default:
        tipo_item = undefined;
    }

    const { success, data } = await apiRelatorio.getRelatorioEntradas({
      data_inicio: formatarDataParaApi(filtros.value.data_inicio),
      data_fim: formatarDataParaApi(filtros.value.data_fim),
      categoria: tipo_item,
      origem: filtros.value.origem, // Adicionar o filtro de origem
    });

    if (success && data) {
      entradas.value = data.map((item: any) => ({
        item_nome: item.nome_item,
        quantidade: item.quantidade_entrada,
        data_entrada: item.data_entrada,
        origem: item.subtipo, // Corrigido: usar 'subtipo' em vez de 'tipo_entrada'
        validade: item.validade,
        lote: item.lote,
        documento_origem: item.documento_origem,
      }));

      // Aplicar todos os filtros de texto localmente
      entradasFiltradas.value = entradas.value.filter((e) => {
        const contemDocumento =
          !filtros.value.documento_origem ||
          e.documento_origem
            .toLowerCase()
            .includes(filtros.value.documento_origem.toLowerCase());

        const contemOrigem =
          !filtros.value.origem || e.origem === filtros.value.origem;

        const contemNomeItem =
          !filtros.value.nome_item ||
          e.item_nome
            .toLowerCase()
            .includes(filtros.value.nome_item.toLowerCase());

        return contemDocumento && contemOrigem && contemNomeItem;
      });

      // Atualizar paginação
      totalItems.value = entradasFiltradas.value.length;
      totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value);
      currentPage.value = 1;
      updatePageItems();
    } else {
      entradas.value = [];
      entradasFiltradas.value = [];
      pageItems.value = [];
      totalItems.value = 0;
      totalPages.value = 0;
    }
  } catch (error) {
    console.error("Erro ao buscar relatório:", error);
    errorMessage.value = true;
    entradas.value = [];
    entradasFiltradas.value = [];
    pageItems.value = [];
    totalItems.value = 0;
    totalPages.value = 0;
  } finally {
    loading.value = false;
  }
}

function limparFiltros() {
  filtros.value = {
    categoria: "",
    origem: "",
    data_inicio: "",
    data_fim: "",
    nome_item: "",
    documento_origem: "",
  };
  entradas.value = [];
  entradasFiltradas.value = [];
  pageItems.value = [];
  totalItems.value = 0;
  totalPages.value = 0;
  currentPage.value = 1;
  erros.value.data_inicio = false;
  erros.value.data_fim = false;
  errorMessage.value = false;
}

function updatePageItems() {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  pageItems.value = entradasFiltradas.value.slice(start, end);
}

function updatePagination() {
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value);
  currentPage.value = 1;
  updatePageItems();
}

function exportarPDF() {
  if (entradasFiltradas.value.length === 0) {
    alert("Não há dados para exportar");
    return;
  }

  const dataHoje = new Date().toISOString().split("T")[0];
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Relatório - Entradas de Estoque", 14, 22);
  const tableColumn = [
    "Item",
    "Qtd",
    "Lote",
    "Data",
    "Vencimento",
    "Origem",
    "Documento",
  ];
  const tableRows = entradasFiltradas.value.map((item) => [
    item.item_nome,
    item.quantidade.toString(),
    item.lote,
    item.data_entrada,
    item.validade,
    formatarOrigemParaExibicao(item.origem),
    item.documento_origem,
  ]);
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 30,
  });
  doc.save(`relatorio_entradas_estoque_${dataHoje}.pdf`);
}

function exportarPlanilha() {
  if (entradasFiltradas.value.length === 0) {
    alert("Não há dados para exportar");
    return;
  }

  const dataHoje = new Date().toISOString().split("T")[0];
  const data = entradasFiltradas.value.map((item) => ({
    Item: item.item_nome,
    "Quantidade Entrada": item.quantidade,
    "Lote Correspondente": item.lote,
    "Data da Entrada": item.data_entrada,
    Vencimento: item.validade,
    "Origem da Entrada": formatarOrigemParaExibicao(item.origem),
    "Documento de Origem": item.documento_origem,
  }));
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Entradas");
  XLSX.writeFile(workbook, `relatorio_entradas_estoque_${dataHoje}.xlsx`);
}

function formatarOrigemParaExibicao(origem: string): string {
  const mapeamento: { [key: string]: string } = {
    compra: "Compra",
    devolucao: "Devolução",
    emprestimo: "Empréstimo",
  };
  return mapeamento[origem] || origem;
}

function formatarDataParaApi(data: string): string {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}-${mes}-${ano}`;
}

// watch para limpar erros automaticamente
watch(
  () => filtros.value.data_inicio,
  (newVal) => {
    if (newVal) erros.value.data_inicio = false;
  }
);

watch(
  () => filtros.value.data_fim,
  (newVal) => {
    if (newVal) erros.value.data_fim = false;
  }
);
</script>

<style scoped>
.filters-bar {
  background: transparent;
  padding: 30px;
  margin: 0;
  border-radius: 0;
  position: relative;
  z-index: 2;
  box-shadow: none;
}

.export-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #757575;
}

.pdf-btn {
  color: #d32f2f !important;
  border-color: #d32f2f !important;
}

.pdf-btn:hover {
  background-color: #d32f2f !important;
  color: white !important;
}

.excel-btn {
  color: #2e7d32 !important;
  border-color: #2e7d32 !important;
}

.excel-btn:hover {
  background-color: #2e7d32 !important;
  color: white !important;
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: none;
  margin: 0;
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
  gap: 8px !important;
}

.gap-3 {
  gap: 12px !important;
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
