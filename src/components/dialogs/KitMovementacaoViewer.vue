<template>
  <div class="kit-movement-viewer-content">
    <div v-if="loading" class="loading-container">
      <v-progress-circular color="primary" indeterminate size="64" />
    </div>

    <div v-else>
      <v-row>
        <!-- Coluna Esquerda -->
        <v-col cols="12" md="6">
          <div class="info-section">
            <div class="section-title">
              <v-icon color="primary" class="mr-2">mdi-information</v-icon>
              Informações Básicas
            </div>

            <div
              class="info-grid"
              style="
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
              "
            >
              <div class="info-item" style="width: 47%">
                <div class="info-label">Kit</div>
                <div class="info-value">{{ kit.kit.nome || "—" }}</div>
              </div>
              <div class="info-item" style="width: 47%">
                <div class="info-label">Status</div>
                <div class="info-value">
                  {{ kit.status || "Não informado" }}
                </div>
              </div>
              <div class="info-item" style="width: 100%">
                <div class="info-label">Data Saída</div>
                <div class="info-value">
                  {{ formatDate(kit.data_saida) || "—" }}
                </div>
              </div>
              <div class="info-item" style="width: 100%">
                <div class="info-label">Data Retorno</div>
                <div class="info-value">
                  {{ formatDate(kit.data_retorno) || "Kit ainda não retornou" }}
                </div>
              </div>
            </div>
          </div>
        </v-col>

        <!-- Coluna Direita -->
        <v-col cols="12" md="6">
          <div class="info-section">
            <div class="section-title">
              <v-icon color="primary" class="mr-2">mdi-text-box</v-icon>
              Detalhes
            </div>
            <div class="description-item">
              <div class="description-label">Requerente</div>
              <div class="description-value">
                {{ kit.pessoa_requerente || "Não informado" }}
              </div>
            </div>
            <div class="description-item">
              <div class="description-label">Setor</div>
              <div class="description-value">{{ kit.setor?.nome || "—" }}</div>
            </div>

            <div class="description-item">
              <div class="description-label">Observação</div>
              <div class="description-value">
                {{ kit.observacoes || "Não informado" }}
              </div>
            </div>
          </div>
        </v-col>
      </v-row>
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
                    <th class="text-center">Quantidade</th>
                    <th class="text-center">Nº Lote</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(it, idx) in itensMovimentados"
                    :key="it.movimentacao_id || it.item_id || idx"
                  >
                    <td>{{ it.item_nome || "—" }}</td>
                    <td class="text-center">{{ it.quantidade ?? "—" }}</td>
                    <td class="text-center">{{ it.numero_lote ?? "—" }}</td>
                  </tr>
                </tbody>
              </v-table>
            </div>
          </div>
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script>
import apiKit from "@/services/apiKit";
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";

export default {
  name: "KitMovementacaoViewer",
  props: {
    kit: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      batchs: [],
      dialog: false,
      item: { nome: "" },
      loading: false,
      movedQuantity: null,
      itens: [],
      itensMovimentados: [],
      lotesMovimentados: [],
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

    formattedDate() {
      const res = this.formatDate(this.kit?.data_saida);
      return res || "Data não informada";
    },
  },
  methods: {
    formatDate(dateInput) {
      if (!dateInput) return "";

      // Date instance
      if (dateInput instanceof Date) {
        return new Intl.DateTimeFormat("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(dateInput);
      }

      // Primitive string/number
      if (typeof dateInput === "string" || typeof dateInput === "number") {
        const dateStr = String(dateInput).trim();
        if (!dateStr) return "";
        // If only date portion (YYYY-MM-DD)
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          const [year, month, day] = dateStr.split("-");
          const dt = new Date(Number(year), Number(month) - 1, Number(day));
          return new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }).format(dt);
        }

        // If datetime-like (YYYY-MM-DD HH:MM:SS(.ms) or YYYY-MM-DDTHH:MM:SS(.ms))
        const ymdMatch = dateStr.match(
          /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}:\d{2}(?:\.\d+)?))?$/
        );
        if (ymdMatch) {
          const [year, month, day] = ymdMatch[1].split("-");
          // If time is exactly midnight or absent, construct local date to avoid timezone shift
          const timePart = ymdMatch[2];
          if (!timePart || /^00:00:00(?:\.0+)?$/.test(timePart)) {
            const dt = new Date(Number(year), Number(month) - 1, Number(day));
            return new Intl.DateTimeFormat("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }).format(dt);
          }
          // otherwise parse normally (will include local timezone conversion)
          let dt = new Date(dateStr);
          if (isNaN(dt.getTime())) dt = new Date(dateStr.replace(" ", "T"));
          if (!isNaN(dt.getTime())) {
            return new Intl.DateTimeFormat("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }).format(dt);
          }
        }

        // fallback: extract YYYY-MM-DD if present
        const m = dateStr.match(/(\d{4}-\d{2}-\d{2})/);
        if (m) {
          const [year, month, day] = m[1].split("-");
          const dt = new Date(Number(year), Number(month) - 1, Number(day));
          return new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }).format(dt);
        }

        return dateStr;
      }

      // Object: try to find a string/number/date property to format
      if (typeof dateInput === "object") {
        for (const k of Object.keys(dateInput)) {
          const v = dateInput[k];
          if (v instanceof Date) return this.formatDate(v);
          if (typeof v === "string" || typeof v === "number")
            return this.formatDate(v);
        }
      }

      return "";
    },

    async fetchDetailsKit() {
      console.log("Detalhes da movimentação:", this.kit);
      this.loading = true;
      await this.getItem();
      this.loading = false;
    },

    fecharDialog() {
      this.$emit("update:modelValue", false);
      this.activeStep = 1;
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

        // build itensMovimentados with item name + quantity + lote info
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
              } catch (e) {
                // ignore
              }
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
        // debug: log built items to assist UI troubleshooting
        console.debug(
          "KitMovementacaoViewer: itensMovimentados =",
          this.itensMovimentados
        );

        // capture moved quantity from first entry if present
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
    open() {
      this.dialog = true;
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
.movement-viewer-content {
  padding: 8px 0;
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

.switches-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.switch-item {
  background: white;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  display: flex;
  align-items: center;
  transition: all 0.2s ease;
}

.switch-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.description-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  margin-bottom: 12px;
  transition: all 0.2s ease;
}

.description-item:hover {
  border-color: #1887b4;
  box-shadow: 0 2px 8px rgba(24, 135, 180, 0.1);
}

.description-item:last-child {
  margin-bottom: 0;
}

.description-label {
  font-size: 12px;
  font-weight: 600;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}

.description-value {
  font-size: 14px;
  color: #424242;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
