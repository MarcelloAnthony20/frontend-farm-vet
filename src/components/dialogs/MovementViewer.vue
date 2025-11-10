<template>
  <div class="movement-viewer-content">
    <div v-if="loading" class="loading-container">
      <v-progress-circular
        color="primary"
        indeterminate
        size="64"
      />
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

            <div class="info-grid" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;">

              <div class="info-item" style="width: 100%; ">
                <div class="info-label">Data</div>
                <div class="info-value">{{ formattedDate || '—' }}</div>
              </div>


              <div class="info-item" style="width: 47%;">
                <div class="info-label">Tipo</div>
                <div class="info-value">{{ tipoFormatado || '—' }}</div>
              </div>

              <div class="info-item" style="width: 47%;">
                <div class="info-label">Subtipo</div>
                <div class="info-value">{{ subtipoFormatado || '—' }}</div>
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
            
            <div class="description-item" v-if ="movement.tipo_movimentacao === 'entrada'">
              <div class="description-label">Fornecedor</div>
              <div class="description-value">{{ movement.fornecedor?.nome || 'Não informado' }}</div>
            </div>

            <div class="description-item" v-if="movement.tipo_movimentacao === 'saida'">
              <div class="description-label">Setor</div>
              <div class="description-value">{{ movement.setor?.nome || 'Não informado' }}</div>
            </div>

            <div class="description-item">
              <div class="description-label">Observação</div>
              <div class="description-value">{{ movement.observacao || 'Não informado' }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script>
import apiMovement from "@/services/apiMovement";
import apiItem from "@/services/apiItem";

export default {
  name: 'MovementViewer',
  props: {
    movement: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      batchs: [],
      dialog: false,
      item: { nome: "" },
      loading: false,
      suppliers: new Set(),
      localSupplierList: [],
      movedQuantity: null,
      itens: [],
      lotesMovimentados: [],
      dialogLoteViewer: false,
      loteSelecionado: null,
      activeStep: 1,
      totalSteps: 2,
      carregado: false,
      movSelecionada: null
    };
  },
  computed: {
    subtipoFormatado() {
      const subtipo = this.movement?.subtipo_movimentacao;
      if (!subtipo) {
        return "";
      }
      if (subtipo === "compra") {
        return "Compra";
      } else if (subtipo === "emprestimo") {
        return "Empréstimo";
      } else if (subtipo === "perda") {
        return "Perda";
      } else if (subtipo === "devolucao") {
        return "Devolução";
      } else if (subtipo === "consumo") {
        return "Consumo Interno";
      } else return subtipo.charAt(0).toUpperCase() + subtipo.slice(1);
    },

    tipoFormatado() {
      const tipo = this.movement?.tipo_movimentacao;
      if (!tipo) {
        return "-";
      }
      if (tipo === "entrada") {
        return "Entrada";
      } else if (tipo === "saida") {
        return "Saída";
      } else {
        return tipo.charAt(0).toUpperCase() + tipo.slice(1);
      }
    },

    formattedBatch() {
      return this.batchs.join(", ");
    },

    formattedDate() {
      let dateStr = "";
      const tipo = this.movement?.tipo || this.movement?.tipo_movimentacao;
      if (tipo === "Entrada") {
        dateStr = this.movement?.data_de_recebimento || this.movement?.data || "";
      } else {
        dateStr = this.movement?.data || "";
      }
      if (!dateStr) return "Data não informada";
      const [year, month, day] = dateStr.split("-");
      return `${day}/${month}/${year}`;
    },

    formattedSupplier() {
      const supplierNames = Array.from(this.suppliers)
        .map((supplierId) => {
          const supplier = this.localSupplierList.find(
            (s) => s.fornecedor_id === supplierId
          );
          return supplier ? supplier.nome : null;
        })
        .filter((name) => name !== null);
      return supplierNames.join(", ");
    },
  },
  methods: {
    abrirLoteViewer(lote) {
      this.loteSelecionado = lote;
      this.dialogLoteViewer = true;
    },

    async fetchDetailsOut() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      await this.getItem();
      this.loading = false;
    },
    formatCNPJ(cnpj) {
      if (!cnpj) return "";
      const digits = cnpj.replace(/\D/g, "");
      if (digits.length !== 14) return cnpj;
      return digits.replace(
        /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
        "$1.$2.$3/$4-$5"
      );
    },
    fecharDialog() {
      this.$emit("update:modelValue", false);
      this.activeStep = 1;
    },

    async fetchDetailsLoss() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      await this.getItem();
      if (this.movement?.fornecedor_id) this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async fetchDetailsIn() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      await this.getItem();
      if (this.movement?.fornecedor_id) this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async getItem() {
      this.lotesMovimentados = [];
      this.itens = [];

      try {
        const loteResponse = await apiMovement.getBatchByBatchId(this.movement.id);
        const dataArray = Array.isArray(loteResponse.data) ? loteResponse.data : [loteResponse.data];
        this.lotesMovimentados = dataArray.map((data) => ({ ...data }));
        this.itens = [];
        if (dataArray.length > 0) {
          this.movedQuantity = dataArray[0].quantidade;
          for (let i = 0; i < dataArray.length; i++) {
            const data = dataArray[i];
            const itemData = await apiItem.getItemById(data.lote.item_id).then((res) => res.data);
            this.itens.push(itemData);
            this.lotesMovimentados[i].item_nome = itemData.nome;
          }
          this.item = this.itens[0];
        } else {
          this.item = { nome: "" };
          this.movedQuantity = null;
          this.itens = [];
        }
      } catch (e) {
        console.error('Erro ao obter lotes da movimentação:', e);
      }
    },

    open() {
      this.dialog = true;
    },
  },

  watch: {
    movement: {
      immediate: true,
      handler() {
        const tipo = this.movement?.tipo || this.movement?.tipo_movimentacao;
        if (tipo === "entrada") {
          this.fetchDetailsIn();
        } else if (tipo === "saida") {
          this.fetchDetailsOut();
        } else {
          this.fetchDetailsLoss();
        }
      }
    }
  }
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
  border-color: #1887B4;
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
  border-color: #1887B4;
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
