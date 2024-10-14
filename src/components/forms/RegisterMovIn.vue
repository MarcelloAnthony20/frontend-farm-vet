<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do Item"
      variant="outlined"></v-text-field>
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
          variant="outlined" prefix="R$" ></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field disabled class="mb-2" v-model="unitValue" :rules="[...requiredRule, ...maxLengthRule]"
          label="Valor Unitário" variant="outlined" prefix="R$"  ></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="supplier" :rules="[...requiredRule, ...maxLengthRule]" label="Fornecedor"
          variant="outlined"></v-text-field>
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
export default {
  props: {
    initialData: {
      type: Object,
      default: () => ({
        dueDate: '',
        receiptDate: '',
        lotNumber: '',
        name: '',
        quantity: '',
        totalValue: '',
        supplier: '',
        unitValue: ''
      })
    },
    
  },
  data() {
    return {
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


        setTimeout(() => {
          this.loading = false;
          alert('Formulário enviado com sucesso!');
          this.$router.go(0);
        }, 1000);

         



      } else {
        alert('Por favor, preencha todos os campos corretamente.');
      }


    }


  }
}
</script>