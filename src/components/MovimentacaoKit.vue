<template>
  <v-card flat>
    <v-card-text>
      <div class="section-content">
        <div class="d-flex align-center gap-3 flex-wrap controls-row">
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
            @click="goToRegisterMovKit"
          >
            Nova Movimentação de Kit
          </v-btn>
        </div>

        <div class="table-container">
          <div v-if="loading" class="text-center pa-8">
            <v-progress-circular color="primary" indeterminate />
          </div>

          <v-table v-else-if="kits.length > 0" class="data-table">
            <thead>
              <tr class="table-header">
                <th class="text-center table-header-cell">Kit</th>
                <th class="text-center table-header-cell">Data da Saída</th>
                <th class="text-center table-header-cell">Setor</th>
                <th class="text-center table-header-cell">Status</th>
                <th class="text-center table-header-cell">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="kit in kits"
                :key="kit.id"
                :class="[
                  'table-row',
                  { 'row-inactive': kit.status === 'cancelado' },
                ]"
              >
                <td class="text-center table-cell">{{ kit.kit.nome }}</td>
                <td class="text-center table-cell">
                  {{ formatDate(kit.data_saida) }}
                </td>
                <td class="text-center table-cell">
                  {{ kit.setor.nome }}
                </td>
                <td class="text-center table-cell">
                  <div class="status-cell">
                    <span
                      v-if="kit.status === 'aberto'"
                      class="status-dot open"
                      aria-hidden="true"
                    ></span>
                    <span v-else-if="kit.status === 'devolvido'"
                      ><v-icon color="success">mdi-check-circle</v-icon>
                    </span>
                    <span class="status-text">{{ getStatus(kit.status) }}</span>
                  </div>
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
                        <v-list-item
                          @click="visualizarMovKit(kit)"
                          class="menu-item-view"
                        >
                          <template v-slot:prepend>
                            <v-icon color="info">mdi-eye</v-icon>
                          </template>
                          <v-list-item-title>Visualizar</v-list-item-title>
                        </v-list-item>

                        <v-list-item
                          @click="devolver(kit)"
                          class="menu-item-devolve"
                          :disabled="kit.status === 'devolvido'"
                        >
                          <template v-slot:prepend>
                            <v-icon color="success"
                              >mdi-clipboard-arrow-left</v-icon
                            >
                          </template>
                          <v-list-item-title
                            >Registrar Devolução</v-list-item-title
                          >
                        </v-list-item>

                        <v-list-item
                          @click="confirmarCancelamento(kit)"
                          class="menu-item-cancela"
                          :disabled="kit.status === 'devolvido'"
                        >
                          <template v-slot:prepend>
                            <v-icon color="red">mdi-cancel</v-icon>
                          </template>
                          <v-list-item-title
                            >Cancelar Movimentação</v-list-item-title
                          >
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
              <v-icon size="64" color="error" class="mb-4"
                >mdi-alert-circle-outline</v-icon
              >
              <p class="text-h6 mb-2">Erro ao carregar Kits</p>
              <p class="text-body-2 text-grey-darken-1">
                Um erro ocorreu no sistema. Por favor, tente novamente mais
                tarde.
              </p>
            </div>
            <div v-else>
              <v-icon size="64" color="#74a4d9" class="mb-4"
                >mdi-folder-open-outline</v-icon
              >
              <p class="text-h6 mb-2">Nenhum kit encontrado</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                {{
                  query
                    ? "Não há kits que correspondam à sua busca."
                    : "Ainda não há kits cadastrados no sistema."
                }}
              </p>
            </div>
          </div>

          <div v-if="kits.length > 0" class="table-footer">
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

      <v-dialog v-model="dialogConfirm" max-width="500px">
        <v-card class="deactivate-dialog">
          <v-card-title class="dialog-title">
            <div class="d-flex align-center justify-space-between">
              <span>Cancelar Movimentação</span>
              <v-btn
                icon
                variant="text"
                size="small"
                @click="dialogConfirm = false"
                :disabled="cancelling"
              >
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </div>
          </v-card-title>

          <v-card-text class="dialog-content">
            <div class="confirmation-message">
              <v-icon size="48" color="warning" class="mb-4"
                >mdi-alert-circle-outline</v-icon
              >
              <p class="text-h6 mb-2">
                Tem certeza que deseja cancelar a movimentação de kit
                selecionada?
              </p>
              <p class="text-body-2 text-grey-darken-1">
                Esta ação irá cancelar a movimentação atual do kit selecionado.
              </p>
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
              VOLTAR
            </v-btn>
            <v-spacer />
            <v-btn
              variant="flat"
              color="warning"
              @click="cancelarMovimentacaoConfirmada"
              :loading="cancelling"
              :disabled="loading"
            >
              <v-icon left>mdi-delete</v-icon>
              CANCELAR MOVIMENTAÇÃO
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

      <KitMovimentacaoStepper v-model="dialogStepper" :kit="selectedKit" />
      <v-dialog v-model="dialogReturn" max-width="900px">
        <v-card class="returnkit-dialog">
          <component
            :is="returnComponent"
            :kit="selectedKit"
            v-if="returnComponent"
            @close="onReturnClose"
            @retorno-salvo="onReturnSaved"
            @erro-salvar-retorno="onReturnError"
          />
        </v-card>
      </v-dialog>
    </v-card-text>
  </v-card>
