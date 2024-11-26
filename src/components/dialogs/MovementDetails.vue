<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-skeleton-loader v-if="loading" type="card"></v-skeleton-loader>
    <v-card v-else>
      <template v-slot:title>{{ item?.nome || 'Carregando...' }}</template>
      <template v-slot:text>
        <p><strong v-if="type !== 'Entrada'">Movimentação ID:</strong><strong v-else>Lote ID:</strong> {{ movement.id }}</p>

        <p v-if="type === 'Entrada'"><strong>Lote:</strong> {{ movement.numero_lote }}</p>
        <p v-else><strong>Lote(s):</strong> {{ formattedBatch }}</p>

        <p><strong>Item ID:</strong> {{ movement.item_id }}</p>

        <p v-if="type === 'Entrada'"><strong>Fornecedor:</strong> {{ movement.fornecedor.nome }}</p>
        <p v-else><strong>Fornecedor(es):</strong> {{ formattedSupplier }}</p>

        <p v-if="type === 'Entrada'"><strong>Quantidade depositada:</strong> {{ movement.quantidade }}</p>
        <p v-else-if="type === 'Perda'"><strong>Quantidade perdida:</strong> {{ movement.quantidade }}</p>
        <p v-else-if="type === 'Saída'"><strong>Setor:</strong> {{ movement.setor.nome }}</p>

        <p><strong v-if="type !== 'Entrada'">Data:</strong><strong v-else>Data de recebimento:</strong> {{ formattedDate }}</p>
        <p v-if="type !== 'Entrada'"><strong>Observação:</strong> {{ movement.observacao }}</p>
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
import apiSupplier from '@/services/apiSupplier';

export default {
  props: {
    movement: Object,
    supplierList: Object,
    type: String
  },
  data() {
    return {
      batchs: [],
      dialog: false,
      item: { nome: '' },
      loading: false,
      suppliers: new Set()
    };
  },
  computed: {
    formattedBatch() {
      if (this.type === 'Perda' || this.type === 'Vencimento') {
        return this.movement.lote.numero_lote;
      }
      return this.batchs.join(', ');
    },

    formattedDate() {
      let year, month, day;
      if (this.type === 'Entrada') {
        [year, month, day] = this.movement.data_de_recebimento.split("-");
      } else {
        [year, month, day] = this.movement.data.split("-");
      }
      return `${day}/${month}/${year}`;
    },

    formattedSupplier() {
      const supplierNames = Array.from(this.suppliers)
        .map(supplierId => {
          const supplier = this.supplierList.find(s => s.fornecedor_id === supplierId);
          return supplier ? supplier.nome : null;
        })
        .filter(name => name !== null);
      return supplierNames.join(', ');
    }
  },
  watch: {
    movement: {
      immediate: true,
      handler() {
        if (this.type === 'Entrada') {
          this.fetchDetailsIn();
        } else if (this.type === 'Saída') {
          this.fetchDetailsOut();
        } else {
          this.fetchDetailsLoss();
        }
      }
    }
  },
  methods: {
    async fetchDetailsOut() {
      this.loading = true;
      this.batchs = [];
      this.getItem();

      const batch = JSON.parse(this.movement.log_lotes_movimentacao || '[]').map(b => b.id_lote);
      this.suppliers = new Set();

      for (let b of batch) {
        const batchResponse = await apiLote.getBatchByBatchId(b);
        this.batchs.push(batchResponse.data.numero_lote);
        this.suppliers.add(batchResponse.data.fornecedor_id);
      }
      this.loading = false;
    },

    async fetchDetailsLoss() {
      this.loading = true;
      this.getItem();

      this.suppliers = new Set();
      this.suppliers.add(this.movement.lote.fornecedor_id);
      this.loading = false;
    },

    async fetchDetailsIn() {
      this.loading = true;
      await this.getItem();
      this.loading = false;
    },

    async getItem() {
      const response = await apiItem.getItemById(this.movement.item_id);
      this.item = response.data;
    },

    open() {
      this.dialog = true;
    }
  }
};
</script>
