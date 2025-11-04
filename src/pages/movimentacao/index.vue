<template>
  <div class="movimentacao-page">
    <v-container fluid class="pa-4">
      <div class="page-header mb-4">
        <h1 class="page-title">Movimentações</h1>
        <p class="page-subtitle">
          Selecione uma das opções para mostrar as movimentações
        </p>
      </div>

      <div class="content-card">
        <div class="filters-bar mb-4">
          <div class="d-flex align-center gap-3 flex-wrap">
            <v-select
              v-model="type"
              :items="['Entrada', 'Saída', 'Perda', 'Vencimento']"

              label="Tipo de Movimentação"
              variant="outlined"
              density="compact"
              hide-details
              class="type-select"
              @update:model-value="onTypeChange"
            />

            <v-spacer />

            <v-text-field
              v-model="query"
              :placeholder="placeholder"
              prepend-inner-icon="mdi-magnify"
              variant="lined"
              density="compact"
              hide-details
              class="search-field"
              @update:model-value="onSearchInput"
            />

            <v-spacer />

            <v-btn
              color="success"
              prepend-icon="mdi-plus"
              class="add-btn"
              @click="goToAddMovimentacao"
            >
              Nova Movimentação
            </v-btn>
          </div>
        </div>

        <div class="table-container">
          <div v-if="loading" class="text-center pa-8">
            <v-progress-circular color="primary" indeterminate />
          </div>

          <v-table v-else-if="movements.length > 0" class="data-table">
            <thead>
              <tr class="table-header">
                <th
                  v-for="col in columns"
                  :key="col"
                  class="text-center table-header-cell"
                >
                  {{ col }}
                </th>
                <th class="text-center table-header-cell">Data</th>
                <th class="text-center table-header-cell">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="mov in movements" :key="mov.id" class="table-row">
                <td class="text-center table-cell">{{ mov.id }}</td>
                <td class="text-center table-cell">
                  {{ getSecondColumnValue(mov) }}
                </td>
                <td class="text-center table-cell">
                  {{ formatDate(mov.data) }}
                </td>
                <td class="text-center table-cell text-center">
                  <div class="text-center action-buttons">
                    <v-menu>
                      <template v-slot:activator="{ props }">
                        <v-btn
                          v-bind="props"
                          icon
                          variant="text"
                          size="small"
                          class="gear-btn"
                        >
                          <img
                            src="@/assets/icons/engrenagem.svg"
                            alt="Ações"
                            class="gear-icon"
                          />
                        </v-btn>
                      </template>
                      <v-list density="compact">
                        
                        
                        <v-list-item @click="visualizarMov(mov)" class="menu-item-view">
                        <template v-slot:prepend>
                          <v-icon color="info">mdi-eye</v-icon>
                        </template>
                        <v-list-item-title>Visualizar</v-list-item-title>
                      </v-list-item>

                        <v-list-item @click="confirmarExclusao(mov)" class="menu-item-delete">
                          <template v-slot:prepend>
                            <v-icon color="red">mdi-delete</v-icon>
                          </template>
                          <v-list-item-title>Excluir</v-list-item-title>
                        </v-list-item>

                      </v-list>
                    </v-menu>
                  </div>
                </td>
              </tr>
            </tbody>
          </v-table>

                    <div v-else class="empty-state text-center pa-8">
            <div v-if="errorMessage">
              <v-icon size="64" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
              <p class="text-h6 mb-2">Erro ao carregar movimentações</p>
              <p class="text-body-2 text-grey-darken-1">Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.</p>
            </div>
            <div v-else>
              <v-icon size="64" color="#74a4d9" class="mb-4">mdi-folder-open-outline</v-icon>
              <p class="text-h6 mb-2">Nenhuma movimentação encontrada</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                {{ query ? 'Não há movimentações que correspondam à sua busca.' : 'Ainda não há movimentações cadastradas no sistema.' }}
              </p>
              <v-btn v-if="!query" color="success" prepend-icon="mdi-plus" @click="goToAddMovimentacao">
                Cadastrar primeira movimentação
              </v-btn>
            </div>
          </div>

          <div v-if="movements.length > 0" class="table-footer">
            <div class="d-flex align-center justify-space-between pa-4">
              <div class="d-flex align-center gap-2">
                <span class="text-body-2">Itens por página:</span>
                <v-select
                  v-model="itemsPerPage"
                  :items="[10, 25, 50]"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="width: 80px"
                  @update:model-value="onItemsPerPageChange"
                />
              </div>
              <div class="text-body-2">Página {{ page }} de {{ maxPage }}</div>
              <v-pagination
                v-model="page"
                :length="maxPage"
                :total-visible="5"
                density="compact"
                @update:model-value="pageChange"
              />
            </div>
          </div>
        </div>
      </div>

  <v-dialog v-model="dialogConfirm" max-width="500px" persistent>
    <v-card class="deactivate-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>Excluir Movimentação</span>
          <v-btn icon variant="text" size="small" @click="dialogConfirm = false" :disabled="loading">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>
      
      <v-card-text class="dialog-content">
        <div class="confirmation-message">
          <v-icon size="48" color="warning" class="mb-4">mdi-alert-circle-outline</v-icon>
          <p class="text-h6 mb-2">Tem certeza que deseja excluir a Movimentação selecionada?</p>
          <p class="text-body-2 text-grey-darken-1">Esta ação irá remover a movimentação permanentemente.</p>
        </div>
      </v-card-text>
      
      <v-card-actions class="dialog-actions pa-4">
        <v-btn
          variant="outlined"
          color="grey"
          @click="dialogConfirm = false"
          :disabled="loading"
        >
          <v-icon left>mdi-close</v-icon>
          CANCELAR
        </v-btn>
        <v-spacer />
        <v-btn
          variant="flat"
          color="warning"
          @click="excluirMovConfirmado"
          :loading="deleting"
          :disabled="loading"
        >
          <v-icon left>mdi-delete</v-icon>
          EXCLUIR
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

      <v-snackbar
        v-model="snackbar.show"
        :color="snackbar.color"
        timeout="3000"
      >
        {{ snackbar.message }}
      </v-snackbar>

      <MovementStepper
        v-model="dialogStepper"
        :movement="selectedMovement"
        :type="type"
      />
    </v-container>
  </div>
