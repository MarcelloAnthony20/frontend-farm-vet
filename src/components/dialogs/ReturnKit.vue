<template>
  <div class="returnkit-root">
    <div class="returnkit-viewer-content">
      <div class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <div class="d-flex align-center gap-2">
            <v-icon size="28">mdi-medical-bag</v-icon>
            <span>{{ "Registrar Retorno do Kit" }}</span>
          </div>
          <v-btn icon variant="text" size="small" @click="fecharDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </div>

      <div class="dialog-content">
        <div v-if="loading" class="loading-container">
          <v-progress-circular color="primary" indeterminate size="64" />
        </div>

        <div v-else>
          <v-row class="mt-4">
            <v-col cols="12">
              <div class="info-section">
                <div class="section-title">
                  <v-icon color="primary" class="mr-2"
                    >mdi-format-list-bulleted</v-icon
                  >
                  Itens Movimentados
                </div>

                <div
                  v-if="itensMovimentados.length === 0"
                  class="empty-state"
                  style="margin-top: 16px"
                >
                  <p class="empty-state-text">
                    Nenhum item movimentado registrado.
                  </p>
                </div>

                <div v-else style="margin-top: 16px">
                  <v-table>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th class="text-center">Quantidade de Saída</th>
                        <th class="text-center">Quantidade Devolvida</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="(it, idx) in itensMovimentados"
                        :key="it.movimentacao_id || it.item_id || idx"
                      >
                        <td>{{ it.item_nome || "—" }}</td>
                        <td class="text-center">{{ it.quantidade ?? "—" }}</td>
                        <td class="text-center">
                          <v-number-input
                            class="number_input"
                            v-model.number="
                              returnedQuantities[
                                it.movimentacao_id || it.item_id || idx
                              ]
                            "
                            :min="0"
                            :max="it.quantidade ?? null"
                            hide-details
                          />
                        </td>
                      </tr>
                    </tbody>
                  </v-table>
                </div>
              </div>
            </v-col>
          </v-row>
        </div>
      </div>

      <div class="dialog-actions">
        <div class="actions-left">
          <v-btn variant="flat" class="btn-cancelar" @click="fecharDialog">
            <template #prepend>
              <v-icon>mdi-close</v-icon>
            </template>
            CANCELAR
          </v-btn>
        </div>
        <div class="actions-right">
          <v-btn
            variant="flat"
            color="success"
            class="btn-proximo"
            :loading="loading"
            @click="confirmReturn"
          >
            <template #prepend>
              <v-icon>mdi-content-save</v-icon>
            </template>
            SALVAR
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiKit from "@/services/apiKit";
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";

