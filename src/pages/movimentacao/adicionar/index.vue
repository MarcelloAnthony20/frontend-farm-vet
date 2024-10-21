<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">


      <v-container>
        <div class="text-h5">Registrar Movimentação</div>
        <div class="mb-2">Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no
          sistema.</div>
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
          <RegisterMovOut @submitForm="handleSubmit" :loading="loading" />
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
      this.loading = true;
      apiMovement.addMovement(movementData)
        .then(res => {
          if (res.status == 'error') {
            this.snackMessage = res.message || 'Um erro aconteceu.';
            this.snackbarError = true;
          }
          else {
            this.snackMessage = 'Movimentação adicionada com sucesso!';
            this.snackbarSuccess = true;
          }
          this.loading = false;
        });
    }
  }
};
</script>