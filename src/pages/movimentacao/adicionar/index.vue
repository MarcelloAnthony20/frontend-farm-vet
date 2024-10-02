<template>
  <v-row justify="center">
    <v-col cols="12" sm="10">
      <h1>Registrar Movimentação</h1>
      <h4>Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no sistema.</h4>

      <v-container>
        <!-- Dropdown para selecionar tipo de movimentação -->
        <v-select v-model="tipoMovimentacao" :items="tiposMovimentacao" label="Selecione o tipo de movimentação"
          outlined></v-select>

        <!-- Renderiza o formulário correto com base na seleção -->
        <div v-if="tipoMovimentacao === 'Entrada'">
          <RegisterMovIn />
        </div>
        <div v-else-if="tipoMovimentacao === 'Vencimento'">
          <FormVencimento />
        </div>
        <div v-else-if="tipoMovimentacao === 'Perda'">
          <FormPerda />
        </div>
        <div v-else-if="tipoMovimentacao === 'Saida'">
          <FormSaida />
        </div>
      </v-container>
    </v-col>
  </v-row>
</template>

<script>
import RegisterMovIn from "@/components/forms/RegisterMovIn.vue";


export default {
  components: {
    RegisterMovIn,
  },
  data() {
    return {
      tipoMovimentacao: null, // Dropdown selection
      tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"], // Dropdown options
    };
  },
};
</script>