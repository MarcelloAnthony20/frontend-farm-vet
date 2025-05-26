<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-skeleton-loader v-if="loading" type="card"></v-skeleton-loader>
    <v-card v-else>
      <template v-slot:title>{{ item?.nome || 'Carregando...' }}</template>
      <template v-slot:text>
        <p><strong v-if="type !== 'Entrada'">Movimentação ID:</strong><strong v-else>Lote ID:</strong> {{ movement.id }}</p>

        <strong>Lote(s):</strong> {{ formattedBatch }}

        <p><strong>Item ID:</strong> {{ movement.item_id }}</p>

        <p v-if="type === 'Entrada'">
        <strong>Fornecedor:</strong>
        {{ movement.fornecedor && movement.fornecedor.length > 0
            ? movement.fornecedor[0].nome + ' { ID: ' + movement.fornecedor[0].fornecedor_id + '}'
            : 'Não informado' }}
      </p>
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
import apiMovement from '@/services/apiMovement';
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
      suppliers: new Set(),
      localSupplierList: []
    };
  },
  computed: {
    formattedBatch() {
      if (this.type === 'Perda' || this.type === 'Vencimento') {
        return this.lote.numero_lote;
      }
      return this.batchs.join(', ');
    },

    formattedDate() {
      let dateStr = '';
      if (this.type === 'Entrada') {
        dateStr = this.movement.data_de_recebimento || this.movement.data || '';
      } else {
        dateStr = this.movement.data || '';
      }
      if (!dateStr) return 'Data não informada';
      const [year, month, day] = dateStr.split("-");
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
      console.log('Detalhes da movimentação:', this.movement);
      this.loading = true;
      this.batchs = [];
      this.getItem();

      const batch = JSON.parse(this.movement.log_lotes_movimentacao || '[]').map(b => b.id_lote);
      this.suppliers = new Set();

      for (let b of batch) {
        const batchResponse = await apiMovement.getBatchByBatchId(b);
        this.batchs.push(batchResponse.data.numero_lote);
      }
      this.loading = false;
    },

    async fetchDetailsLoss() {
      console.log('Detalhes da movimentação:', this.movement);
      this.loading = true;
      this.getItem();

      this.suppliers = new Set();
      this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async fetchDetailsIn() {
      console.log('Detalhes da movimentação:', this.movement);
      this.loading = true;
      await this.getItem();

      this.suppliers.add(this.movement.fornecedor_id);
      this.loading = false;
    },

    async getItem() {
      const loteResponse = await apiMovement.getBatchByBatchId(this.movement.id);
      const lote = Array.isArray(loteResponse.data) ? loteResponse.data[0] : loteResponse.data;
      if (lote && lote.item_id) {
      const itemResponse = await apiItem.getItemById(lote.item_id);
      this.item = itemResponse.data;
      } else {
      this.item = { nome: '' };
      }
    },

    open() {
      this.dialog = true;
    }
  }
};
</script>
