<template>
  <v-form ref="form" validate-on="blur" @submit.prevent="submitForm">
    <!-- Cabeçalho -->
    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-autocomplete
          v-model="items[0].type"
          :items="['Consumo FAMEZ', 'Empréstimo', 'Devolução']"
          label="Tipo de saída*"
          variant="outlined"
          :rules="requiredRule"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-text-field
          v-model="items[0].outDate"
          label="Data de Saída*"
          type="date"
          variant="outlined"
          :rules="requiredRule"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-autocomplete
          v-model="items[0].setor"
          :items="setorNames"
          label="Setor*"
          variant="outlined"
          :no-data-text="'Nenhum setor encontrado'"
          @change="updateSetorCodigo(items[0])"
          :rules="requiredRule"
        />
      </v-col>
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="items[0].requester"
          label="Pessoa Requerente*"
          variant="outlined"
          :rules="requiredRule"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="items[0].animalName"
          label="Nome do Animal"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="items[0].record"
          label="Ficha Clínica"
          variant="outlined"
        />
      </v-col>
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12">
        <v-textarea
          v-model="items[0].note"
          label="Observação"
          variant="outlined"
          :rules="maxLengthRule"
        />
      </v-col>
    </v-row>

    <!-- Itens -->
    <div v-for="(item, index) in items" :key="index">
      <div v-if="index > 0" class="ma-12"></div>
      <div
        class="pa-4"
        style="border: 1px solid #eee; border-radius: 8px; margin-bottom: 16px"
      >
        <h4>Item {{ index + 1 }}</h4>

        <v-row class="mb-2">
          <v-col cols="12" md="6">
            <v-autocomplete
              v-model="item.name"
              :items="itemNames"
              label="Nome do Item*"
              variant="outlined"
              :no-data-text="'Nenhum item encontrado'"
              @update:search="fetchItems"
              @update:model-value="updateBatch(item)"
              :rules="requiredRule"
            />
          </v-col>
          <v-col cols="12" md="3">
            <v-text-field
              v-model="item.quantity"
              label="Quantidade*"
              variant="outlined"
              :rules="[...requiredRule, ...numberRule, outOfStockRule(item)]"
              @update:model-value="updateBatch(item)"
            />
          </v-col>
          <v-col cols="12" md="3">
            <v-text-field
              v-model="item.request"
              label="Requerimento"
              variant="outlined"
              :rules="requerimentoRules"
              :error="!!(localErrors?.[index]?.request || serverErrors?.[index]?.request)"
              :error-messages="localErrors?.[index]?.request || serverErrors?.[index]?.request || []"
            />
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12">
            <v-textarea
              v-model="item.loteNumber"
              label="Número do Lote (Preenchimento automático)"
              :disabled="true"
              variant="outlined"
              readonly
              rows="1"
              auto-grow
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
        @click="cancel()"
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
import apiSector from "@/services/apiSector";
import apiMovement from "@/services/apiMovement";

