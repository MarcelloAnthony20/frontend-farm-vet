<template>
  <v-dialog v-model="dialog" max-width="80%">
    <v-card>
      <v-card-title class="headline">
        {{ item.nome }}
        <v-spacer />
      </v-card-title>

      <v-divider />

      <v-card-text>
        <!-- Indicadores visuais de step -->
        <v-row class="mb-4" justify="center">
          <v-col cols="6" class="text-center">
            <v-icon :color="activeStep === 1 ? 'primary' : 'grey'">mdi-numeric-1-circle</v-icon>
            <div :class="activeStep === 1 ? 'text-primary font-weight-bold' : 'text-grey'">Visualizar Item</div>
          </v-col>
          <v-col cols="6" class="text-center">
            <v-icon :color="activeStep === 2 ? 'primary' : 'grey'">mdi-numeric-2-circle</v-icon>
            <div :class="activeStep === 2 ? 'text-primary font-weight-bold' : 'text-grey'">Visualizar Lote</div>
          </v-col>
        </v-row>

        <keep-alive>
          <div v-show="activeStep === 1">
            <ItemViewer :item="item" />
          </div>
        </keep-alive>
        <keep-alive>
          <div v-show="activeStep === 2">
            <ItemLoteViewer :item="item" />
          </div>
        </keep-alive>
      </v-card-text>

      <v-divider />

      <v-card-actions class="justify-end">
        <v-btn v-if="activeStep > 1" variant="text" @click="activeStep--">Voltar</v-btn>
        <v-btn v-if="activeStep < totalSteps" color="primary" @click="activeStep++">Próximo</v-btn>
        <v-btn v-if="activeStep === totalSteps" color="primary" @click="fecharDialog">Fechar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import ItemViewer from './ItemViewer.vue'
import ItemLoteViewer from './ItemLoteViewer.vue'

export default {
  name: 'ItemStepper',
  components: {
    ItemViewer,
    ItemLoteViewer
  },
  props: {
    modelValue: {
      type: Boolean,
      required: true
    },
    item: {
      type: Object,
      required: true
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
.headline {
  font-weight: bold;
  font-size: 24px;
}
.text-grey {
  color: #aaa;
}
</style>
