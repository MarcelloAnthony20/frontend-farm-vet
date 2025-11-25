<template>
  <v-dialog v-model="dialog" max-width="900px">
    <v-card class="movement-viewer-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <div class="d-flex align-center gap-2">
            <v-icon size="28">mdi-medical-bag</v-icon>
            <span>{{ "Detalhes da Movimentação do Kit" }}</span>
          </div>
          <v-btn icon variant="text" size="small" @click="fecharDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <v-card-text class="dialog-content">
        <v-window v-model="activeStep" class="stepper-window">
          <v-window-item :value="1">
            <KitMovimentacaoViewer :kit="kit" />
          </v-window-item>
        </v-window>
      </v-card-text>

      <div class="dialog-actions">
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
import KitMovimentacaoViewer from "./KitMovementacaoViewer.vue";

export default {
  name: "KitMovimentacaoStepper",
  components: {
    KitMovimentacaoViewer,
  },
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    movement: {
      type: Object,
      required: false,
    },
    kit: {
      type: Object,
      required: false,
    },
  },
  data() {
    return {
      dialog: this.modelValue,
      activeStep: 1,
      totalSteps: 2,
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
  },
  methods: {
    fecharDialog() {
      this.dialog = false;
    },
  },
};
</script>

<style scoped>
.kit-movement-viewer-dialog {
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

.gap-2 {
  gap: 8px;
}

.dialog-content {
  padding: 32px 24px !important;
  min-height: 400px;
  background-color: #fafafa;
  overflow-y: auto;
  flex: 1;
}

.stepper-window {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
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
  justify-content: end;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 2;
}

.actions-left,
.actions-right {
  display: flex;
  align-items: flex-end;
  justify-content: end;
  gap: 12px;
}

.actions-left:empty,
.actions-right:empty {
  display: none;
}

.actions-left {
  flex: 1;
  justify-content: flex-start;
}

.actions-right {
  justify-content: flex-end;
  flex: 0 0 auto;
}

.btn-voltar,
.btn-proximo,
.btn-fechar {
  min-width: 120px !important;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  padding: 8px 24px;
}

.btn-voltar {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.btn-voltar:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.btn-proximo,
.btn-fechar {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%) !important;
  color: white !important;
  box-shadow: 0 4px 12px rgba(24, 135, 180, 0.3);
  transition: all 0.3s ease;
}

.btn-proximo:hover,
.btn-fechar:hover {
  box-shadow: 0 6px 16px rgba(24, 135, 180, 0.4);
  transform: translateY(-2px);
}

/* Responsivo */
@media (max-width: 768px) {
  .stepper-wrapper {
    padding: 0 16px;
  }

  .stepper-circle {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .stepper-label {
    font-size: 12px;
  }

  .stepper-line {
    margin: 0 8px;
    margin-bottom: 32px;
  }

  .dialog-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .actions-left,
  .actions-right {
    width: 100%;
    justify-content: center;
  }

  .dialog-actions .v-btn {
    min-width: 100px;
    font-size: 13px;
    padding: 6px 16px;
  }
}
</style>
