<template>
  <div>
    <!-- Barra de filtros e ações -->
    <div class="filters-bar mb-4">
      <!-- Linha 1: Filtros principais -->
      <v-row class="mb-3">
        <v-col cols="12" md="3">
          <v-autocomplete
            v-model="filtros.setor"
            :items="setores"
            item-title="nome"
            item-value="codigo"
            label="Filtrar por Setor"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-filter-variant"
            @update:model-value="
              (val) => {
                filtros.setor_codigo = val || '';
              }
            "
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.tipoSaida"
            :items="tipoSaidas"
            label="Filtrar por Tipo"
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

      <!-- Linha 2: Campos de data e categoria -->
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
          <v-text-field
            v-model="filtros.nome_item"
            label="Nome do Item"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-magnify"
          />
        </v-col>
      </v-row>

      <!-- Linha 3: Campos adicionais -->
      <v-row class="mb-3">
        <v-col cols="12" md="3">
          <v-text-field
            v-model="filtros.ficha_clinica"
            label="Ficha Clínica"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <!-- Linha 4: Botões de Exportação -->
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
      <v-table v-else-if="saidasFiltradas.length !== 0" class="reports-table">
        <thead>
          <tr class="table-header">
            <th class="text-left table-header-cell">Nome do Item</th>
            <th class="text-left table-header-cell">Valor Unitário</th>
            <th class="text-left table-header-cell">Quantidade Retirada</th>
            <th class="text-left table-header-cell">Data da Saída</th>
            <th class="text-left table-header-cell">Setor de Saída</th>
            <th class="text-left table-header-cell">Ficha do Animal</th>
            <th class="text-left table-header-cell">Valor Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in pageItems" :key="index" class="table-row">
            <td class="table-cell">{{ item.item_nome }}</td>
            <td class="table-cell">
              {{ item.valor_unitario?.toFixed(2) ?? "" }}
            </td>
            <td class="table-cell">{{ item.quantidade }}</td>
            <td class="table-cell">{{ item.data_saida }}</td>
            <td class="table-cell">{{ item.setor }}</td>
            <td class="table-cell">{{ item.ficha_clinica }}</td>
            <td class="table-cell">{{ item.valor_total.toFixed(2) }}</td>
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
            Não há saídas de estoque para os filtros aplicados. Ajuste os
            filtros e tente novamente.
          </p>
        </div>
      </div>

      <!-- Footer com paginação -->
      <div v-if="saidasFiltradas.length !== 0" class="table-footer">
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
import { ref, onMounted, watch } from "vue";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import apiRelatorio from "@/services/apiRelatorio";
import apiSector from "@/services/apiSector";

interface SaidaEstoque {
  item_nome: string;
  quantidade: number;
  data_saida: string;
  setor: string;
  ficha_clinica: string;
  valor_unitario: number;
  valor_total: number;
}

const saidas = ref<SaidaEstoque[]>([]);
const saidasFiltradas = ref<SaidaEstoque[]>([]);
const pageItems = ref<SaidaEstoque[]>([]);
const loading = ref(false);
const errorMessage = ref(false);
const currentPage = ref(1);
const itemsPerPage = ref(10);
const totalItems = ref(0);
const totalPages = ref(0);

const filtros = ref({
  setor: "",
  categoria: "",
  tipoSaida: "Todos os Tipos", // Valor padrão definido
  setor_codigo: "",
  nome_item: "",
  ficha_clinica: "",
  data_inicio: "",
  data_fim: "",
});

const erros = ref({
  data_inicio: false,
  data_fim: false,
});

const setores = ref<any[]>([]);
const tipoSaidas = ["Todos os Tipos", "Consumo FAMEZ", "Empréstimo"];
const categorias = [
  { text: "Todas as Categorias", value: "" },
  { text: "Medicamento Veterinário", value: "medicamento_vet" },
  { text: "Medicamento Humano", value: "farmacologico" },
  { text: "Material", value: "material" },
];

