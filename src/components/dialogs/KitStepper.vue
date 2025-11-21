<template>
  <v-dialog v-model="dialog" max-width="900px">
    <v-card class="kit-viewer-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <div class="d-flex align-center gap-2">
            <v-icon size="28">mdi-medical-bag</v-icon>
            <span>Detalhes do Kit</span>
          </div>
          <v-btn icon variant="text" size="small" @click="fecharDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <v-card-text class="dialog-content">
        <v-window v-model="activeStep" class="stepper-window">
          <v-window-item :value="1">
            <div v-if="kit">
              <h3 class="text-h6 mb-2">{{ kit.nome }}</h3>
              <p class="text-body-2 mb-4">{{ kit.descricao }}</p>

              <div
                v-if="
                  (kit.item_kit && kit.item_kit.length) ||
                  (kit.items && kit.items.length)
                "
              >
                <table class="custom-table" style="width: 100%">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantidade</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(ik, idx) in kit.item_kit || kit.items"
                      :key="idx"
                    >
                      <td>
                        {{
                          (ik.item && ik.item.nome) ||
                          ik.nome ||
                          ik.item_name ||
                          ik.item_id
                        }}
                      </td>
                      <td>
                        {{
                          ik.quantidade ||
                          (ik.item && ik.item.quantidade) ||
                          "-"
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-else class="empty-state">
                <div class="empty-state-icon">
                  <v-icon size="64" color="grey-lighten-1"
                    >mdi-package-variant-closed</v-icon
                  >
                </div>
                <p class="empty-state-text">
                  Não há itens cadastrados para este kit.
                </p>
              </div>
            </div>
            <div v-else>
              <p>Carregando...</p>
            </div>
          </v-window-item>
        </v-window>
      </v-card-text>

      <div class="dialog-actions">
        <div class="actions-left"></div>
        <div class="actions-right">
          <v-btn
            variant="flat"
            color="primary"
            class="btn-fechar"
            @click="fecharDialog"
          >
            <template #prepend>
              <v-icon>mdi-check</v-icon>
            </template>
            FECHAR
          </v-btn>
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "KitStepper",
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    kit: {
      type: Object,
      required: false,
      default: null,
    },
  },
  data() {
    return {
      dialog: this.modelValue,
      activeStep: 1,
      totalSteps: 1,
    };
  },
  watch: {
    modelValue(newVal) {
      this.dialog = newVal;
      if (newVal) this.activeStep = 1;
    },
    dialog(newVal) {
      this.$emit("update:modelValue", newVal);
      if (!newVal) this.activeStep = 1;
    },
    kit() {
      this.activeStep = 1;
    },
  },
  methods: {
    fecharDialog() {
      this.dialog = false;
    },
  },
};
</script>

<style scoped>
.kit-viewer-dialog {
  border-radius: 12px !important;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.dialog-title {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
}

.dialog-title .v-btn {
  color: white;
}

.dialog-content {
  padding: 32px 24px !important;
  min-height: 200px;
  background-color: #fafafa;
  overflow-y: auto;
  flex: 1;
}

.stepper-window {
  background: white;
  border-radius: 8px;
  padding: 8px;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  position: sticky;
  bottom: 0;
  z-index: 10;
  flex-shrink: 0;
  width: 100%;
  justify-content: space-between;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
}

.actions-left {
  flex: 1;
}

.actions-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-fechar {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%) !important;
  color: white !important;
}

.custom-table thead th {
  background-color: #f5f5f5 !important;
  color: #424242 !important;
  text-align: center !important;
  padding: 8px;
}
.custom-table tbody td {
  padding: 8px;
  border-bottom: 1px solid #eee;
}
.empty-state {
  text-align: center;
  padding: 48px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 8px;
  border: 2px dashed #e0e0e0;
}

.empty-state-icon {
  margin-bottom: 16px;
}

.empty-state-text {
  color: #757575;
  font-size: 15px;
}
</style>
