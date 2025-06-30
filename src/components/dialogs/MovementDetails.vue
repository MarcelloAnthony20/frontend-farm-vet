<template>
  <v-dialog v-model="dialog" max-width="70%">
    <v-card>
      <v-card-title class="headline">
        {{ movimentacao?.nome || 'Movimentação' }}
        <v-spacer />
      </v-card-title>

              <v-divider />

              <v-card-text>
                <!-- Indicadores visuais de step -->
                <v-row class="mb-4" justify="center">
                  <v-col cols="6" class="text-center">
                    <div @click="activeStep = 1" style="cursor: pointer; display: inline-block;">
                    <v-icon :color="activeStep === 1 ? 'primary' : 'grey'">mdi-numeric-1-circle</v-icon>
                    <div :class="activeStep === 1 ? 'text-primary font-weight-bold' : 'text-grey'">Visualizar Movimentação</div>
                    </div>
                    </v-col>
                  <v-col cols="6" class="text-center">
                    <div @click="activeStep = 2" style="cursor: pointer; display: inline-block;">
                      <v-icon :color="activeStep === 2 ? 'primary' : 'grey'">mdi-numeric-2-circle</v-icon>
                      <div :class="activeStep === 2 ? 'text-primary font-weight-bold' : 'text-grey'">Visualizar Lote</div>
                    </div>
                  </v-col>
                </v-row>

                <keep-alive>
          <div v-show="activeStep === 1">
            <div class="text-center">
              <v-skeleton-loader v-if="loading" type="card"></v-skeleton-loader>
              <div v-else>
                <v-col cols="8" class="text-left">
                <p><strong>Codigo Movimentação</strong>: {{ movement.id }}</p>
                <p v-if="type !== 'Saída'" ><strong>Subtipo Movimentação: </strong> {{ movement.subtipo_movimentacao }}</p>
                <p v-else><strong>Subtipo Movimentação: </strong>saída</p>

                <p v-if="type === 'Entrada'">
                  <strong>Fornecedor:</strong>
                  {{ movement.fornecedor
                    ? movement.fornecedor.nome
                    : 'Não informado' }}
                </p>
                <p v-if="type === 'Entrada'">
                  <strong>Fornecedor CNPJ:</strong>
                  {{ movement.fornecedor
                    ? formatCNPJ(movement.fornecedor.cnpj)
                    : 'Não informado' }}
                </p>
                <p v-if="type === 'Saída'"><strong>Setor:</strong> {{ movement.setor.nome }}</p>

                <p>
                  <strong v-if="type !== 'Entrada'">Data:</strong>
                  <strong v-else>Data de Movimentação:</strong>
                  {{ formattedDate }}
                </p>
                <p v-if="movement.observacao !== null"><strong>Observação:</strong> {{ movement.observacao }}</p>
                </v-col>
              </div>
            </div>
          </div>
        </keep-alive>
          <keep-alive>
          <div v-show="activeStep === 2">
            <MovimentacaoLoteViewer :lote="lotesMovimentados || {}" />
          </div>
        </keep-alive>
      </v-card-text>
       <v-divider />
     <v-card-actions class="justify-end">
        <v-btn color="primary" @click="fecharDialog">Fechar</v-btn>
        <v-btn v-if="activeStep > 1" variant="text" @click="activeStep--">Voltar</v-btn>
        <v-btn v-if="activeStep < totalSteps" color="primary" @click="activeStep++">Próximo</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import MovimentacaoLoteViewer from '@/components/forms/MovimentacaoLoteViewer.vue';
import apiItem from '@/services/apiItem';
import apiLote from '@/services/apiLote';
import apiMovement from '@/services/apiMovement';
import apiSupplier from '@/services/apiSupplier';

export default {
  props: {
    movement: Object,
    supplierList: Object,
    type: String,
    MovimentacaoLoteViewer
  },
  data() {
  return {
    batchs: [],
    dialog: false,
    item: { nome: '' },
    loading: false,
    suppliers: new Set(),
    localSupplierList: [],
    movedQuantity: null,
    itens: [],
    lotesMovimentados: [],
    dialogLoteViewer: false,
    loteSelecionado: null,
    activeStep: 1,    
    totalSteps: 2,      
  };
},
  computed: {
    formattedBatch() {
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
  abrirLoteViewer(lote) {
      this.loteSelecionado = lote;
      this.dialogLoteViewer = true;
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
      this.getItem();

      
      this.loading = false;
    },
      formatCNPJ(cnpj) {
      if (!cnpj) return '';
      const digits = cnpj.replace(/\D/g, '');
      if (digits.length !== 14) return cnpj; // retorna original se não for CNPJ válido
      return digits.replace(
        /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
        '$1.$2.$3/$4-$5'
      );
    },
    fecharDialog() {
        this.dialog = false;
        this.activeStep = 1;
      },

    abrirLoteViewer(lote) {
      this.loteSelecionado = lote;
      this.dialogLoteViewer = true;
    },

    async fetchDetailsLoss() {
      console.log('Detalhes da movimentação:', this.movement);
      this.loading = true;
      this.getItem();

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
      this.lotesMovimentados = [];
      this.itens = [];

      const loteResponse = await apiMovement.getBatchByBatchId(this.movement.id);
      const dataArray = Array.isArray(loteResponse.data) ? loteResponse.data : [loteResponse.data];
      this.lotesMovimentados = dataArray.map(data => ({ ...data }));
      this.itens = [];
      if (dataArray.length > 0) {
      this.movedQuantity = dataArray[0].quantidade;
      for (let i = 0; i < dataArray.length; i++) {
        const data = dataArray[i];
        const itemData = await apiItem.getItemById(data.lote.item_id).then(res => res.data);
        this.itens.push(itemData);
        this.lotesMovimentados[i].item_nome = itemData.nome;
      }
      this.item = this.itens[0];
      } else {
      this.item = { nome: '' };
      this.movedQuantity = null;
      this.itens = [];
      }
    },

    open() {
      this.dialog = true;
    }
  }
};
</script>
