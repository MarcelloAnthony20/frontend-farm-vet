<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-select
      class="mb-2 mt-8"
      v-model="typeInput"
      :items="typeInputOptions"
      :rules="[...requiredRule]"
      label="Tipo de Entrada*"
      variant="outlined"
    >
    </v-select>

    <v-autocomplete
      class="mb-2 mt-8"
      v-model="supplier.name"
      :items="supplierNames"
      :rules="[...requiredRule, ...maxLengthRule]"
      label="Fornecedor*"
      variant="outlined"
      :no-data-text="'Nenhum fornecedor encontrado'"
      @update:search="updateFornecedorId(supplier.name)"
    >
    </v-autocomplete>

    <v-text-field
      class="mb-2"
      v-model="purchase"
      :rules="[...requiredRule, ...maxLengthRule]"
      label="Via de Compra*"
      variant="outlined"
    ></v-text-field>

    <v-text-field
      class="mb-2"
      v-model="documentOrigin"
      :rules="[...requiredRule, ...maxLengthRule]"
      label="Documento de Origem*"
      variant="outlined"
    ></v-text-field>

    <!-- Lotes Dinâmicos -->
    <div
      v-for="(lote, index) in lotes"
      :key="index"
      class="mt-4 mb-4 pa-4"
      style="border: 1px solid #ccc; border-radius: 8px"
    >
      <h4>Lote {{ index + 1 }}</h4>

      <v-autocomplete
        class="mb-2"
        v-model="lote.itemName"
        :items="itemNames"
        :rules="[
          ...requiredRule,
          ...maxLengthRule,
          ...itemValidationRule(lote),
          duplicateLoteRule(index),
        ]"
        label="Nome do Item*"
        variant="outlined"
        :no-data-text="'Nenhum item encontrado'"
        @update:search="fetchItems"
        @update:model-value="updateItemId(lote)"
      >
      </v-autocomplete>

      <v-text-field
        class="mb-2"
        v-model="lote.numero_lote"
        :rules="[...requiredRule, duplicateLoteRule(index)]"
        label="Número do Lote*"
        variant="outlined"
      ></v-text-field>

      <v-text-field
        class="mb-2"
        v-model="lote.marca"
        :rules="[...requiredRule]"
        label="Marca*"
        variant="outlined"
      ></v-text-field>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
            class="mb-2"
            v-model="lote.data_vencimento"
            :rules="[...requiredRule, ...futureDateRule]"
            label="Data de Vencimento*"
            variant="outlined"
            type="date"
          ></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            class="mb-2"
            v-model="lote.data_de_recebimento"
            :rules="[...requiredRule, ...receiptDateRule(lote)]"
            label="Data de Recebimento*"
            variant="outlined"
            type="date"
          ></v-text-field>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
            class="mb-2"
            v-model="lote.quantidade"
            :rules="[...requiredRule, ...numberRule]"
            label="Quantidade*"
            variant="outlined"
          ></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            class="mb-2"
            v-model="lote.valor_total"
            :rules="[...requiredRule, ...priceRule]"
            label="Valor Total*"
            variant="outlined"
            prefix="R$"
          ></v-text-field>
        </v-col>
      </v-row>

      <v-text-field
        disabled="true"
        class="mb-2"
        v-model="lote.valor_unitario"
        label="Valor Unitário"
        variant="outlined"
        prefix="R$"
      />

      <v-btn
        color="red"
        variant="outlined"
        @click="removeLote(index)"
        class="mt-2"
        v-if="lotes.length > 1"
      >
        Remover Lote
      </v-btn>
    </div>

    <v-btn
      class="mb-4 add-btn"
      prepend-icon="mdi-plus"
      @click="addLote()"
    >
      ADICIONAR LOTE
    </v-btn>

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
import apiSupplier from "@/services/apiSupplier";

