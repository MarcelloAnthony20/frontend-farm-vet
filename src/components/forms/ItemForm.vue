<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2 mt-8" v-model="name" :rules="requiredRule" label="Nome do item" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...minimumStockRule]" label="Definir Estoque Mínimo" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="unit" :rules="requiredRule" label="Unidade" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="catmat" label="Código CATMAT" variant="outlined" required></v-text-field>
    <v-select v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined"></v-select>
    <v-switch v-model="isControlled" color="primary" label="Remédio Controlado" inset></v-switch>
    <v-textarea v-model="completeDesc" label="Descrição Completa" variant="outlined"></v-textarea>
    <v-textarea v-model="additionalDesc" label="Descrição Complementar" variant="outlined"></v-textarea>
    <v-textarea v-model="legislation" label="Legislação/Regulamentação" variant="outlined"></v-textarea>
    <v-textarea v-model="note" label="Observação" variant="outlined"></v-textarea>

    <v-row justify="space-between">
      <v-col cols="12" md="2" sm="3">
        <v-btn color="grey" @click="cancel" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <v-btn color="primary" type="submit" block>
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
        additionalDesc: '',
        catmat: '',
        chosenGroup: '',
        completeDesc: '',
        isControlled: false,
        legislation: '',
        minimumStock: '',
        name: '',
        note: '',
        unit: ''
      })
    }
  },
  data() {
    return {
      ...this.initialData,
      group: ['Equipamento médico', 'Medicamento humano', 'Medicamento veterinário'],
      minimumStockRule: [
        value => /^\d+$/.test(value) || 'Este campo deve conter apenas dígitos'
      ],
      requiredRule: [
        value => !!value || 'Este campo é obrigatório'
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
        this.$emit('submitForm', {
          additionalDesc: this.additionalDesc,
          catmat: this.catmat,
          chosenGroup: this.chosenGroup,
          completeDesc: this.completeDesc,
          isControlled: this.isControlled,
          legislation: this.legislation,
          minimumStock: this.minimumStock,
          name: this.name,
          note: this.note,
          unit: this.unit
        });
      } else {
        console.log('Erro na validação do formulário.');
      }
    }
  }
}
</script>
