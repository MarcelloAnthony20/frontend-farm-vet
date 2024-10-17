<template>
  <v-form ref="form" @submit.prevent="submitForm">

    <v-autocomplete class="mb-2 mt-8" v-model="item.name" :items="itemNames"
      :rules="[...requiredRule, ...maxLengthRule]" label="Nome do Item" variant="outlined"
      :no-data-text="'Nenhum item encontrado'" 
      @change="updateItemId"></v-autocomplete>


    <v-text-field class="mb-2" v-model="lotNumber" :rules="[...requiredRule, ...numberRule]" label="Número do Lote"
      variant="outlined"></v-text-field>
    <v-row>
      <v-col cols="12" md="6" style="">
        <v-text-field class="mb-2" v-model="dueDate" :rules="[...requiredRule, ...futureDateRule]"
          label="Data de Vencimento" variant="outlined" type="date"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="receiptDate" :rules="[...requiredRule, ...maxLengthRule]"
          label="Data de Recebimento" variant="outlined" type="date"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="quantity" :rules="[...requiredRule, ...numberRule]" label="Quantidade"
          variant="outlined"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="totalValue" :rules="[...requiredRule, ...numberRule]" label="Valor Total"
          variant="outlined" prefix="R$"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field disabled class="mb-2" v-model="unitValue" :rules="[...requiredRule, ...maxLengthRule]"
          label="Valor Unitário" variant="outlined" prefix="R$"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-autocomplete class="mb-2" v-model="supplier" :rules="[...requiredRule, ...maxLengthRule]" label="Fornecedor"
          variant="outlined" 
          :no-data-text="'Nenhum item encontrado'"
          @change="updateFornecedorId"></v-autocomplete>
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
        unitValue: ''
      })
    },

  },
  data() {
    return {

      supplier:{
        name: '',
        supplierId: null
      },
      supplierNames: [],
      supplierList: [],

      item: {
        name: '',
        itemId: null // Vai armazenar o ID do item selecionado
      },
      itemNames: [],  // Nomes dos itens para o autocomplete
      itemList: [],


      ...this.initialData,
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
        v => new Date(v) > new Date() || 'A data deve ser futura',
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

    fetchItems() {
      apiItem.getItems().then(res => {
        this.itemList = res.map(item => ({
          id: item.id,
          name: item.nome,
        }));
        this.itemNames = res.map(item => item.nome);
      });
      apiSupplier.getSupplier().then(res => {
        this.fornecedoresList = res.map(supplier =>({
          id: supplier.fornecedor_id,
          name: supplier.nome,
        }));
        this.supplierNames = res.map(supplier => supplier.nome);

        
      });
    },

    updateItemId(selectedItemName) {
      // Encontra o ID do item correspondente ao nome selecionado
      const selectedItem = this.itemList.find(i => i.name === selectedItemName);
      if (selectedItem) {
        this.item.itemId = selectedItem.id;
      }
    },

    updateFornecedorId(selectedSupplierName) {
      // Encontra o ID do item correspondente ao nome selecionado
      const selectedSupplier = this.supplierList.find(i => i.name === selectedSupplierName);
      if (selectedSupplier) {
        this.supplier.fornecedor_id = selectedSupplier.id;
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
      const { valid } = await this.$refs.form.validate();

      if (valid) {
        this.loading = true;
        const baseData = {

          numero_lote: this.lotNumber,
          nome: this.itemNames,
          quantidade: this.quantity,
          valor_unitario: this.unitValue,
          valor_total: this.totalValue,
          data_vencimento: this.dueDate,
          data_de_recebimento: this.receiptDate,
          fornecedor_id: this.supplier,

        }

        this.$emit('submitForm', Object.entries(baseData)
          .reduce((acc, [key, value]) => {
            if (value) acc[key] = value;
            return acc;
          }, {}));
      } else {
        console.log('Erro na validação do formulário.');
      }


    }
  },

  mounted() {
    this.fetchItems();
  }

}
</script>