</template>

<script>
import KitMovimentacaoStepper from "@/components/dialogs/KitMovimentacaoStepper.vue";
import apiKit from "@/services/apiKit";
import { IconSymbol } from "vuetify/lib/composables/icons.mjs";

export default {
  components: { KitMovimentacaoStepper },
  data() {
    return {
      loading: false,
      deleting: false,
      errorMessage: false,
      dialogStepper: false,
      dialogReturn: false,
      dialogConfirm: false,
      snackbar: { show: false, message: "", color: "success" },

      kits: [],
      page: 1,
      itemsPerPage: 10,
      maxPage: 1,
      query: "",
      debounce: null,
      selectedKit: null,
      returnComponent: null,
      kitToDelete: null,
    };
  },
  computed: {
    placeholder() {
      return "Pesquisar";
    },
  },
  methods: {
    async loadData() {
      this.loading = true;
      this.errorMessage = false;
      const apiFunctions = {
        kits: apiKit.searchKitMov,
      };

      const searchFunction =
        apiFunctions["kits"] ||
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
          this.kits = [];
          this.maxPage = 1;
        } else {
          this.kits = res?.data || [];
          const pagination = res?.pagination || {};
          const totalItens =
            pagination.total_items ??
            pagination.total_kits ??
            pagination.total ??
            0;
          const perPage = this.itemsPerPage || pagination.limit || 1;
          const calculated = Math.ceil(totalItens / perPage);
          this.maxPage = calculated > 0 ? calculated : 1;
        }
      } catch (err) {
        console.error("Falha ao carregar kits:", err);
        this.errorMessage = true;
        this.kits = [];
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

    onItemsPerPageChange() {
      this.page = 1;
      this.loadData();
    },

    pageChange(newPage) {
      this.page = newPage;
      this.loadData();
    },
    goToRegisterMovKit() {
      this.$router.push({ path: "/kit/adicionarMovimentacao" });
    },

    getStatus(status) {
      if (!status && status !== 0) return "";
      const map = {
        aberto: "Aberto",
        cancelado: "Cancelado",
        fechado: "Fechado",
        devolvido: "Devolvido",
      };
      return (
        map[status] ||
        String(status).charAt(0).toUpperCase() + String(status).slice(1)
      );
    },

    formatDate(dateStr) {
      if (!dateStr) return "";
      try {
        const asString = String(dateStr);
        const datePart = asString.split("T")[0].split(" ")[0];
        const parts = datePart.split("-");
        if (parts.length === 3) {
          const [year, month, day] = parts.map(Number);
          if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
            const dt = new Date(year, month - 1, day);
            return dt.toLocaleDateString("pt-BR");
          }
        }

        const parsed = new Date(asString);
        if (isNaN(parsed)) return asString;
        return (
          String(parsed.getDate()).padStart(2, "0") +
          "/" +
          String(parsed.getMonth() + 1).padStart(2, "0") +
          "/" +
          parsed.getFullYear()
        );
      } catch (e) {
        return dateStr;
      }
    },

    visualizarMovKit(kit) {
      return this.visualizarKit(kit);
    },

    devolver(kit) {
      this.devolverKit(kit);
    },

    async visualizarKit(kit) {
      try {
        this.loading = true;
        const res = await apiKit.getKitMovById(kit.id);
        const data = res?.data || res;
        this.selectedKit = data;
      } catch (err) {
        console.error("Erro ao buscar detalhes do kit", err);
        this.snackbar = {
          show: true,
          message: "Erro ao carregar kit",
          color: "error",
        };
        this.selectedKit = kit;
      } finally {
        this.loading = false;
        this.dialogStepper = true;
      }
    },

    async devolverKit(kit) {
      try {
        this.loading = true;
        const res = await apiKit.getKitMovById(kit.id);
        const data = res?.data || res;
        this.selectedKit = data;
      } catch (err) {
        this.snackbar = {
          show: true,
          message: "Erro ao carregar kit",
          color: "error",
        };
        this.selectedKit = kit;
      } finally {
        this.loading = false;
        try {
          const mod = await import(
            /* @vite-ignore */ "@/components/dialogs/ReturnKit.vue"
          );
          this.returnComponent = mod?.default || mod;
        } catch (importErr) {
          console.error("Failed to load ReturnKit component:", importErr);
          this.snackbar = {
            show: true,
            message: "Erro ao abrir diálogo de devolução",
            color: "error",
          };
          this.returnComponent = null;
        }

        this.dialogReturn = true;
      }
    },

    confirmarCancelamento(kit) {
      this.kitToCancel = kit;
      this.dialogConfirm = true;
    },

    async cancelarMovimentacaoConfirmada() {
      if (!this.kitToCancel) return;
      this.cancelling = true;

      try {
        await apiKit.cancelKitMov(this.kitToCancel.id);
        this.snackbar = {
          show: true,
          message: "Movimentação cancelada com sucesso!",
          color: "success",
        };
      } catch (error) {
        console.error("Erro ao cancelar movimentação:", error);
        const msg = error?.message || "Erro ao cancelar a movimentação.";
        this.snackbar = { show: true, message: msg, color: "error" };
      } finally {
        this.cancelling = false;
        this.dialogConfirm = false;
        this.loadData();
      }
    },
    onReturnClose() {
      this.dialogReturn = false;
      this.returnComponent = null;
    },
    onReturnSaved() {
      this.dialogReturn = false;
      this.returnComponent = null;
      this.snackbar = {
        show: true,
        message: "Devolução registrada com sucesso.",
        color: "success",
      };
      this.loadData();
    },
    onReturnError(payload) {
      const message =
        payload?.message || payload || "Erro ao registrar devolução.";
      this.snackbar = { show: true, message, color: "error" };
    },
  },
  mounted() {
    this.loadData();
  },
};
</script>