async function buscar() {
  erros.value.data_inicio = !filtros.value.data_inicio;
  erros.value.data_fim = !filtros.value.data_fim;

  if (erros.value.data_inicio || erros.value.data_fim) {
    return;
  }

  loading.value = true;
  errorMessage.value = false;

  try {
    const { success, data } = await apiRelatorio.getRelatorioSaidas({
      data_inicio: formatarDataParaApi(filtros.value.data_inicio),
      data_fim: formatarDataParaApi(filtros.value.data_fim),
      setor_codigo: filtros.value.setor_codigo,
      nome_item: filtros.value.nome_item,
      ficha_clinica: filtros.value.ficha_clinica,
      tipo_saida:
        filtros.value.tipoSaida === "Todos os Tipos"
          ? null
          : filtros.value.tipoSaida,
      categoria: filtros.value.categoria,
    });

    if (success && data) {
      const mapped = data.map((item: any) => ({
        item_nome: item.nome_item,
        quantidade: item.quantidade_retirada,
        data_saida: item.data_saida,
        setor: item.setor,
        ficha_clinica: item.ficha_clinica,
        valor_unitario: item.valor_unitario,
        valor_total: item.valor_total ?? 0,
      }));

      // Filtro apenas por nome do item (local)
      saidas.value = mapped.filter((item) => {
        return (
          !filtros.value.nome_item ||
          item.item_nome
            .toLowerCase()
            .includes(filtros.value.nome_item.toLowerCase())
        );
      });

      saidasFiltradas.value = [...saidas.value].sort((a, b) => {
        const dateA = a.data_saida.split("-").reverse().join("-");
        const dateB = b.data_saida.split("-").reverse().join("-");
        return dateA.localeCompare(dateB);
      });

      // Atualizar paginação
      totalItems.value = saidasFiltradas.value.length;
      totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value);
      currentPage.value = 1;
      updatePageItems();
    } else {
      saidas.value = [];
      saidasFiltradas.value = [];
      pageItems.value = [];
      totalItems.value = 0;
      totalPages.value = 0;
    }
  } catch (error) {
    console.error("Erro ao buscar relatório de saídas:", error);
    errorMessage.value = true;
    saidas.value = [];
    saidasFiltradas.value = [];
    pageItems.value = [];
    totalItems.value = 0;
    totalPages.value = 0;
  } finally {
    loading.value = false;
  }
}

function limparFiltros() {
  filtros.value = {
    setor: "",
    categoria: "",
    tipoSaida: "Todos os Tipos", // Manter valor padrão
    setor_codigo: "",
    nome_item: "",
    ficha_clinica: "",
    data_inicio: "",
    data_fim: "",
  };
  saidas.value = [];
  saidasFiltradas.value = [];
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
  pageItems.value = saidasFiltradas.value.slice(start, end);
}

function updatePagination() {
  totalPages.value = Math.ceil(totalItems.value / itemsPerPage.value);
  currentPage.value = 1;
  updatePageItems();
}

function exportarPDF() {
  if (saidasFiltradas.value.length === 0) {
    alert("Não há dados para exportar");
    return;
  }

  const dataHoje = new Date().toISOString().split("T")[0];
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Relatório - Saídas de Estoque", 14, 22);
  const tableColumn = [
    "Item",
    "V.Unitário",
    "Qtd",
    "Data",
    "Setor",
    "Ficha",
    "V.Total",
  ];
  const tableRows = saidasFiltradas.value.map((item) => [
    item.item_nome,
    item.valor_unitario?.toFixed(2) ?? "",
    item.quantidade,
    item.data_saida,
    item.setor,
    item.ficha_clinica,
    item.valor_total.toFixed(2),
  ]);
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 30,
  });
  doc.save(`relatorio_saidas_estoque_${dataHoje}.pdf`);
}

function exportarPlanilha() {
  if (saidasFiltradas.value.length === 0) {
    alert("Não há dados para exportar");
    return;
  }

  const dataHoje = new Date().toISOString().split("T")[0];
  const data = saidasFiltradas.value.map((item) => ({
    Item: item.item_nome,
    "Valor Unitário": item.valor_unitario,
    "Quantidade Retirada": item.quantidade,
    "Data da Saída": item.data_saida,
    "Setor de Saída": item.setor,
    "Ficha Clínica": item.ficha_clinica,
    "Valor Total de Saída": item.valor_total,
  }));
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Saídas");
  XLSX.writeFile(workbook, `relatorio_saidas_estoque_${dataHoje}.xlsx`);
}

function formatarDataParaApi(data: string): string {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}-${mes}-${ano}`;
}

async function fetchSectors() {
  try {
    const res = await apiSector.getSectors();
    setores.value = [
      { codigo: "", nome: "Todos os Setores" }, // Opção para todos os setores
      ...res.map((sector: any) => ({
        codigo: sector.codigo,
        nome: sector.nome,
      })),
    ];
  } catch (error) {
    console.error("Erro ao buscar setores:", error);
  }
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

onMounted(() => {
  fetchSectors();
});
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
