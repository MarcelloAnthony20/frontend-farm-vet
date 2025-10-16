<template>
  <v-dialog
    :model-value="modelValue"
    max-width="70%"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-text>
        <v-row class="mb-4" justify="center">
          <v-col cols="3"> </v-col>
          <v-col cols="3" class="text-center">
            <div
              @click="activeStep = 1"
              style="
                cursor: pointer;
                display: flex;
                justify-content: center;
                align-items: center;
              "
            >
              <v-icon :color="activeStep === 1 ? 'primary' : 'grey'"
                >mdi-numeric-1-circle</v-icon
              >
              <div
                :class="
                  activeStep === 1
                    ? 'text-primary font-weight-bold'
                    : 'text-grey'
                "
              >
                Visualizar Movimentação
              </div>
            </div>
          </v-col>
          <v-col cols="3" class="text-center">
            <div
              @click="activeStep = 2"
              style="
                cursor: pointer;
                display: flex;
                justify-content: center;
                align-items: center;
              "
            >
              <v-icon :color="activeStep === 2 ? 'primary' : 'grey'"
                >mdi-numeric-2-circle</v-icon
              >
              <div
                :class="
                  activeStep === 2
                    ? 'text-primary font-weight-bold'
                    : 'text-grey'
                "
              >
                Visualizar Lote
              </div>
            </div>
          </v-col>
          <v-col cols="2"> </v-col>
          <v-col cols="1">
            <v-btn icon class="btn-close" @click="fecharDialog">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-col>
        </v-row>
        <v-divider />

        <keep-alive>
          <div v-show="activeStep === 1">
            <div class="text-center">
              <v-skeleton-loader
                v-if="loading"
                tipo_movimentacao="card"
              ></v-skeleton-loader>
              <div v-else>
                <v-card-title class="text-center headline">
                  {{ movimentacao?.nome || "Movimentação" }}
                  <v-spacer />
                </v-card-title>
                <v-col cols="8" class="text-left">
                  <p><strong>Codigo Movimentação</strong>: {{ movement.id }}</p>
                  <p v-if="tipo_movimentacao !== 'Saída'">
                    <strong>Subtipo Movimentação: </strong>
                    {{ subtipoFormatado }}
                  </p>

                  <p v-if="tipo_movimentacao === 'Entrada'">
                    <strong>Fornecedor:</strong>
                    {{
                      movement.fornecedor
                        ? movement.fornecedor.nome
                        : "Não informado"
                    }}
                  </p>
                  <p v-if="tipo_movimentacao === 'Entrada'">
                    <strong>Fornecedor CNPJ:</strong>
                    {{
                      movement.fornecedor
                        ? formatCNPJ(movement.fornecedor.cnpj)
                        : "Não informado"
                    }}
                  </p>
                  <p v-if="tipo_movimentacao === 'Saída'">
                    <strong>Setor:</strong> {{ movement.setor.nome }}
                  </p>

                  <p>
                    <strong v-if="type !== 'Entrada'">Data:</strong>
                    <strong v-else>Data de Movimentação:</strong>
                    {{ formattedDate }}
                  </p>
                  <p v-if="movement.observacao !== null">
                    <strong>Observação:</strong> {{ movement.observacao }}
                  </p>
                </v-col>
              </div>
            </div>
          </div>
        </keep-alive>
        <keep-alive>
          <div v-show="activeStep === 2">
            <MovimentacaoLoteViewer :lote="lotesMovimentados || {}" />
          </div>
        </keep-alive>
      </v-card-text>
      <v-divider />
      <v-card-actions class="justify-start" v-if="activeStep > 1">
        <v-btn class="move-btn" variant="text" @click="activeStep--"
          >Anterior</v-btn
        ></v-card-actions
      >

      <v-card-actions class="justify-end" v-if="activeStep < totalSteps">
        <v-btn class="move-btn" @click="activeStep++">Próximo</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import MovimentacaoLoteViewer from "@/components/forms/MovimentacaoLoteViewer.vue";
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";
import apiMovement from "@/services/apiMovement";
import apiSupplier from "@/services/apiSupplier";

export default {
  props: {
    modelValue: Boolean,
    movement: Object,
    type: String,
  },
  emits: ["update:modelValue"],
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

    formattedBatch() {
      return this.batchs.join(", ");
    },

    formattedDate() {
      let dateStr = "";
      if (this.tipo_movimentacao === "Entrada") {
        dateStr = this.movement.data_de_recebimento || this.movement.data || "";
      } else {
        dateStr = this.movement.data || "";
      }
      if (!dateStr) return "Data não informada";
      const [year, month, day] = dateStr.split("-");
      return `${day}/${month}/${year}`;
    },

    formattedSupplier() {
      const supplierNames = Array.from(this.suppliers)
        .map((supplierId) => {
          const supplier = this.supplierList.find(
            (s) => s.fornecedor_id === supplierId
          );
          return supplier ? supplier.nome : null;
        })
        .filter((name) => name !== null);
      return supplierNames.join(", ");
    },
  },
  abrirLoteViewer(lote) {
    this.loteSelecionado = lote;
    this.dialogLoteViewer = true;
  },

  watch: {
    movement: {
      immediate: true,
      handler() {
        if (this.tipo_movimentacao === "Entrada") {
          this.fetchDetailsIn();
        } else if (this.tipo_movimentacao === "Saída") {
          this.fetchDetailsOut();
        } else {
          this.fetchDetailsLoss();
        }
      },
    },
  },
  methods: {
    async fetchDetailsOut() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      this.getItem();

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

    abrirLoteViewer(lote) {
      this.loteSelecionado = lote;
      this.dialogLoteViewer = true;
    },

    async fetchDetailsLoss() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      this.getItem();

      this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async fetchDetailsIn() {
      console.log("Detalhes da movimentação:", this.movement);
      this.loading = true;
      await this.getItem();

      this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async getItem() {
      this.lotesMovimentados = [];
      this.itens = [];

      const loteResponse = await apiMovement.getBatchByBatchId(
        this.movement.id
      );
      const dataArray = Array.isArray(loteResponse.data)
        ? loteResponse.data
        : [loteResponse.data];
      this.lotesMovimentados = dataArray.map((data) => ({ ...data }));
      this.itens = [];
      if (dataArray.length > 0) {
        this.movedQuantity = dataArray[0].quantidade;
        for (let i = 0; i < dataArray.length; i++) {
          const data = dataArray[i];
          const itemData = await apiItem
            .getItemById(data.lote.item_id)
            .then((res) => res.data);
          this.itens.push(itemData);
          this.lotesMovimentados[i].item_nome = itemData.nome;
        }
        this.item = this.itens[0];
      } else {
        this.item = { nome: "" };
        this.movedQuantity = null;
        this.itens = [];
      }
    },

    open() {
      this.dialog = true;
    },
  },
};
</script>

<style scoped>
.btn-close {
  position: absolute;
  right: 25px;
  z-index: 1;
  max-width: 30px;
  max-height: 30px;
  align-self: center;
  color: white;
  background-color: #9a9494;
}
.btn-close:hover {
  background-color: #7f7f7f;
}
.mb-4 {
  margin-top: 0.5%;
}
.move-btn {
  background-color: #1887b4;
  color: white;
}
</style>