export default {
  name: "ReturnKit",
  props: {
    kit: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      batchs: [],
      item: { nome: "" },
      loading: false,
      movedQuantity: null,
      itens: [],
      itensMovimentados: [],
      lotesMovimentados: [],
      returnedQuantities: {},
      dialogLoteViewer: false,
      loteSelecionado: null,
      activeStep: 1,
      totalSteps: 2,
      carregado: false,
      movSelecionada: null,
    };
  },
  computed: {
    formattedBatch() {
      return this.batchs.join(", ");
    },
  },
  methods: {
    async fetchDetailsKit() {
      console.log("Detalhes da movimentação:", this.kit);
      this.loading = true;
      await this.getItem();
      this.loading = false;
    },

    fecharDialog() {
      this.$emit("close");
      this.activeStep = 1;
    },
    async salvarRetorno() {
      this.loading = true;
      try {
        const items = [];
        for (let idx = 0; idx < this.itensMovimentados.length; idx++) {
          const it = this.itensMovimentados[idx];
          const key = it.movimentacao_id ?? it.item_id ?? idx;
          const qtd = Number(this.returnedQuantities[key] || 0);

          if (!qtd || qtd <= 0) continue;

          const max = Number(it.quantidade ?? 0);
          if (qtd > max) {
            const msg = `Quantidade devolvida (${qtd}) maior que a saída (${max}) para o item ${
              it.item_nome || it.item_id || key
            }`;
            this.$emit("erro-salvar-retorno", msg);
            this.loading = false;
            return;
          }

          items.push({ lote_id: Number(it.lote_id), quantidade: qtd });
        }

        const payload = {
          data_retorno: this._formatReturnDate(),
        };
        if (items.length > 0) payload.items = items;
        await apiKit.returnKitMov(Number(this.kit.id), payload);
        this.$emit("retorno-salvo");
        this.$emit("close");
      } catch (error) {
        console.error("Erro ao salvar retorno do kit:", error);
        this.$emit("erro-salvar-retorno", error?.message || error);
      } finally {
        this.loading = false;
      }
    },

    _formatReturnDate() {
      const d = new Date();
      const YYYY = d.getFullYear();
      const MM = String(d.getMonth() + 1).padStart(2, "0");
      const DD = String(d.getDate()).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      return `${YYYY}-${MM}-${DD} ${hh}:${mm}:${ss}`;
    },

    async confirmReturn() {
      await this.salvarRetorno();
    },

    async getItem() {
      this.loading = true;
      this.itens = [];
      this.lotesMovimentados = [];

      try {
        const response = await apiKit.getKitMovById(this.kit.id);
        const km =
          response?.data?.kit_movimentacao_lote ?? response?.data ?? response;
        const dataArray = Array.isArray(km) ? km : km ? [km] : [];

        this.itens = dataArray;
        this.lotesMovimentados = dataArray
          .map((item) => item?.lote_id ?? item?.lote?.id ?? null)
          .filter((v) => v != null);

        const mapped = await Promise.all(
          dataArray.map(async (entry) => {
            let lote = entry.lote || null;
            if (!lote && entry.lote_id) {
              try {
                const loteRes = await apiLote.getBatchByBatchId(entry.lote_id);
                lote = loteRes?.data ?? loteRes;
              } catch (e) {
                lote = null;
              }
            }

            const itemId =
              lote?.item_id ?? entry.item_id ?? entry.item?.id ?? null;
            let itemNome = "—";
            if (itemId) {
              try {
                const itemRes = await apiItem.getItemById(itemId);
                const itemData = itemRes?.data ?? itemRes;
                itemNome = itemData?.nome || itemNome;
              } catch (e) {}
            }

            return {
              movimentacao_id: entry.id ?? entry.movimentacao_id ?? null,
              item_id: itemId,
              item_nome: itemNome,
              quantidade: entry.quantidade ?? entry.qtd ?? null,
              lote_id: lote?.id ?? entry.lote_id ?? null,
              numero_lote: lote?.numero_lote ?? entry.lote?.numero_lote ?? null,
            };
          })
        );

        this.itensMovimentados = mapped;
        this.returnedQuantities = {};
        this.itensMovimentados.forEach((it, idx) => {
          const key = it.movimentacao_id ?? it.item_id ?? idx;
          this.returnedQuantities[key] = it.quantidade ?? 0;
        });

        if (dataArray.length > 0) {
          this.movedQuantity = dataArray[0].quantidade ?? this.movedQuantity;
        } else {
          this.movedQuantity = null;
        }
      } catch (error) {
        console.error("Erro ao buscar detalhes do kit:", error);
        this.itens = [];
        this.lotesMovimentados = [];
        this.itensMovimentados = [];
        this.movedQuantity = null;
      } finally {
        this.loading = false;
      }
    },
  },
  watch: {
    kit: {
      immediate: true,
      handler(newVal) {
        if (newVal?.id) {
          this.fetchDetailsKit();
        }
      },
    },
  },
};
</script>

<style scoped>
.number_input {
  justify-self: center;
  width: 140px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 12px;
  align-items: center;
}

.text-center {
  text-align: center;
  align-items: center;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.info-section {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #424242;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 2px solid #e0e0e0;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  transition: all 0.2s ease;
}

.info-item:hover {
  border-color: #1887b4;
  box-shadow: 0 2px 8px rgba(24, 135, 180, 0.1);
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: #424242;
}

.returnkit-dialog {
  border-radius: 12px !important;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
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

.gap-2 {
  gap: 8px;
}

.dialog-content {
  padding: 36px 24px !important;
  min-height: 400px;
  background-color: #fafafa;
  overflow-y: auto;
  flex: 1;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  position: sticky;
  bottom: 0;
  z-index: 10;
  flex-shrink: 0;
  width: 100%;
  justify-content: end;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 2;
}

.actions-left,
.actions-right {
  display: flex;
  align-items: flex-end;
  justify-content: end;
  gap: 12px;
}

.actions-left:empty,
.actions-right:empty {
  display: none;
}

.actions-left {
  flex: 1;
  justify-content: flex-start;
}

.actions-right {
  justify-content: flex-end;
  flex: 0 0 auto;
}

.btn-cancelar {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.btn-cancelar:hover {
  background-color: #dad8d8;
  border-color: #757575;
}

/* Responsivo */
@media (max-width: 768px) {
  .dialog-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .actions-left,
  .actions-right {
    width: 100%;
    justify-content: center;
  }

  .dialog-actions .v-btn {
    min-width: 100px;
    font-size: 13px;
    padding: 6px 16px;
  }
}
</style>