</template>

<script>
import MovementStepper from '@/components/dialogs/MovementStepper.vue';
import apiMovement from "@/services/apiMovement";

export default {
  components: { MovementStepper },
  data() {
    return {
      loading: false,
      deleting: false,
      errorMessage: false,
      dialogStepper: false,
      dialogConfirm: false,
      snackbar: { show: false, message: "", color: "success" },

      movements: [],
      page: 1,
      itemsPerPage: 10,
      maxPage: 1,
      query: "",
  type: "Entrada",
      debounce: null,

  // cache de lotes por movimentação (mov.id -> numero_lote)
  loteCache: {},
  loadingLoteIds: {},

      selectedMovement: null,
      movementToDelete: null,

      columnsByType: {
        Entrada: ["Movimentação ID", "Fornecedor"],
        Saída: ["Movimentação ID", "Setor"],
        Perda: ["Movimentação ID", "Lote"],
        Vencimento: ["Movimentação ID", "Lote"],
      },
    };
  },
  computed: {
    columns() {
      return this.columnsByType[this.type];
    },
    placeholder() {
      return "Pesquisar";
    },
  },
  methods: {
    async loadData() {
      this.loading = true;
      this.errorMessage = false;
      const apiFunctions = {
        Entrada: apiMovement.searchMovementEntry,
        Saída: apiMovement.searchMovement,
        Perda: apiMovement.searchMovementLoss,
        Vencimento: apiMovement.searchMovementDue,
      };

      const searchFunction =
        apiFunctions[this.type] ||
        (() =>
          Promise.resolve({
            data: [],
            pagination: { total_pages: 1, total_itens: 0 },
          }));
      try {
        const res = await searchFunction(
          this.query,
          this.page,
          this.itemsPerPage
        );

        if (res?.error) {
          this.errorMessage = true;
          this.movements = [];
          this.maxPage = 1;
        } else {
          this.movements = res?.data || [];
          const totalItens = res?.pagination?.total_movimentacao || 0;
          this.maxPage = Math.ceil(totalItens / this.itemsPerPage) || 1;
        }
      } catch (err) {
        console.error("Falha ao carregar movimentações:", err);
        this.errorMessage = true;
        this.movements = [];
        this.maxPage = 1;
      } finally {
        this.loading = false;
      }
    },

    onSearchInput() {
      clearTimeout(this.debounce);
      this.debounce = setTimeout(() => {
        this.page = 1;
        this.loadData();
      }, 500);
    },

    onTypeChange() {
      this.page = 1;
      this.query = "";
      this.movements = [];
      this.loadData();
    },

    onItemsPerPageChange() {
      this.page = 1;
      this.loadData();
    },

    pageChange(newPage) {
      this.page = newPage;
      this.loadData();
    },

    goToAddMovimentacao() {
      const map = {
        Entrada: 'entrada',
        Saída: 'saida',
        Perda: 'perda',
        Vencimento: 'vencimento',
      };
      const tipo = map[this.type] || String(this.type || '').toLowerCase();
      this.$router.push({ path: '/movimentacao/adicionar', query: { tipo } });
    },

    getSecondColumnValue(mov) {
      if (this.type === "Entrada") {
        return (
          mov.fornecedor_nome ||
          mov.fornecedor?.nome ||
          mov.fornecedor_id ||
          "Não informado"
        );
      }
      if (this.type === "Saída") {
        return (
          mov.setor_nome ||
          mov.setor?.nome ||
          mov.setor_codigo ||
          mov.setor_id ||
          "Não informado"
        );
      }

      const cached = this.loteCache[mov.id];
      if (cached) return cached;

      // kick off background load (no await) and show loading text
      this.loadLoteForMovement(mov).catch((e) => {
        console.debug('Erro ao carregar lote para mov', mov.id, e);
      });

      return 'Carregando...';
    },

    async loadLoteForMovement(mov) {
      if (!mov || !mov.id) return;
      if (this.loteCache[mov.id] || this.loadingLoteIds[mov.id]) return;
      this.loadingLoteIds[mov.id] = true;
      try {
        const res = await apiMovement.getMovementDetailsById(mov.id);
        const data = res?.data || res;
        const loteObj = (data && data.lotes && data.lotes[0]) || null;
        const numero = loteObj?.numero_lote || loteObj?.numero || null;
  if (numero) this.loteCache = { ...this.loteCache, [mov.id]: numero };
  else this.loteCache = { ...this.loteCache, [mov.id]: 'N/A' };
      } catch (err) {
  console.error('Falha ao carregar lote da movimentação', mov.id, err);
  this.loteCache = { ...this.loteCache, [mov.id]: 'N/A' };
      } finally {
        this.loadingLoteIds[mov.id] = false;
      }
    },

    formatDate(dateString) {
      if (!dateString) return "N/A";
      const date = new Date(dateString);
      return date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
    },

    visualizarMov(mov) {
      this.selectedMovement = mov;
      this.dialogStepper = true;
      console.log("Visualizar:", mov);
    },

    confirmarExclusao(mov) {
      this.movementToDelete = mov;
      this.dialogConfirm = true;
    },

    async excluirMovConfirmado() {
      if (!this.movementToDelete) return;
      this.deleting = true;

      try {
        await apiMovement.deleteMovement(
          this.movementToDelete.id,
          this.movementToDelete.tipo_movimentacao
        );

        this.snackbar = {
          show: true,
          message: "Movimentação excluída!",
          color: "success",
        };
      } catch (error) {
        console.error("Erro ao excluir:", error);
        const msg = error?.message || "Erro ao excluir a movimentação.";
        this.snackbar = { show: true, message: msg, color: "error" };
      } finally {
        this.deleting = false;
        this.dialogConfirm = false;
        this.loadData();
      }
    },
  },
  mounted() {
    this.loadData();
  },
};
</script>

