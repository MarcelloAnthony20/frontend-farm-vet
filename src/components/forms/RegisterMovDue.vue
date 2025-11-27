<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-autocomplete
      data-cy="item-name-autocomplete"
      class="mb-2 mt-8"
      v-model="item.name"
      :items="itemNames"
      :rules="[...requiredRule, ...maxLengthRule]"
      label="Nome do Item*"
      variant="outlined"
      :no-data-text="'Nenhum item encontrado'"
      @update:search="fetchItems"
    >
    </v-autocomplete>

    <v-row>
      <v-col cols="12" md="6" style="">
        <v-autocomplete
          class="mb-2"
          v-model="numeroLote"
          :items="loteNumbersDisplay"
          :rules="[...requiredRule]"
          label="Número de Lote*"
          variant="outlined"
          :no-data-text="'Nenhum lote encontrado'"
          @change="fetchLots"
        >
        </v-autocomplete>
      </v-col>

      <v-col cols="12" md="6" style="">
        <v-text-field
          class="mb-2"
          v-model="outDate"
          :rules="[...requiredRule]"
          label="Data de Saída*"
          variant="outlined"
          type="date"
        ></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6" style="">
        <v-text-field
          disabled
          class="mb-2"
          v-model="dueDate"
          label="Data de Vencimento*"
          variant="outlined"
          type="date"
        ></v-text-field>
      </v-col>
    </v-row>

    <v-textarea
      class="mb-2"
      v-model="observation"
      label="Observação"
      variant="outlined"
    ></v-textarea>

    <div class="action-buttons mt-6">
      <v-btn
        variant="outlined"
        color="grey"
        @click="cancel"
        class="cancel-btn"
        :disabled="loading"
      >
        <v-icon left>mdi-close</v-icon>
        CANCELAR
      </v-btn>

      <v-btn
        variant="flat"
        color="success"
        type="submit"
        :loading="loading"
        :disabled="loading"
        class="save-btn"
      >
        <v-icon left>mdi-content-save</v-icon>
        SALVAR
      </v-btn>
    </div>
  </v-form>
</template>

<script>
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";

export default {
  props: {
    initialData: {
      type: Object,
      default: () => ({
        outDate: "",
        dueDate: "",
        observation: "",
      }),
    },
  },
  data() {
    return {
      item: {
        name: "",
        itemId: null,
      },
      itemNames: [],
      itemList: [],
      loteNumbers: [],
      loteNumbersDisplay: [],
      numeroLote: "",
      selectedLoteId: null,

      ...this.initialData,
      numberRule: [
        (v) => /^\d+$/.test(v) || "Este campo deve conter apenas dígitos",
        (v) => v.toString().length <= 9 || "O máximo permitido são 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Este campo é obrigatório"],
      maxLengthRule: [
        (v) => v.length <= 255 || "O tamanho máximo é 255 caracteres",
      ],

      loading: false,
    };
  },

  watch: {
    numeroLote(newLote) {
      this.updateDueDate(newLote);
    },
  },

  methods: {
    fetchItems(query) {
      apiItem.getSearchItems(query).then((res) => {
        this.itemList = res.map((item) => ({
          id: item.id,
          name: item.nome,
        }));
        this.itemNames = res.map((item) => item.nome);

        const selectedItem = this.itemList.find((i) => i.name === query);
        if (selectedItem) {
          this.item.name = selectedItem.name;
          this.item.itemId = selectedItem.id;
          this.fetchLots(this.item.itemId);
        }
      });
    },

    fetchLots(itemId) {
      apiLote
        .getLotesByItemId(itemId)
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            this.loteNumbers = res.data.map((lote) => ({
              numero_lote: lote.numero_lote,
              lote_id: lote.id,
              data_vencimento: lote.data_vencimento,
            }));

            this.loteNumbersDisplay = this.loteNumbers.map(
              (lote) => lote.numero_lote
            );
          } else {
            console.error("Erro ao obter lotes:", res);
          }
        })
        .catch((error) => {
          console.error("Erro ao buscar lotes:", error);
        });
    },

    updateItemId(selectedItemName) {
      const selectedItem = this.itemList.find(
        (i) => i.name === selectedItemName
      );
      if (selectedItem) {
        this.item.itemId = selectedItem.id;
        this.fetchLots(this.item.itemId);
      }
    },

    updateDueDate() {
      const selectedLote = this.loteNumbers.find(
        (lote) => lote.numero_lote === this.numeroLote
      );

      if (selectedLote) {
        this.dueDate = selectedLote.data_vencimento;
      } else {
        this.dueDate = "";
      }
    },

    cancel() {
      this.$router.push("/movimentacao");
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();

      const selectedLote = this.loteNumbers.find(
        (lote) => lote.numero_lote === this.numeroLote
      );
      const loteId = selectedLote ? selectedLote.lote_id : null;

      if (valid && loteId) {
        this.loading = true;
        const payload = {
          tipo_movimentacao: "saida",
          subtipo_movimentacao: "vencimento",
          data: this.outDate,
          observacao: this.observation,
          lote: [
            {
              lote_id: loteId,
            },
          ],
        };
        this.$emit("submitForm", payload);
        this.loading = false;
      } else {
        this.loading = false;
        console.warn(
          "Erro na validação do formulário ou lote não selecionado."
        );
      }
    },
  },

  mounted() {
    this.fetchItems();
  },
};
</script>
<style scoped>
h4 {
  margin-bottom: 16px;
  font-weight: 400;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  border: 2px solid #9e9e9e;
  color: #616161;
}

.cancel-btn:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.save-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.save-btn:hover {
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

/* Responsividade */
@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
  }
  
  .cancel-btn,
  .save-btn {
    width: 100%;
    min-width: auto;
  }
}
</style>
