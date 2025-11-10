<template>
  <v-dialog v-model="dialog" max-width="900px" persistent>
    <v-card class="movement-viewer-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <div class="d-flex align-center gap-2">
            <v-icon size="28">mdi-swap-vertical</v-icon>
            <span>{{ 'Detalhes da Movimentação' }}</span>
          </div>
          <v-btn icon variant="text" size="small" @click="fecharDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <!-- Stepper moderno -->
      <div class="stepper-container">
        <div class="stepper-wrapper">
          <div
            class="stepper-movement"
            :class="{ active: activeStep === 1, completed: activeStep > 1 }"
            @click="activeStep = 1"
          >
            <div class="stepper-circle">
              <v-icon v-if="activeStep > 1" color="white" size="20">mdi-check</v-icon>
              <span v-else>1</span>
            </div>
            <div class="stepper-label">Informações da Movimentação</div>
          </div>

          <div class="stepper-line" :class="{ active: activeStep > 1 }"></div>

          <div
            class="stepper-movement"
            :class="{ active: activeStep === 2 }"
            @click="activeStep = 2"
          >
            <div class="stepper-circle">
              <span>2</span>
            </div>
            <div class="stepper-label">Lotes Movimentados</div>
          </div>
        </div>
      </div>

      <v-card-text class="dialog-content">
        <v-window v-model="activeStep" class="stepper-window">
          <v-window-item :value="1">
            <MovementViewer :movement="movement" />
          </v-window-item>
          <v-window-item :value="2">
            <MovementLoteViewer :lote="movement" />
          </v-window-item>
        </v-window>
      </v-card-text>

      <div class="dialog-actions">
        <div class="actions-left">
          <v-btn
            v-if="activeStep > 1"
            variant="outlined"
            color="grey"
            class="btn-voltar"
            @click="activeStep--"
          >
            <template #prepend>
              <v-icon>mdi-chevron-left</v-icon>
            </template>
            VOLTAR
          </v-btn>
        </div>

        <div class="actions-right">
          <v-btn
            v-if="activeStep < totalSteps"
            variant="flat"
            color="primary"
            class="btn-proximo"
            @click="activeStep++"
          >
            PRÓXIMO
            <template #append>
              <v-icon>mdi-chevron-right</v-icon>
            </template>
          </v-btn>
          <v-btn
            v-else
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
import MovementLoteViewer from './MovimentacaoLoteViewer.vue';
import MovementViewer from './MovementViewer.vue';

export default {
  name: 'MovementStepper',
  components: {
    MovementViewer,
    MovementLoteViewer
  },
  props: {
    modelValue: {
      type: Boolean,
      required: true
    },
    movement: {
      type: Object,
      required: true
    },
    type: {
      type: String,
      required: false
    }
  },
  data() {
    return {
      dialog: this.modelValue,
      activeStep: 1,
      totalSteps: 2
    };
  },
  watch: {
    modelValue(newVal) {
      this.dialog = newVal;
      if (newVal) this.activeStep = 1;
    },
    dialog(newVal) {
      this.$emit('update:modelValue', newVal);
      if (!newVal) this.activeStep = 1;
    }
  },
  methods: {
    fecharDialog() {
      this.dialog = false;
    }
  }
};
</script>

<style scoped>
.movement-viewer-dialog {
  border-radius: 12px !important;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.dialog-title {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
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

/* Stepper moderno */
.stepper-container {
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
  padding: 32px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.stepper-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 600px;
  margin: 0 auto;
}

.stepper-movement {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
}

.stepper-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #e0e0e0;
  color: #757575;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 18px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stepper-movement.active .stepper-circle {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  box-shadow: 0 4px 16px rgba(24, 135, 180, 0.4);
  transform: scale(1.1);
}

.stepper-movement.completed .stepper-circle {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  box-shadow: 0 4px 16px rgba(76, 175, 80, 0.4);
}

.stepper-label {
  margin-top: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #757575;
  text-align: center;
  transition: all 0.3s ease;
}

.stepper-movement.active .stepper-label {
  color: #1887B4;
  font-weight: 600;
}

.stepper-movement.completed .stepper-label {
  color: #4caf50;
}

.stepper-line {
  flex: 1;
  height: 3px;
  background-color: #e0e0e0;
  margin: 0 16px;
  margin-bottom: 36px;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.stepper-line.active {
  background: linear-gradient(90deg, #4caf50 0%, #45a049 100%);
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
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
  justify-content: space-between;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 2;
}

.actions-left,
.actions-right {
  display: flex;
  align-items: center;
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
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%) !important;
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
