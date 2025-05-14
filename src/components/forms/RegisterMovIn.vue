<template>
  <v-form ref="form" @submit.prevent="submitForm">
    
    <v-select class="mb-2 mt-8" v-model="typeInput" :items="typeInputOptions"
      :rules="[...requiredRule]" label="Tipo de Entrada" variant="outlined">
    </v-select>

    <v-autocomplete class="mb-2 mt-8" v-model="item.name" :items="itemNames"
      :rules="[...requiredRule, ...maxLengthRule]" label="Nome do Item" variant="outlined"
      :no-data-text="'Nenhum item encontrado'" @update:search="fetchItems">
    </v-autocomplete>  

    <v-text-field class="mb-2" v-model="lotNumber" :rules="[...requiredRule, ...numberRule]" label="Número do Lote"
      variant="outlined"></v-text-field>
    <v-row>
      <v-col cols="12" md="6" style="">
        <v-text-field class="mb-2" v-model="dueDate" :rules="[...requiredRule, ...futureDateRule]"
          label="Data de Vencimento" variant="outlined" type="date"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="receiptDate" :rules="[...requiredRule, ...receiptDateRule]"
          label="Data de Recebimento" variant="outlined" type="date"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="quantity" :rules="[...requiredRule, ...numberRule]" label="Quantidade"
          variant="outlined"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="totalValue" :rules="[...requiredRule, ...priceRule]" label="Valor Total"
          variant="outlined" prefix="R$"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field disabled class="mb-2" v-model="unitValue" 
          label="Valor Unitário" variant="outlined" prefix="R$"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-autocomplete class="mb-2" v-model="supplier.name" :items="supplierNames"
          :rules="[...requiredRule, ...maxLengthRule]" label="Fornecedor" variant="outlined"
          :no-data-text="'Nenhum item encontrado'"
          @update:search="supplier.supplierId = this.supplierList.find(a => a.name === supplier.name).id"></v-autocomplete>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="purchase" :rules="[...requiredRule, ...maxLengthRule]" label="Via de Compra"
          variant="outlined"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="documentOrigin" :rules="[...requiredRule, ...maxLengthRule]"
          label="Documento de Origem" variant="outlined"></v-text-field>
      </v-col>
    </v-row>




    <v-row justify="space-between">
      <v-col cols="12" md="2" sm="3">
        <v-btn color="grey" @click="cancel" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <v-btn color="primary" type="submit" :loading="loading" block>
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>

</template>

<script>

import apiItem from '@/services/apiItem';
import apiSupplier from '@/services/apiSupplier';

export default {
  props: {
    initialData: {
      type: Object,
      default: () => ({
        dueDate: '',
        receiptDate: '',
        lotNumber: '',
        quantity: '',
        totalValue: '',
        unitValue: '',
        purchase: '',
        documentOrigin: '',
      })
    },

  },
  data() {
    return {

      typeInput: '', 
      typeInputOptions: ['Concessão', 'Empréstimo', 'Devolução'],
      typeInputMap: {
        'Concessão': 'Concessao',
        'Empréstimo': 'Emprestimo',
        'Devolução': 'Devolucao',
      },


      supplier: {
        name: '',
        supplierId: 0
      },
      supplierNames: [],
      supplierList: [],

      item: {
        name: '',
        itemId: null 
      },
      itemNames: [],  
      itemList: [],


      ...this.initialData,
      priceRule: [
        v => /^(\d+([.,]\d{0,2})?)?$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => (v ? v.replace(',', '.').length <= 12 : true) || 'O máximo permitido são 9 dígitos',
      ],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório',
      ],
      maxLengthRule: [
        v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
      ],
      futureDateRule: [
        v => {
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Zera o horário
          return new Date(v) > today || 'A data deve ser futura';
        }
      ],
      receiptDateRule: [
        v => new Date(v) < new Date(this.dueDate) || 'A data de recebimento deve ser anterior à data de vencimento',
      ],
      loading: false
    };
  },


  watch: {
    quantity(val) {
      this.calculateUnitValue();
    },
    totalValue(val) {
      this.calculateUnitValue();
    }
  },

  methods: {

    fetchItems(query) {
      apiItem.getSearchItems(query).then(res => {
        this.itemList = res.map(item => ({
          id: item.id,
          name: item.nome,
        }));
        this.itemNames = res.map(item => item.nome);
        
        this.item.name = query;
        this.item.itemId = this.itemList.find(i => i.name === query).id;
      });

      apiSupplier.getSupplier().then(res => {
        this.supplierList = res.map(supplier => ({
          id: supplier.fornecedor_id,
          name: supplier.nome,
        }));
        this.supplierNames = res.map(supplier => supplier.nome);
      });
    },

    updateFornecedorId(selectedSupplierName) {
      const selectedSupplier = this.supplierList.find(s => s.name === selectedSupplierName);
      if (selectedSupplier) {
        this.supplier.supplierId = selectedSupplier.id;
      }
    },

    calculateUnitValue() {
      if (this.quantity && this.totalValue) {
        const quantity = parseFloat(this.quantity);
        const totalValue = parseFloat(this.totalValue);


        if (!isNaN(quantity) && !isNaN(totalValue) && quantity > 0) {
          this.unitValue = (totalValue / quantity).toFixed(2);
        } else {
          this.unitValue = '';
        }
      }
    },


    cancel() {
      this.$router.push('/movimentacao')
    },
    async submitForm() {
      const backendTypeInput = this.typeInputMap[this.typeInput]; // deve resultar em 'compra', 'devolucao', 'emprestimo'
      const { valid } = await this.$refs.form.validate();

      if (valid) {
        this.loading = true;

        const payload = {
          tipo_movimentacao: 'entrada',
          subtipo_movimentacao: backendTypeInput.toLowerCase(),
          data: this.receiptDate,
          fornecedor_id: this.supplier.supplierId,
          via_compra: this.purchase,
          documento_origem: this.documentOrigin,
          lote: [
            {
              item_id: this.item.itemId,
              numero_lote: this.lotNumber,
              data_vencimento: this.dueDate,
              data_de_recebimento: this.receiptDate,
              quantidade: parseInt(this.quantity),
              valor_unitario: parseFloat(this.unitValue),
              valor_total: parseFloat(this.totalValue),
              is_ativo: true
            }
          ]
        };

        console.log('Enviando payload:', payload);
        this.$emit('submitForm', payload); 
      }
    }

  },

  mounted() {
    this.fetchItems();
  }

}
</script>