<template>
  <v-row justify="center">
    <v-col cols="12" sm="10">
      <h1>Registrar Movimentação</h1>
      <h4>Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no sistema.</h4>

      <v-container>
        <v-select v-model="tipoMovimentacao" :items="tiposMovimentacao" label="Selecione o tipo de movimentação"
          outlined></v-select>

        <div v-if="tipoMovimentacao === 'Entrada'">
          <RegisterMovIn />
        </div>
        <div v-else-if="tipoMovimentacao === 'Vencimento'">
          <!-- <FormVencimento /> -->
        </div>
        <div v-else-if="tipoMovimentacao === 'Perda'">
          <!-- <FormPerda /> -->
        </div>
        <div v-else-if="tipoMovimentacao === 'Saída'">
          <RegisterMovOut />
        </div>
      </v-container>
    </v-col>
  </v-row>
</template>

<script>
import RegisterMovIn from "@/components/forms/RegisterMovIn.vue";
import RegisterMovOut from "@/components/forms/RegisterMovOut.vue";

export default {
  components: {
    RegisterMovIn,
    RegisterMovOut,
  },
  data() {
    return {
      tipoMovimentacao: null,
      tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"],
    };
  },
};
</script>