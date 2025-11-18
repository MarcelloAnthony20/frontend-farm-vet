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
      color="success"
      class="mb-4"
      prepend-icon="mdi-plus"
      @click="addItem()"
    >
      ADICIONAR ITEM
    </v-btn>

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
          // sucesso: opcionalmente mostrar snackbar antes de redirecionar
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
  background-color: success;
  transform: translateY(-2px);
}
</style>
