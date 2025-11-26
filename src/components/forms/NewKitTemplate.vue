<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field
      class="mb-2"
      v-model="nome"
      :rules="[...requiredRule, ...maxLengthRule]"
      label="Nome do Kit*"
      variant="outlined"
    ></v-text-field>

    <v-text-field
      class="mb-2"
      v-model="descricao"
      label="Descrição do Kit"
      variant="outlined"
    ></v-text-field>

    <!-- Itens Dinâmicos -->
    <div
      v-for="(item, index) in itens"
      :key="index"
      class="mt-4 mb-4 pa-4"
      style="border: 1px solid #ccc; border-radius: 8px"
    >
      <h4>Item {{ index + 1 }}</h4>

      <v-autocomplete
        class="mb-2"
        v-model="item.itemName"
        :items="itemNames"
        :rules="[
          ...requiredRule,
          ...maxLengthRule,
          ...itemValidationRule(item),
        ]"
        label="Nome do Item*"
        variant="outlined"
        :no-data-text="'Nenhum item encontrado'"
        @update:search="fetchItems"
        @update:model-value="(val) => updateItemId(item)"
      />

      <v-text-field
        class="mb-2"
        v-model="item.quantidade"
        :rules="[...requiredRule, ...numberRule]"
        label="Quantidade*"
        variant="outlined"
      />

      <v-btn
        color="red"
        variant="outlined"
        @click="removeItem(index)"
        class="mt-2"
        v-if="itens.length > 1"
      >
        Remover Item
      </v-btn>
    </div>

    <v-btn
      class="mb-4 add-btn"
      prepend-icon="mdi-plus"
      @click="addItem()"
    >
      ADICIONAR ITEM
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

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000">
      {{ snackbar.message }}
    </v-snackbar>
  </v-form>
</template>

<script>
import apiItem from "@/services/apiItem";
import apiKit from "@/services/apiKit";

export default {
  data() {
    return {
      nome: "",
      descricao: "",

      itemNames: [],
      itemList: [],

      itens: [
        {
          itemName: "",
          itemId: null,
          quantidade: "",
        },
      ],

      numberRule: [
        (v) => /^\d+$/.test(v) || "Este campo deve conter apenas dígitos",
        (v) => v.toString().length <= 9 || "O máximo permitido são 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Este campo é obrigatório"],
      maxLengthRule: [
        (v) => v.length <= 255 || "O tamanho máximo é 255 caracteres",
      ],

      loading: false,
      snackbar: {
        show: false,
        message: "",
        color: "error",
      },
    };
  },

  watch: {
    itens: {
      deep: true,
      handler(newItens) {
        newItens.forEach((item) => {
          const q = parseFloat(item.quantidade);
          if (!isNaN(q)) {
            item.quantidade = q;
          }
        });
      },
    },
  },

  methods: {
    fetchItems(query) {
      const p =
        query && query.length > 0
          ? apiItem.getSearchItems(query)
          : apiItem.getSearchItems();
      p.then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        this.itemList = list.map((item) => ({
          id: item.id,
          name: item.nome || item.name,
        }));
        this.itemNames = list.map((item) => item.nome || item.name);
        this.updateAllItemIds();
      }).catch(() => {
        this.itemList = [];
        this.itemNames = [];
      });
    },

    updateAllItemIds() {
      this.itens.forEach((it) => {
        if (it.itemName) {
          const match = this.itemList.find((i) => i.name === it.itemName);
          if (match) {
            it.itemId = match.id;
          }
        }
      });
    },

    updateItemId(item) {
      if (item.itemName) {
        const match = this.itemList.find((i) => i.name === item.itemName);
        item.itemId = match ? match.id : null;
      } else {
        item.itemId = null;
      }
    },

    itemValidationRule(item) {
      return [
        () => {
          if (item.itemName && !item.itemId) {
            return "Item selecionado não é válido. Selecione um item da lista.";
          }
          return true;
        },
      ];
    },

    addItem() {
      this.itens.push({
        itemName: "",
        itemId: null,
        quantidade: "",
      });
    },

    removeItem(index) {
      this.itens.splice(index, 1);
    },

    cancel() {
      this.$router.push("/kit");
    },

    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;

      const invalidItems = this.itens.filter((it) => !it.itemId);
      if (invalidItems.length > 0) {
        this.showSnackbar(
          "Todos os itens devem ter um item válido selecionado.",
          "error"
        );
        return;
      }

      this.loading = true;
      const payload = {
        nome: this.nome,
        descricao: this.descricao,
        items: this.itens.map((it) => ({
          item_id:
            it.itemId ||
            (this.itemList.find((i) => i.name === it.itemName) || {}).id,
          quantidade: parseInt(it.quantidade) || 0,
        })),
      };

      try {
        const res = await apiKit.addKit(payload);
        if (res?.status === "error") {
          const msg = res?.message || "Erro ao salvar o kit";
          this.showSnackbar(msg, "error");
        } else {
          this.showSnackbar("Kit criado com sucesso!", "success");
          setTimeout(() => this.$router.push("/kit"), 800);
        }
      } catch (err) {
        console.error("Erro ao enviar kit:", err);
        this.showSnackbar("Erro ao adicionar o kit. Tente novamente.", "error");
      } finally {
        this.loading = false;
      }
    },

    showSnackbar(message, color = "error") {
      this.snackbar.message = message;
      this.snackbar.color = color;
      this.snackbar.show = true;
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