<style scoped>
.movimentacao-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding-top: 20px;
  padding-right: 10px;
  padding-left: 10px;
  position: flex;
}

.movimentacao-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}
.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 40px ;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 80.5%;
  
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  margin-top: 60px;
  margin-left: 20px;
  
}
.filters-bar {
  padding: 100px 20px 20px 20px;
  position: relative;
  z-index: 2;
}
.search-field {
  background: #d9d9d9;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  min-width: 300px;
}
.add-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  background-color: #4caf50;
  box-shadow: 0 3px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.2s ease;
}
.add-btn:hover {
  background-color: #45a049;
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

.cancel-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  background-color: #ababab;
  transition: all 0.2s ease;
}
.cancel-btn:hover {
  background-color: #ababab;
  box-shadow: 0 6px 20px #919191;
  transform: translateY(-2px);
}
hr {
  height: 1px;
  width: 98%;
  align-self: center;
  border: none;
  background-color: #bbbbbb;
}

.popup-text {
  color: #7f7f7f;
  margin: 5%;
}

.deactivate-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
}

.dialog-title .v-btn {
  color: white;
}

.dialog-content {
  padding: 32px 24px !important;
}

.confirmation-message {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.confirmation-message p {
  margin: 0;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
}

.dialog-actions .v-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  padding: 8px 24px;
}

