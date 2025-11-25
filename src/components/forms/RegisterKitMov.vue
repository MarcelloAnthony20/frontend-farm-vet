<template>
  <v-form ref="form" validate-on="blur" @submit.prevent="submitForm">
    <!-- Cabeçalho -->
    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-autocomplete
          v-model="items[0].kit"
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
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12">
        <v-textarea
          v-model="items[0].note"
          label="Observações"
          variant="outlined"
          :rules="maxLengthRule"
        />
      </v-col>
    </v-row>

    <!-- Itens do Kit selecionado -->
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
        <div class="botoes-acao">
          <v-btn
            class="cancel-btn"
            color="#f44336"
            prepend-icon="mdi-pencil-remove"
            @click="cancel()"
            >CANCELAR</v-btn
          >

          <v-btn
            class="save-btn"
            color="success"
            prepend-icon="mdi-content-save"
            type="submit"
            :loading="loading"
            :disabled="loading"
            >SALVAR</v-btn
          >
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
      items: [
        {
          itemId: 0,
          loteIds: [],
          name: "",
          quantity: "",
          quantityLimit: "",
          loteNumber: "",
          record: "",
          requester: "",
          setor: "",
          setorCodigo: "",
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
      // ensure model updated then call existing logic
      this.items[0].kit = selectedName;
      // give Vue a tick then call change handler
      this.$nextTick(() => {
        this.onKitChange(this.items[0]);
      });
    },

    async onKitChange(head) {
      // head is the first item which holds header fields including head.kit (selected kit name)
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

      // find kit in kitList by name
      const kitObj = this.kitList.find(
        (k) => (k.nome || k.name) === kitName || k.nome === kitName
      );

      try {
        let details = kitObj;
        console.debug("[RegisterKitMov] found kitObj:", kitObj);
        if (kitObj && (kitObj.id || kitObj._id || kitObj.codigo)) {
          const id = kitObj.id || kitObj._id || kitObj.codigo;
          const res = await apiKit.getKitById(id);
          details = res && (res.data || res) ? res.data || res : res;
        }

        console.debug("[RegisterKitMov] kit details:", details);

        // normalize items inside kit details (support various response keys)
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
          defaultQuantity:
            it.quantidade ||
            it.quantidade_padrao ||
            it.qtd ||
            it.quantidade ||
            1,
          checked: true,
          quantity:
            it.quantidade ||
            it.quantidade_padrao ||
            it.qtd ||
            it.quantidade ||
            1,
          quantityLimit: 0,
        }));

        console.debug(
          "[RegisterKitMov] selectedKitItems (initial):",
          this.selectedKitItems
        );

        // If item names are missing, try fetching them by id
        const missingNames = this.selectedKitItems.filter(
          (s) => !s.name && s.id
        );
        if (missingNames.length > 0) {
          try {
            await Promise.all(
              this.selectedKitItems.map(async (s, idx) => {
                if ((!s.name || s.name === "") && s.id) {
                  try {
                    const itemRes = await apiItem.getItemById(s.id);
                    const itemData =
                      itemRes && (itemRes.data || itemRes)
                        ? itemRes.data || itemRes
                        : itemRes;
                    this.$set(
                      this.selectedKitItems,
                      idx,
                      Object.assign({}, s, {
                        name: itemData.nome || itemData.name || s.name,
                      })
                    );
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
            console.debug(
              "[RegisterKitMov] selectedKitItems (with names):",
              this.selectedKitItems
            );
          } catch (e) {
            console.error("Erro ao buscar nomes dos itens do kit:", e);
          }
        }

        // after normalizing selectedKitItems, fetch availability for each
        // so that quantityLimit is populated and the UI can show messages
        try {
          await Promise.all(
            this.selectedKitItems.map((s) => this.updateBatch(s))
          );
        } catch (e) {
          console.debug(
            "[RegisterKitMov] updateBatch error for selected items",
            e
          );
        }

        // sync into form items
        this.syncItemsFromKit();
      } catch (err) {
        console.error("Erro ao carregar detalhes do kit:", err);
        this.selectedKitItems = [];
      }
    },

    syncItemsFromKit() {
      console.debug(
        "[RegisterKitMov] syncItemsFromKit called",
        this.selectedKitItems
      );
      // Preserve header fields from current first item
      const head = Object.assign({}, this.items[0] || {});

      const checked = this.selectedKitItems.filter((i) => i.checked);
      if (!checked || checked.length === 0) {
        // keep at least header
        this.items = [head];
        return;
      }

      const newItems = [];
      // First element keeps header + first kit item
      const first = checked[0];
      newItems.push(
        Object.assign({}, head, {
          itemId: first.id,
          name: first.name,
          quantity: first.quantity,
          loteId: null,
          loteNumber: "",
          loteIds: [],
          quantityLimit: 0,
        })
      );

      // remaining items
      for (let i = 1; i < checked.length; i++) {
        const it = checked[i];
        newItems.push({
          itemId: it.id,
          name: it.name,
          quantity: it.quantity,
          loteId: null,
          loteNumber: "",
          loteIds: [],
          quantityLimit: 0,
        });
      }

      this.items = newItems;
      // after syncing items, fetch lote/availability for each item so we can show "available" info
      this.items.forEach((it) => {
        // don't await here to keep UI responsive; updateBatch will set quantityLimit on the item
        this.updateBatch(it).catch((e) =>
          console.debug("updateBatch error:", e)
        );
      });
      // force update in case some bindings don't refresh immediately
      this.$nextTick(() => this.$forceUpdate());
    },

    onKitItemQuantityChange(kitItem) {
      this.syncItemsFromKit();
      // refresh availability for this specific item
      this.updateBatch(kitItem).catch((e) =>
        console.debug("updateBatch error:", e)
      );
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

      // resolve selected kit id from kitList using displayed kit name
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

          // show error snackbar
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

        // success: show snackbar and redirect
        this.snackbar = {
          show: true,
          message: "Movimentação de Kit adicionada com sucesso!",
          color: "success",
        };
        this.$emit("submitSuccess", res);
        this.loading = false;

        // wait a moment so user sees snackbar then redirect
        setTimeout(() => {
          this.$router.push("/kit");
        }, 1200);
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

.botoes-acao {
  display: flex;
  gap: 16px;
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

.inline-error {
  color: #d32f2f;
  font-size: 12px;
  margin-top: 6px;
}
</style>