<style scoped>
.section-content {
  margin-top: -15px;
  margin-bottom: 40px;
}

.search-field {
  background: #d9d9d9;
  border-radius: 8px;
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

.popup-text {
  color: #7f7f7f;
  margin: 5%;
}

.deactivate-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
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
  margin-top: 12px;
}

.controls-row {
  margin-bottom: 16px;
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
.menu-item-view:hover {
  background-color: #e3f2fd;
}

.menu-item-devolve:hover {
  background-color: #e8f5e9;
}

.menu-item-cancela:hover {
  background-color: #fff8eb;
}

/* Responsivo */
@media (max-width: 768px) {
  .search-field {
    max-width: 100% !important;
  }

  .add-btn {
    width: 100% !important;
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
}

@media (min-width: 769px) {
  .filters-bar,
  .table-container {
    margin-left: 0;
    margin-right: 0;
    border-radius: 8px;
  }
}

.row-inactive {
  opacity: 0.55;
  filter: grayscale(60%);
}
.row-inactive .action-buttons,
.row-inactive .gear-btn {
  pointer-events: none;
  opacity: 0.6;
}

.status-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.status-dot.open {
  background-color: #eb512a;
  box-shadow: 0 0 8px rgba(226, 122, 24, 0.6);
  animation: blink 1.2s infinite ease-in-out;
}

@keyframes blink {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.25);
    opacity: 0.45;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
