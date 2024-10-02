<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do Item"
      variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="lotNumber" :rules="[...requiredRule, ...numberRule]" label="Número do Lote"
      variant="outlined"></v-text-field>


    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="dueDate" :rules="[...requiredRule, ...maxLengthRule]"
          label="Data de Vencimento" variant="outlined" type="date"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="receiptDate" :rules="[...requiredRule, ...maxLengthRule]"
          label="Data de Recebimento" variant="outlined" type="date"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="quantity" :rules="[...requiredRule, ...maxLengthRule]"
          label="Quantidade" variant="outlined"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="totalValue" :rules="[...requiredRule, ...maxLengthRule]"
          label="Valor Total" variant="outlined"></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field disabled class="mb-2" v-model="unitValue" :rules="[...requiredRule, ...maxLengthRule]"
          label="Valor Unitário" variant="outlined"></v-text-field>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="supplier" :rules="[...requiredRule, ...maxLengthRule]"
          label="Fornecedor" variant="outlined"></v-text-field>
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
        isControlled: false,
        receiptDate: '',
        lotNumber: '',
        name: '',
        quantity: '',
        totalValue: '',
        supplier: '',
        unitValue: ''
      })
    },
    loading: false,
  },
  data() {
    return {
      ...this.initialData,
      group: ['Equipamento médico', 'Medicamento humano', 'Medicamento veterinário'],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório',
      ],
      maxLengthRule: [
        v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
      ]
    };
  },
  methods: {
    cancel() {
      this.$router.push('/item')
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();

      if (valid) {
        let itemType = '';
        switch (this.chosenGroup) {
          case 'Equipamento médico':
            itemType = 'material';
            break;
          case 'Medicamento humano':
            itemType = 'farmacologico';
            break;
          case 'Medicamento veterinário':
            itemType = 'medicamento_vet';
            break;
        }

        const baseData = {
          codigo_catmat: this.catmat,
          descricao_complementar: this.additionalDesc,
          descricao_completa: this.completeDesc,
          estoque_minimo: this.minimumStock,
          is_ativo: true,
          is_controlado: this.isControlled,
          legislacao_especifica: this.legislation,
          nome: this.name,
          observacao: this.note,
          unidade: this.unit,
          tipo_item: itemType,
        }

        this.$emit('submitForm', Object.entries(baseData)
          .reduce((acc, [key, value]) => {
            if (value || key === 'is_controlado') acc[key] = value;
            return acc;
          }, {}));
      } else {
        console.log('Erro na validação do formulário.');
      }
    }
  }
}
</script>