export default {
  data() {
    return {
      typeInput: "",
      typeInputOptions: ["Compra", "Empréstimo", "Devolução"],
      typeInputMap: {
        Compra: "Compra",
        Empréstimo: "Emprestimo",
        Devolução: "Devolucao",
      },

      supplier: {
        name: "",
        supplierId: 0,
      },
      supplierNames: [],
      supplierList: [],

      itemNames: [],
      itemList: [],

      purchase: "",
      documentOrigin: "",
      lotes: [
        {
          itemName: "",
          itemId: null,
          numero_lote: "",
          marca: "",
          data_vencimento: "",
          data_de_recebimento: "",
          quantidade: "",
          valor_total: "",
          valor_unitario: "",
        },
      ],

      priceRule: [
        (v) =>
          /^(\d+([.,]\d{0,2})?)?$/.test(v) ||
          "Este campo deve conter apenas dígitos",
        (v) =>
          (v ? v.replace(",", ".").length <= 12 : true) ||
          "O máximo permitido são 9 dígitos",
      ],
      numberRule: [
        (v) => /^\d+$/.test(v) || "Este campo deve conter apenas dígitos",
        (v) => v.toString().length <= 9 || "O máximo permitido são 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Este campo é obrigatório"],
      maxLengthRule: [
        (v) => v.length <= 255 || "O tamanho máximo é 255 caracteres",
      ],
      futureDateRule: [
        (v) => {
          const parts = v.split(" ")[0].split("-");
          const inputDate = new Date(parts[0], parts[1] - 1, parts[2]);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return inputDate >= today || "A data deve ser futura";
        },
      ],
      loading: false,
    };
  },

  watch: {
    lotes: {
      deep: true,
      handler(newLotes) {
        newLotes.forEach((lote) => {
          const q = parseFloat(lote.quantidade);
          const total = parseFloat(lote.valor_total);
          if (!isNaN(q) && !isNaN(total) && q > 0) {
            lote.valor_unitario = (total / q).toFixed(2);
          } else {
            lote.valor_unitario = "";
          }
        });
      },
    },
  },

  methods: {
    fetchItems(query) {
      if (query && query.length > 0) {
        apiItem.getSearchItems(query).then((res) => {
          this.itemList = res.map((item) => ({ id: item.id, name: item.nome }));
          this.itemNames = res.map((item) => item.nome);
          this.updateAllItemIds();
        });
      } else {
        apiItem.getSearchItems().then((res) => {
          this.itemList = res.map((item) => ({ id: item.id, name: item.nome }));
          this.itemNames = res.map((item) => item.nome);
          this.updateAllItemIds();
        });
      }

      if (this.supplierList.length === 0) {
        apiSupplier.getSupplier().then((res) => {
          this.supplierList = res.map((s) => ({
            id: s.fornecedor_id,
            name: s.nome,
          }));
          this.supplierNames = res.map((s) => s.nome);
        });
      }
    },

    updateAllItemIds() {
      this.lotes.forEach((lote) => {
        if (lote.itemName) {
          const match = this.itemList.find((i) => i.name === lote.itemName);
          if (match) {
            lote.itemId = match.id;
          }
        }
      });
    },

    updateItemId(lote) {
      if (lote.itemName) {
        const match = this.itemList.find((i) => i.name === lote.itemName);
        lote.itemId = match ? match.id : null;
      } else {
        lote.itemId = null;
      }
    },

    itemValidationRule(lote) {
      return [
        () => {
          if (lote.itemName && !lote.itemId) {
            return "Item selecionado não é válido. Por favor, selecione um item da lista.";
          }
          return true;
        },
      ];
    },

    duplicateLoteRule(index) {
      return () => {
        const current = this.lotes[index];
        if (!current.itemName || !current.numero_lote) return true;

        const currentItem = current.itemName.trim().toLowerCase();
        const currentLote = current.numero_lote.trim().toLowerCase();

        return (
          !this.lotes.some(
            (l, i) =>
              i !== index &&
              l.itemName.trim().toLowerCase() === currentItem &&
              l.numero_lote.trim().toLowerCase() === currentLote
          ) || "Item e Lote já adicionados!"
        );
      };
    },

    updateFornecedorId(name) {
      const selected = this.supplierList.find((s) => s.name === name);
      if (selected) this.supplier.supplierId = selected.id;
    },

    addLote() {
      this.lotes.push({
        itemName: "",
        itemId: null,
        numero_lote: "",
        marca: "",
        data_vencimento: "",
        data_de_recebimento: "",
        quantidade: "",
        valor_total: "",
        valor_unitario: "",
      });
    },

    removeLote(index) {
      this.lotes.splice(index, 1);
    },

    receiptDateRule(lote) {
      return [
        (v) =>
          new Date(v) < new Date(lote.data_vencimento) ||
          "Data de recebimento deve ser anterior à de vencimento",
      ];
    },

    cancel() {
      this.$router.push("/movimentacao");
    },

    async submitForm() {
      const backendTypeInput = this.typeInputMap[this.typeInput];
      const { valid } = await this.$refs.form.validate();

      if (!valid) return;

      const invalidLotes = this.lotes.filter((lote) => !lote.itemId);
      if (invalidLotes.length > 0) {
        alert("Todos os lotes devem ter um item válido selecionado.");
        return;
      }

      this.loading = true;

      const payload = {
        tipo_movimentacao: "entrada",
        subtipo_movimentacao: backendTypeInput.toLowerCase(),
        data: this.lotes[0].data_de_recebimento,
        fornecedor_id: this.supplier.supplierId,
        via_compra: this.purchase,
        documento_origem: this.documentOrigin,
        lote: this.lotes.map((lote) => ({
          item_id: lote.itemId,
          numero_lote: lote.numero_lote,
          marca: lote.marca,
          data_vencimento: lote.data_vencimento,
          data_de_recebimento: lote.data_de_recebimento,
          quantidade: parseInt(lote.quantidade),
          valor_unitario: parseFloat(lote.valor_unitario),
          valor_total: parseFloat(lote.valor_total),
          is_ativo: true,
        })),
      };

      console.log("Payload final:", payload);
      this.$emit("submitForm", payload);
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

.add-btn {
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.add-btn:hover {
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
