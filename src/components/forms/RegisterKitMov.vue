<template>
  <v-form ref="form" validate-on="blur" @submit.prevent="submitForm">
    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-autocomplete
          v-model="header.kit"
          :items="kitNames"
          label="Kit*"
          variant="outlined"
          :no-data-text="'Nenhum Kit encontrado'"
          @update:model-value="onKitSelect"
          :rules="requiredRule"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="header.outDate"
          label="Data de Saída*"
          type="date"
          variant="outlined"
          :rules="requiredRule"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-autocomplete
          v-model="header.setor"
          :items="setorNames"
          label="Setor*"
          variant="outlined"
          :no-data-text="'Nenhum setor encontrado'"
          @change="updateSetorCodigo(header)"
          :rules="requiredRule"
        />
      </v-col>
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="header.requester"
          label="Pessoa Requerente*"
          variant="outlined"
          :rules="requiredRule"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="header.animalName"
          label="Nome do Animal"
          variant="outlined"
        />
      </v-col>
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12">
        <v-textarea
          v-model="header.note"
          label="Observações"
          variant="outlined"
          :rules="maxLengthRule"
        />
      </v-col>
    </v-row>

   
    <div
      v-if="selectedKitItems && selectedKitItems.length"
      class="pa-4"
      style="border: 1px solid #eee; border-radius: 8px; margin-bottom: 16px"
    >
      <h3 align="center">Itens do Kit Selecionado</h3>

      <v-row>
        <v-col class="col" cols="8">
          <h4>Item</h4>
        </v-col>
        <v-col class="col" cols="4">
          <h4>Quantidade</h4>
        </v-col>
      </v-row>
      <v-row
        v-for="(kitItem, kIdx) in selectedKitItems"
        :key="kitItem.id + '-' + kIdx"
        class="mb-2 align-center"
      >
        <v-col cols="8">
          <v-checkbox
            v-model="kitItem.checked"
            @update:model-value="syncItemsFromKit"
          >
            <template #label>
              <span class="single-line" :title="kitItem.name">{{
                kitItem.name
              }}</span>
            </template>
          </v-checkbox>
        </v-col>
        <v-col cols="4">
          <v-text-field
            v-model.number="kitItem.quantity"
            type="number"
            min="1"
            :disabled="!kitItem.checked"
            @update:model-value="() => onKitItemQuantityChange(kitItem)"
          />
          <div
            v-if="
              kitItem.checked &&
              Number(kitItem.quantity) > Number(kitItem.quantityLimit || 0)
            "
            class="inline-error"
          >
            Só {{ kitItem.quantityLimit || 0 }} disponível(s)
          </div>
        </v-col>
      </v-row>
    </div>

    <v-row>
      <v-col cols="12" md="12" class="d-flex justify-end">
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
      </v-col>
    </v-row>
  </v-form>

  <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="1800">
    {{ snackbar.message }}
  </v-snackbar>
</template>

<script>
import apiItem from "@/services/apiItem";
import apiLote from "@/services/apiLote";
import apiSector from "@/services/apiSector";
import apiKit from "@/services/apiKit";

