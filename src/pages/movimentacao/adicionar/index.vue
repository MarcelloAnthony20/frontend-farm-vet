<template>
  <v-row justify="center">
    <v-col cols="12" sm="10">
      <h1>Registrar Movimentação</h1>
      <h4>Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no sistema.</h4>

      <v-container>
        <v-select v-model="tipoMovimentacao" :items="tiposMovimentacao" label="Selecione o tipo de movimentação"
          outlined></v-select>

        <div v-if="tipoMovimentacao === 'Entrada'">
          <RegisterMovIn @submitForm="handleSubmit" :loading="loading" />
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

  <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import RegisterMovIn from "@/components/forms/RegisterMovIn.vue";
import RegisterMovOut from "@/components/forms/RegisterMovOut.vue";
import apiMovement from "@/services/apiMovement";

export default {
  components: {
    RegisterMovIn,
    RegisterMovOut,
  },
  data() {
    return {
      loading: false,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
      tipoMovimentacao: null,
      tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"],
    };
  },
  methods: {
    async handleSubmit(movementData) {
      console.log(movementData);
      this.loading = true;
      apiMovement.addMovement(movementData)
        .then(res => {
          if (res.status == 'error') {
            this.snackMessage = res.message;
            this.snackbarError = true;
          }
          else {
            this.snackMessage = 'Item adicionado com sucesso!';
            this.snackbarSuccess = true;
          }
          this.loading = false;
        });
    }
  }
};
</script>