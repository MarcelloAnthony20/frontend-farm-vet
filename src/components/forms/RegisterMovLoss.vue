<template>
  <v-form ref="form" @submit.prevent="submitForm" validate-on="blur">
    <div
      v-for="(item, idx) in items"
      :key="idx"
      class="pa-4 mb-4"
      style="border: 1px solid #eee; border-radius: 8px"
    >
      <div class="d-flex justify-space-between align-center mb-2">
        <h4>Item {{ idx + 1 }}</h4>
      </div>

      <!-- Nome do Item -->
      <v-autocomplete
        class="mb-3"
        v-model="item.name"
        :items="itemNames"
        :rules="[...requiredRule]"
        label="Nome do Item*"
        variant="outlined"
        :no-data-text="'Nenhum item encontrado'"
        @update:search="fetchItems"
        @change="onItemChange(item)"
      />

      <v-row>
        <!-- Quantidade -->

        <!-- Lote -->
        <v-col cols="12" md="12">
          <v-autocomplete
            v-model="item.loteNumber"
            :items="item.loteOptionsDisplay"
            :rules="[...requiredRule]"
            label="Número de Lote*"
            variant="outlined"
            :no-data-text="'Nenhum lote encontrado'"
            @change="onLoteChange(item)"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="item.quantity"
            :rules="[...requiredRule, ...numberRule]"
            label="Quantidade*"
            variant="outlined"
            type="number"
            @input="onQuantityOrItemChange(item)"
          />
        </v-col>

        <!-- Data da Perda -->
        <v-col cols="12" md="6">
          <v-text-field
            v-model="lossDate"
            :rules="[...requiredRule]"
            label="Data da Perda*"
            variant="outlined"
            type="date"
          />
        </v-col>
      </v-row>
      <v-btn
        color="red"
        variant="outlined"
        @click="removeItem(index)"
        class="mt-2"
        v-if="items.length > 1"
      >
        Remover Item
      </v-btn>
    </div>

    <v-btn
      color="success"
      class="mb-4"
      prepend-icon="mdi-plus"
      @click="addItem()"
    >
      ADICIONAR ITEM
    </v-btn>

    <!-- Observação única -->
    <v-textarea
      class="mb-4"
      v-model="observation"
      label="Observação"
      variant="outlined"
    />
    <div class="botoes-acao">
      <v-btn
        class="cancel-btn"
        color="#f44336"
        prepend-icon="mdi-pencil-remove"
        @click="cancel"
        >CANCELAR</v-btn
      >

      <v-btn
        class="save-btn"
        color="success"
        prepend-icon="mdi-content-save"
        type="submit"
        :loading="loading"
        >SALVAR</v-btn
      >
    </div>
  </v-form>
</template>

<script>
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";
import apiMovement from "@/services/apiMovement";

export default {
  name: "RegisterMovLoss",
  data() {
    return {
      items: [
        {
          itemId: null,
          name: "",
          quantity: null,
        },
      ],
      itemNames: [],
      itemList: [],
      lossDate: "",
      observation: "",
      numberRule: [
        (v) => /^\d+$/.test(v) || "Este campo deve conter apenas dígitos",
        (v) => (v + "").length <= 9 || "O máximo permitido são 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Este campo é obrigatório"],
      loading: false,
    };
  },
  methods: {
    addItem() {
      this.items.push({
        itemId: null,
        name: "",
        quantity: null,
        loteId: null,
        loteNumber: "",
        loteOptions: [],
        loteOptionsDisplay: [],
      });
    },
    removeItem(idx) {
      this.items.splice(idx, 1);
    },
    fetchItems(query) {
      apiItem.getSearchItems(query).then((res) => {
        this.itemList = res.map((i) => ({ id: i.id, name: i.nome }));
        this.itemNames = this.itemList.map((i) => i.name);

        this.items.forEach((item) => {
          const sel = this.itemList.find((i) => i.name === item.name);
          if (sel) {
            item.itemId = sel.id;
            this.loadLotes(item);
          }
        });
      });
    },
    onItemChange(item) {
      const sel = this.itemList.find((i) => i.name === item.name);
      item.itemId = sel ? sel.id : null;
      console.log("Item selecionado:", item.name, item.itemId);
      this.loadLotes(item);
    },
    onQuantityOrItemChange(item) {
      if (item.itemId && item.quantity) {
        this.loadLotes(item);
      }
    },
    loadLotes(item) {
      console.log("Carregando lotes para o item:", item.name, item.itemId);
      apiLote.getLotesByItemId(item.itemId).then((res) => {
        item.loteOptions = res.data.map((l) => ({
          lote_id: l.id,
          numero_lote: l.numero_lote,
        }));
        item.loteOptionsDisplay = item.loteOptions.map((l) => l.numero_lote);
        console.log(
          "Lotes carregados para o item:",
          item.name,
          item.loteOptions,
          item.loteOptionsDisplay
        );
      });
    },
    onLoteChange(item) {
      const sel = item.loteOptions.find(
        (l) => l.numero_lote === item.loteNumber
      );
      item.loteId = sel ? sel.lote_id : null;
    },
    cancel() {
      this.$router.push("/movimentacao");
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;

      this.loading = true;
      const payload = {
        data: this.lossDate,
        tipo_movimentacao: "saida",
        subtipo_movimentacao: "perda",
        observacao: this.observation,
        lote: this.items.map((i) => ({
          lote_id:
            i.loteOptions.find((l) => l.numero_lote === i.loteNumber)
              ?.lote_id || i.loteId,
          quantidade: i.quantity,
          item_id: i.itemId,
        })),
      };

      this.$emit("submitForm", payload);
      this.loading = false;
    },
  },
  mounted() {
    this.fetchItems("");
  },
};
</script>

<style scoped>
h4 {
  margin-bottom: 16px;
  font-weight: 400;
}
.botoes-acao {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
}
.cancel-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  background-color: #f44336;
  transition: all 0.2s ease;
}
.cancel-btn:hover {
  background-color: #f44336;
  transform: translateY(-2px);
}

.save-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  background-color: success;
  transition: all 0.2s ease;
}
.save-btn:hover {
  background-color: sucess;
  transform: translateY(-2px);
}
</style>