.dialog-actions .v-btn[color="grey"] {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.dialog-actions .v-btn[color="grey"]:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.dialog-actions .v-btn[color="warning"] {
  background: linear-gradient(135deg, #ff9800 0%, #fb8c00 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="warning"]:hover {
  box-shadow: 0 6px 16px rgba(255, 152, 0, 0.4);
  transform: translateY(-2px);
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 0 0 8px 8px;
}
.data-table {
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
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}
.action-btn {
  width: 32px;
  height: 32px;
  background-color: #1887b4;
  color: white;
  border-radius: 6px;
  transition: all 0.2s ease;
}
.action-btn:hover {
  background-color: #0b4d66;
  transform: scale(1.05);
}
.gear-btn {
  width: 32px;
  height: 32px;
  background-color: #1887b4;
  border-radius: 6px;
  transition: all 0.2s ease;
}
.gear-btn:hover {
  background-color: #156a8f;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(24, 135, 180, 0.3);
}
.gear-icon {
  width: 20px;
  height: 20px;
}
.table-footer {
  border-top: 1px solid #e0e0e0;
  background: linear-gradient(180deg, #fafbfc 0%, #f4f6f8 100%);
}
.gap-2 {
  gap: 8px;
}
.gap-3 {
  gap: 12px;
}
.flex-wrap {
  flex-wrap: wrap;
}
.type-select {
  max-width: 250px;
  min-width: 200px;
}

.menu-item-view:hover {
  background-color: #e3f2fd;
}

.menu-item-delete:hover {
  background-color: #ffebee;
}

/* Responsivo */
@media (max-width: 768px) {
  .filters-bar .d-flex {
    flex-direction: column !important;
    gap: 12px !important;
  }

  .search-field {
    max-width: 100% !important;
  }

  .add-btn {
    width: 100% !important;
  }

  .inventory-page {
    padding: 10px 0;
  }

  .filters-bar,
  .table-container {
    margin-left: -8px;
    margin-right: -8px;
    border-radius: 0;
  }

  .dialog-actions .v-btn {
    min-width: 100px;
    font-size: 13px;
  }

  @media (min-width: 769px) {
    .filters-bar,
    .table-container {
      margin-left: 0;
      margin-right: 0;
      border-radius: 8px;
    }
  }
}
</style>
