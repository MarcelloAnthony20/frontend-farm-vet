<template>
  <v-form ref="form" @submit-prevent="submitForm">
    <v-text-field class="mt-8" v-model="name" label="Nome do item" variant="outlined" required></v-text-field>
    <v-text-field v-model="unit" label="Unidade" variant="outlined" required></v-text-field>
    <v-text-field v-model="catmat" label="Código CATMAT" variant="outlined" required></v-text-field>
    <v-select v-model="chosenGroup" :items="group" label="Grupo" variant="outlined"></v-select>
    <v-switch v-model="isControlled" color="primary" label="Remédio controlado" inset></v-switch>
    <v-textarea v-model="completeDesc" label="Descrição Completa" variant="outlined"></v-textarea>
    <v-textarea v-model="additionalDesc" label="Descrição Complementar" variant="outlined"></v-textarea>
    <v-textarea v-model="legislation" label="Legislação/Regulamentação" variant="outlined"></v-textarea>
    <v-textarea v-model="note" label="Observação" variant="outlined"></v-textarea>
  </v-form>
</template>

<script>
export default {
  props: {
    initialData: {
      type: Object,
      default: () => ({
        name: '',
        unit: '',
        catmat: '',
        chosenGroup: '',
        isControlled: false,
        completeDesc: '',
        additionalDesc: '',
        legislation: '',
        note: ''
      })
    }
  },
  data() {
    return {
      ...this.initialData,
      group: ['Equipamento médico', 'Medicamento humano', 'Medicamento veterinário']
    };
  },
  methods: {
    submitForm() {
      this.$emit('submit', {
        name: this.name,
        unit: this.unit,
        catmat: this.catmat,
        chosenGroup: this.chosenGroup,
        isControlled: this.isControlled,
        completeDesc: this.completeDesc,
        additionalDesc: this.additionalDesc,
        legislation: this.legislation,
        note: this.note,
      });
    }
  }
}
</script>