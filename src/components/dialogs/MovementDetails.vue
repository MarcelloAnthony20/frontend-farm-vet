<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-skeleton-loader v-if="loading" type="card"></v-skeleton-loader>
    <v-card v-else>
      <template v-slot:title>{{ item.nome }}</template>
      <template v-slot:text>
        <p><strong>Movimentação ID:</strong> {{ movement.id }}</p>
        <p><strong>Item ID:</strong> {{ movement.item_id }}</p>
        <p><strong>Fornecedor:</strong> {{ '???' }}</p>
        <p><strong>Setor:</strong> {{ movement.setor.nome }}</p>
        <p><strong>Lote(s):</strong> {{ formattedBatch }}</p>
        <p><strong>Data:</strong> {{ formattedDate }}</p>
        <p><strong>Observação:</strong> {{ movement.observacao }}</p>
      </template>
      <template v-slot:actions>
        <v-spacer></v-spacer>
        <v-btn @click="dialog = false">
          OK
        </v-btn>
      </template>
    </v-card>
  </v-dialog>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiLote from '@/services/apiLote';

export default {
  props: {
    movement: Object
  },
  data() {
    return {
      dialog: false,
      item: {},
      loading: false
    };
  },
  computed: {
    formattedBatch() {
      const lotes = JSON.parse(this.movement.log_lotes_movimentacao || '[]');
      return lotes.map(item => `${item.numero_lote}`).join(', ');
    },
    formattedDate() {
      const [year, month, day] = this.movement.data.split("-");
      return `${day}/${month}/${year}`;
    },
  },
  watch: {
    movement: {
      immediate: true,
      handler(newMovement) {
        if (newMovement && newMovement.item_id) {
          this.fetchDetails(newMovement.item_id);
        }
      }
    }
  },
  methods: {
    async fetchDetails(itemId) {
      this.loading = true;
      const response = await apiItem.GetItemById(itemId);
      this.item = response.data;
      console.log(this.movement);
      
      const batch = JSON.parse(this.movement.log_lotes_movimentacao).map(b => b.numero_lote);
      let suppliers = [];

      for (let b of batch) {
        const batchResponse = await apiLote.getBatchByBatchId(b);
        console.log(batchResponse);
      }
      this.loading = false;
    },
    open() {
      this.dialog = true;
    }
  }
};
</script>