export default {
  props: {
    serverErrors: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      loading: false,
      localErrors: {}, 
      itemList: [],
      itemNames: [],
      setorList: [],
      setorNames: [],
      updateBatchTimeout: null,
      items: [
        {
          itemId: 0,
          loteIds: [],
          name: "",
          quantity: "",
          quantityLimit: "",
          loteNumber: "",
          request: "",
          record: "",
          requester: "",
          setor: "",
          setorCodigo: "",
          type: "",
          animalName: "",
          outDate: "",
          note: "",
        },
      ],
      maxLengthRule: [(v) => !v || v.length <= 255 || "Máx. 255 caracteres"],
      numberRule: [
        (v) => /^\d+$/.test(String(v)) || "Somente dígitos",
        (v) => String(v).length <= 9 || "Máx. 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Obrigatório"],
    };
  },

  watch: {
    items: {
      handler(newItems) {
        // Clear requerimento error if any item's request field is non-empty
        if (this.localErrors?.requerimento) {
          for (const item of newItems) {
            if (item.request && item.request.trim().length > 0) {
              delete this.localErrors.requerimento;
              break;
            }
          }
        }
      },
      deep: true
    }
  },

  computed: {
    requerimentoRules() {
      const errors = this.localErrors?.requerimento || this.serverErrors?.requerimento;
      if (errors) {
        const message = Array.isArray(errors) ? errors[0] : errors;
        return [
          (v) => !!v || message,
          (v) => (v && v.trim().length > 0) || message
        ];
      }
      return [];
    }
  },

  methods: {
    outOfStockRule(item) {
      return () => {
        const q = Number(item.quantity);
        const limit = Number(item.quantityLimit || 0);
        return (
          (q > 0 && q <= limit) ||
          `Não há quantidade em estoque (${limit} disponíveis)`
        );
      };
    },
    cancel() {
      this.$router.push("/movimentacao");
    },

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

    async fetchItems(query) {
      const res = await apiItem.getSearchItems(query);
      this.itemList = res.map((i) => ({ id: i.id, name: i.nome }));
      this.itemNames = res.map((i) => i.nome);
    },

    async fetchBatch(id, quantity) {
      if (id !== 0) {
        const res = await apiLote.calcBatch(id, quantity);
        if (res.length > 0) {
          const total = res.reduce((sum, b) => sum + b.quantidade_debitada, 0);
          return {
            total,
            loteIds: res.map((b) => ({
              id: b.id_lote,
              qtd: b.quantidade_debitada,
            })),
            loteNumber: res
              .map((b) => `${b.numero_lote} (${b.quantidade_debitada})`)
              .join(", "),
          };
        }
      }
      return { total: 0, loteIds: [], loteNumber: "" };
    },

    async updateBatch(item) {

      if (!item.name || !item.quantity) {
        item.loteNumber = "";
        item.quantityLimit = 0;
        return;
      }

      let itemData = this.itemList.find((i) => i.name === item.name);
      
      if (!itemData) {
        try {
          const res = await apiItem.getSearchItems(item.name);
          if (res && res.length > 0) {
            itemData = res.find((i) => i.nome === item.name);
            if (itemData) {
              this.itemList.push({ id: itemData.id, name: itemData.nome });
              item.itemId = itemData.id;
            }
          }
        } catch (error) {
          console.error("Erro ao buscar item:", error);
        }
      } else {
        item.itemId = itemData.id;
      }
      
      if (!item.itemId || item.itemId === 0) {
        console.warn("Item não encontrado!");
        item.loteNumber = "Item não encontrado";
        item.quantityLimit = 0;
        return;
      }

      try {
        const { total, loteIds, loteNumber } = await this.fetchBatch(
          item.itemId,
          item.quantity
        );

        item.loteIds = loteIds;
        item.loteNumber = loteNumber || "Não há lotes ativos";
        item.quantityLimit = total;

   
        this.$forceUpdate();
      } catch (error) {
        console.error("Erro ao buscar lote:", error);
        item.loteNumber = "Erro ao buscar lote";
        item.quantityLimit = 0;
      }
    },

    fetchSetores() {
      apiSector.getSectors().then((res) => {
        this.setorList = res.map((s) => ({ codigo: s.codigo, name: s.nome }));
        this.setorNames = res.map((s) => s.nome);
      });
    },

    updateSetorCodigo(item) {
      const setorObj = this.setorList.find((s) => s.name === item.setor);
      item.setorCodigo = setorObj ? setorObj.codigo : "";
    },

    async submitForm() {
      this.loading = true;
      this.localErrors = {};
      
      const valid = await this.$refs.form.validate();
      if (!valid.valid) {
        this.loading = false;
        return;
      }

      const head = this.items[0];
      this.updateSetorCodigo(head);

      const payload = {
        data: head.outDate,
        tipo_movimentacao: "saida",
        subtipo_movimentacao: (head.type || "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, ""),
        observacao: head.note,
        nome_animal: head.animalName || null,
        setor: head.setorCodigo,
        requerimento: head.request || null,
        ficha_clinica: head.record || null,
        requerente: head.requester,
        lote: this.items.map((item) => ({
          item_id: item.itemId,
          numero_lote: item.loteNumber,
          quantidade: parseInt(item.quantity),
          valor_unitario: parseFloat(item.quantityLimit),
          valor_total: parseFloat(item.quantityLimit * item.quantity),
        })),
      };
      
      try {
        const res = await apiMovement.addMovement(payload);
        
        const isError = res?.status === "error" || res?.success === false;

        if (isError) {
          if (res?.errors) {
            this.localErrors = res.errors;
            await this.$nextTick();
            await this.$refs.form.validate();
          }
          
          this.$emit("submitError", res?.message || "Erro ao salvar movimentação.");
          this.loading = false;
          return; 
        } 
        
        this.$emit("submitSuccess", res);
        this.loading = false; 
      } catch (e) {
        console.error("Exceção ao salvar movimentação:", e);
        this.$emit("submitError", e?.message || "Erro inesperado ao salvar movimentação.");
        this.loading = false;
      }
    },
  },

  mounted() {
    this.fetchItems();
    this.fetchSetores();
  },

  beforeUnmount() {
    if (this.updateBatchTimeout) {
      clearTimeout(this.updateBatchTimeout);
    }
  },
};
</script>

<style scoped>
h4 {
  margin-bottom: 16px;
  font-weight: 400;
}

.remove-btn {
  display: flex;
  justify-self: end;
  margin: 5px;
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