export default {
  props: {
    serverErrors: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      loading: false,
      snackbar: { show: false, message: "", color: "success" },
      localErrors: {},
      itemList: [],
      itemNames: [],
      kitList: [],
      setorList: [],
      setorNames: [],
      kitNames: [],
      selectedKitItems: [],
      updateBatchTimeout: null,
      header: {
        kit: "",
        requester: "",
        animalName: "",
        note: "",
        setor: "",
        setorCodigo: "",
        outDate: "",
      },
      items: [],
      maxLengthRule: [(v) => !v || v.length <= 255 || "Máx. 255 caracteres"],
      numberRule: [
        (v) => /^\d+$/.test(String(v)) || "Somente dígitos",
        (v) => String(v).length <= 9 || "Máx. 9 dígitos",
      ],
      requiredRule: [(v) => !!v || "Obrigatório"],
    };
  },

  methods: {
    cancel() {
      this.$router.push("/kit");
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
      } catch (error) {
        console.error("Erro ao buscar lote:", error);
        item.loteNumber = "Erro ao buscar lote";
        item.quantityLimit = 0;
      }
    },

    async fetchBatch(id, quantity) {
      if (id !== 0) {
        try {
          const res = await apiLote.calcBatch(id, quantity);
          if (res && res.length > 0) {
            const total = res.reduce(
              (sum, b) => sum + (b.quantidade_debitada || 0),
              0
            );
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
        } catch (e) {
          console.error("Erro ao calcular lote:", e);
        }
      }
      return { total: 0, loteIds: [], loteNumber: "" };
    },

    fetchSetores() {
      apiSector.getSectors().then((res) => {
        this.setorList = res.map((s) => ({ codigo: s.codigo, name: s.nome }));
        this.setorNames = res.map((s) => s.nome);
      });
    },

    fetchKits() {
      apiKit
        .searchKit("", 1, 1000)
        .then((res) => {
          const list = (res && (res.data || res.kits || res.items)) || [];
          const arr = Array.isArray(list)
            ? list
            : Array.isArray(res)
            ? res
            : [];
          this.kitNames = arr.map((k) => k.nome || k.name || k);
          this.kitList = arr;
        })
        .catch((err) => {
          console.error("Erro ao buscar kits:", err);
          this.kitNames = [];
        });
    },

    onKitSelect(selectedName) {
      console.debug("[RegisterKitMov] onKitSelect selectedName:", selectedName);
      this.header.kit = selectedName;
      this.$nextTick(() => this.onKitChange(this.header));
    },

    async onKitChange(head) {
      const kitName = head.kit;
      console.debug(
        "[RegisterKitMov] onKitChange kitName:",
        kitName,
        "head:",
        head
      );
      if (!kitName) {
        this.selectedKitItems = [];
        return;
      }

      const kitObj = this.kitList.find(
        (k) => (k.nome || k.name) === kitName || k.nome === kitName
      );

      try {
        let details = kitObj;
        if (kitObj && (kitObj.id || kitObj._id || kitObj.codigo)) {
          const id = kitObj.id || kitObj._id || kitObj.codigo;
          const res = await apiKit.getKitById(id);
          details = res && (res.data || res) ? res.data || res : res;
        }

        const kitItems =
          details &&
          (details.item || details.itens || details.items || details.item_kit)
            ? details.item || details.itens || details.items || details.item_kit
            : [];

        this.selectedKitItems = kitItems.map((it) => ({
          id: it.item_id || it.id || (it.item && it.item.id) || null,
          name:
            it.nome ||
            it.name ||
            (it.item && it.item.nome) ||
            (it.item && it.item.name) ||
            "",
          defaultQuantity: it.quantidade || it.quantidade_padrao || it.qtd || 1,
          checked: true,
          quantity: it.quantidade || it.quantidade_padrao || it.qtd || 1,
          quantityLimit: 0,
          loteNumber: "",
          loteIds: [],
        }));

        // fetch missing names if necessary
        const missingNames = this.selectedKitItems.filter(
          (s) => !s.name && s.id
        );
        if (missingNames.length > 0) {
          await Promise.all(
            this.selectedKitItems.map(async (s, idx) => {
              if ((!s.name || s.name === "") && s.id) {
                try {
                  const itemRes = await apiItem.getItemById(s.id);
                  const itemData =
                    itemRes && (itemRes.data || itemRes)
                      ? itemRes.data || itemRes
                      : itemRes;
                  this.selectedKitItems[idx].name =
                    itemData.nome || itemData.name || s.name;
                } catch (e) {
                  console.warn(
                    "Não foi possível buscar nome do item id=",
                    s.id,
                    e
                  );
                }
              }
            })
          );
        }

        // get availability for each kit item
        try {
          await Promise.all(
            this.selectedKitItems.map((s) => this.updateBatch(s))
          );
          // force reactivity
          this.selectedKitItems = this.selectedKitItems.map((s) => ({ ...s }));
        } catch (e) {
          console.debug(
            "[RegisterKitMov] updateBatch error for selected items",
            e
          );
        }

        this.syncItemsFromKit();
      } catch (err) {
        console.error("Erro ao carregar detalhes do kit:", err);
        this.selectedKitItems = [];
      }
    },

    syncItemsFromKit() {
      const checked = this.selectedKitItems.filter((i) => i.checked);
      if (!checked || checked.length === 0) {
        this.items = [];
        return;
      }

      const newItems = checked.map((it) => ({
        itemId: it.id,
        name: it.name,
        quantity: it.quantity,
        loteId: null,
        loteNumber: it.loteNumber || "",
        loteIds: it.loteIds || [],
        quantityLimit: it.quantityLimit || 0,
      }));

      this.items = newItems;

      // refresh availability for rows (non-blocking)
      this.items.forEach((it) =>
        this.updateBatch(it).catch((e) =>
          console.debug("updateBatch error:", e)
        )
      );
    },

    onKitItemQuantityChange(kitItem) {
      this.syncItemsFromKit();
      this.updateBatch(kitItem).catch((e) =>
        console.debug("updateBatch error:", e)
      );
    },

    updateSetorCodigo(item) {
      const target = item || this.header;
      const setorObj = this.setorList.find((s) => s.name === target.setor);
      target.setorCodigo = setorObj ? setorObj.codigo : "";
    },

    async submitForm() {
      this.loading = true;
      this.localErrors = {};

      const valid = await this.$refs.form.validate();
      if (!valid.valid) {
        this.loading = false;
        return;
      }

      const head = this.header;
      this.updateSetorCodigo(head);

      const selectedKit = this.kitList.find(
        (k) => (k.nome || k.name) === head.kit || k.nome === head.kit
      );
      const kitId = selectedKit
        ? selectedKit.id || selectedKit._id || selectedKit.codigo
        : null;

      const payload = {
        kit_id: kitId,
        pessoa_requerente: head.requester,
        observacoes: head.note || null,
        data_saida: head.outDate,
        nome_animal: head.animalName || null,
        item: this.items.map((item) => ({
          item_id: item.itemId,
          quantidade: parseInt(item.quantity) || 0,
        })),
        setor: head.setorCodigo,
      };

      try {
        const res = await apiKit.registerKitMov(payload);

        const isError = res?.status === "error" || res?.success === false;

        if (isError) {
          if (res?.errors) {
            this.localErrors = res.errors;
            await this.$nextTick();
            await this.$refs.form.validate();
          }

          this.snackbar = {
            show: true,
            message: res?.message || "Erro ao salvar movimentação de kit.",
            color: "error",
          };
          this.$emit(
            "submitError",
            res?.message || "Erro ao salvar movimentação de kit."
          );
          this.loading = false;
          return;
        }

        this.snackbar = {
          show: true,
          message: "Movimentação de Kit adicionada com sucesso!",
          color: "success",
        };
        this.$emit("submitSuccess", res);
        this.loading = false;

        setTimeout(() => this.$router.push("/kit"), 1200);
      } catch (e) {
        console.error("Exceção ao salvar movimentação de kit:", e);
        this.snackbar = {
          show: true,
          message: e?.message || "Erro inesperado ao salvar movimentação.",
          color: "error",
        };
        this.$emit(
          "submitError",
          e?.message || "Erro inesperado ao salvar movimentação."
        );
        this.loading = false;
      }
    },
  },

  mounted() {
    this.fetchSetores();
    this.fetchKits();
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

/* Truncate titles to single line with ellipsis and provide full text on hover */
.single-line {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}

.col {
  margin-top: 30px !important;
  margin-bottom: -30px !important;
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
  width: 100%;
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

.inline-error {
  color: #d32f2f;
  font-size: 12px;
  margin-top: 6px;
}
</style>
